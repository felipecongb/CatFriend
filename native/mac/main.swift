import Cocoa
import WebKit
import ServiceManagement
import Carbon.HIToolbox

final class PetView: WKWebView {
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}

final class Companion: NSObject, NSApplicationDelegate, NSWindowDelegate, WKScriptMessageHandler, WKNavigationDelegate, NSMenuDelegate {
    private let base = Bundle.main.resourceURL!.absoluteURL.appendingPathComponent("app", isDirectory: true)
    private let store = UserDefaults.standard
    private var prefs: [String: Any] = [:]
    private lazy var cat = NSPanel(contentRect: NSRect(x:0,y:0,width:318,height:273), styleMask: [.borderless,.nonactivatingPanel], backing: .buffered, defer: false)
    private lazy var controls = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1120, height: 722), styleMask: [.titled,.closable,.resizable,.miniaturizable], backing: .buffered, defer: false)
    private var pet: WKWebView!
    private var panel: WKWebView!
    private var status: NSStatusItem!
    private var tray = NSMenu()
    private var ready = Set<ObjectIdentifier>()
    private var keyPositions: [[Int]] = []
    private var active = Set<Int>()
    private var listening = false
    private var monitor: Any?
    private var hotkeys: [EventHotKeyRef] = []
    private var dragOffset: NSPoint?
    private var prevMouse = NSPoint.zero
    private var prevButtons = 0
    private var wheel: CGFloat = 0
    private var pendingPane: String?
    private var lastPermissionCheck = Date.distantPast
    private var timer: Timer?
    private var needsClock = true
    private var painting = false
    private var denied = false
    private var input: Bool { prefs["input"] as? Bool == true }
    private var locked: Bool { prefs["locked"] as? Bool == true }
    private var privacy: Bool { prefs["privacy"] as? Bool == true }

    func applicationDidFinishLaunching(_ notification: Notification) { startOnce() }
    func startOnce() {
        guard pet == nil else {return}
        #if SMOKE
        print("Iniciando a janela de teste"); fflush(stdout)
        #else
        // Import the old local appearance once. Input monitoring is opt-in for the new app.
        if store.data(forKey: "appearance") == nil,
           let previous = store.persistentDomain(forName: "com.aeres.little"),
           let data = previous["appearance"] as? Data,
           var look = try? JSONSerialization.jsonObject(with: data) as? [String:Any] {
            look["input"] = false
            if let imported = try? JSONSerialization.data(withJSONObject: look) {
                store.set(imported, forKey:"appearance")
                if let point = previous["origin"] as? String {store.set(point,forKey:"origin")}
            }
        }
        #endif
        if let data = store.data(forKey: "appearance"), let value = try? JSONSerialization.jsonObject(with: data) as? [String:Any] { prefs = value }
        if let data = try? Data(contentsOf: base.appendingPathComponent("positions.json")) {
            keyPositions = (try? JSONDecoder().decode([[Int]].self, from: data)) ?? []
        }
        cat.backgroundColor = .clear
        cat.isOpaque = false
        cat.hasShadow = false
        cat.level = .floating
        cat.hidesOnDeactivate = false
        cat.isReleasedWhenClosed = false
        cat.collectionBehavior = [.canJoinAllSpaces,.fullScreenAuxiliary,.stationary,.ignoresCycle]
        cat.title = "CatFriend – Gato"
        controls.title = "CatFriend – Painel do gato"
        controls.backgroundColor = NSColor(calibratedRed: 0.98, green: 0.97, blue: 0.95, alpha: 1)
        controls.minSize = NSSize(width: 390, height: 500)
        controls.isReleasedWhenClosed = false
        controls.delegate = self
        controls.center()
        pet = browser(in: cat, mode: "pet")
        panel = browser(in: controls, mode: "panel")
        status = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        status.button?.image = NSImage(systemSymbolName:"pawprint.fill",accessibilityDescription:"CatFriend")
        status.button?.toolTip = "CatFriend"
        tray.delegate = self
        status.menu = tray
        addMenus()
        setUpHotkeys()
        resizePet()
        if let origin = store.string(forKey:"origin") {
            cat.setFrameOrigin(NSPointFromString(origin))
            keepVisible()
        } else { centerPet() }
        synchronize()
        displayPet()
        let t = Timer(timeInterval: 1/60, target:self, selector:#selector(tick), userInfo:nil, repeats:true)
        t.tolerance = 0.003
        RunLoop.main.add(t, forMode:.common)
        timer = t
        #if SMOKE
        runSmoke()
        #endif
    }
    private func browser(in window: NSWindow, mode: String) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        if #available(macOS 14.0, *), mode == "pet" { cfg.preferences.inactiveSchedulingPolicy = .none }
        #if SMOKE
        cfg.userContentController.addUserScript(WKUserScript(source:"window.addEventListener('error',e=>window.smokeError=[e.message,e.lineno,e.colno,e.filename]);",injectionTime:.atDocumentStart,forMainFrameOnly:true))
        #endif
        cfg.userContentController.add(self, name: "catfriend")
        let web = PetView(frame: window.contentView!.bounds, configuration: cfg)
        web.navigationDelegate = self
        web.setValue(false, forKey:"drawsBackground")
        web.autoresizingMask = [.width,.height]
        window.contentView = web
        var parts = URLComponents(url:base.appendingPathComponent("index.html"),resolvingAgainstBaseURL:true)!
        parts.fragment = mode
        let page = parts.url!
        web.loadFileURL(page, allowingReadAccessTo:base)
        return web
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy)->Void) {
        let url = action.request.url
        decisionHandler(url?.isFileURL == true && url?.path == base.appendingPathComponent("index.html").path ? .allow : .cancel)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        ready.remove(ObjectIdentifier(webView))
        webView.reload()
    }
    private func send(_ web: WKWebView, _ type: String, _ value: Any = NSNull()) {
        guard ready.contains(ObjectIdentifier(web)) else { return }
        web.callAsyncJavaScript("Host.receive(kind, payload)", arguments:["kind":type,"payload":value], in:nil, in:.page, completionHandler:nil)
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let web = message.webView,
              let body = message.body as? [String:Any], let cmd = body["cmd"] as? String else { return }
        if cmd == "ready" {
            #if SMOKE
            print("READY",web === pet ? "pet" : "panel")
            #endif
            ready.insert(ObjectIdentifier(web))
            send(web,"prefs",prefs)
            send(web,"pause",web === panel ? !controls.isVisible : !cat.isVisible)
            if web === panel, let pane = pendingPane { send(panel,pane);pendingPane=nil }
            if web === panel { reportAccess() }
            return
        }
        if web === pet {
            switch cmd {
            case "visibility": needsClock = body["value"] as? Bool ?? true
            case "drag":
                let p = NSEvent.mouseLocation, o = cat.frame.origin
                dragOffset = NSPoint(x:p.x-o.x,y:p.y-o.y)
            case "dragEnd": finishDrag()
            case "panel":
                finishDrag()
                showPanel()
            case "menu":
                dragOffset = nil
                tray.popUp(positioning:nil, at:NSEvent.mouseLocation, in:nil)
            default: break
            }
            return
        }
        switch cmd {
        case "hide": hidePanel()
        case "save":
            guard var proposed = body["value"] as? [String:Any] else { return }
            proposed["input"] = input
            prefs = proposed
            synchronize()
        case "input":
            let enable = body["value"] as? Bool == true
            denied = false
            if enable && !CGPreflightListenEventAccess() { _ = CGRequestListenEventAccess() }
            prefs["input"] = enable
            synchronize()
        case "center": centerPet()
        case "nap": send(pet,"nap")
        default: break
        }
    }
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        showPanel();return true
    }
    func windowShouldClose(_ sender: NSWindow) -> Bool { hidePanel();return false }
    func windowDidMiniaturize(_ notification: Notification) { displayPet() }
    func windowDidDeminiaturize(_ notification: Notification) { showPanel() }
    @objc private func showPanel() {
        stopInput()
        cat.orderOut(nil)
        send(pet,"pause",true)
        send(panel,"pause",false)
        NSApp.activate(ignoringOtherApps:true)
        controls.makeKeyAndOrderFront(nil)
        reportAccess()
    }
    private func showPane(_ pane:String) {
        showPanel()
        if ready.contains(ObjectIdentifier(panel)) { send(panel,pane) } else { pendingPane=pane }
    }
    @objc private func openSettings() { showPane("settings") }
    @objc private func openMotion() { showPane("motion") }
    private func displayPet() {
        send(panel,"pause",true)
        cat.orderFrontRegardless()
        send(pet,"pause",false)
        checkAccess()
    }
    @objc private func hidePanel() {
        controls.orderOut(nil)
        displayPet()
    }
    private func resizePet() {
        let widths: [String:CGFloat] = ["mini":148,"small":220,"normal":318,"large":466]
        let w = widths[prefs["size"] as? String ?? ""] ?? 318
        let o = cat.frame
        cat.setFrame(NSRect(x:o.midX-w/2,y:o.minY,width:w,height:w*550/640), display:true)
    }
    @objc private func centerPet(){
        guard let screen = NSScreen.screens.first else { return }
        let r = screen.visibleFrame
        cat.setFrameOrigin(NSPoint(x:r.maxX-cat.frame.width-24,y:r.minY+12))
        remember()
    }
    func applicationDidChangeScreenParameters(_ notification: Notification) { keepVisible() }
    private func keepVisible(){
        guard let screen = NSScreen.screens.first(where:{$0.visibleFrame.intersects(cat.frame)}) else { centerPet();return }
        let f=cat.frame, r=screen.visibleFrame
        cat.setFrameOrigin(NSPoint(x:max(r.minX,min(f.minX,r.maxX-f.width)),y:max(r.minY,min(f.minY,r.maxY-f.height))))
    }
    private func remember(){ store.set(NSStringFromPoint(cat.frame.origin),forKey:"origin") }
    private func finishDrag(){
        guard dragOffset != nil else {return}
        dragOffset=nil
        keepVisible();remember()
    }
    private func synchronize(){
        if let data=try? JSONSerialization.data(withJSONObject:prefs) {store.set(data,forKey:"appearance")}
        resizePet();keepVisible()
        cat.ignoresMouseEvents = locked
        cat.alphaValue = min(1,max(0.2,CGFloat((prefs["opacity"] as? NSNumber)?.doubleValue ?? 100)/100))
        clearPositions()
        send(panel,"prefs",prefs);send(pet,"prefs",prefs)
        checkAccess()
    }
    private func addMenus(){
        let main = NSMenu()
        let app = main.addItem(withTitle:"",action:nil,keyEquivalent:"")
        app.submenu = NSMenu()
        app.submenu?.addItem(withTitle:"Fechar painel",action:#selector(hidePanel),keyEquivalent:"w").target=self
        app.submenu?.addItem(withTitle:"Encerrar CatFriend", action:#selector(NSApplication.terminate(_:)), keyEquivalent:"q")
        let edit = main.addItem(withTitle:"Editar",action:nil,keyEquivalent:"")
        edit.submenu=NSMenu(title:"Editar")
        for (title,action,key) in [("Recortar","cut:","x"),("Copiar","copy:","c"),("Colar","paste:","v"),("Selecionar tudo","selectAll:","a")] {
            edit.submenu?.addItem(withTitle:title,action:NSSelectorFromString(action),keyEquivalent:key)
        }
        NSApp.mainMenu=main
    }
    func menuNeedsUpdate(_ menu: NSMenu){
        menu.removeAllItems()
        func add(_ name:String,_ action:Selector,_ selected:Bool=false){
            let item = menu.addItem(withTitle:name,action:action,keyEquivalent:"")
            item.target=self
            item.state=selected ? .on : .off
        }
        if controls.isVisible { add("Só o gato",#selector(hidePanel)) }
        add("Abrir painel…",#selector(showPanel))
        add("Movimento…",#selector(openMotion))
        add("Ajustes…",#selector(openSettings))
        add("Trazer para o canto",#selector(centerPet))
        menu.addItem(.separator())
        add(input && denied ? "Permitir teclado e mouse…" : "Acompanhar teclado e mouse",#selector(toggleInput),input && !denied)
        add("Modo privado      ⌘⌥P",#selector(togglePrivacy),privacy)
        add("Passar cliques     ⌘⌥L",#selector(toggleLock),locked)
        add("Abrir ao iniciar sessão",#selector(toggleStartup),SMAppService.mainApp.status == .enabled)
        menu.addItem(.separator())
        add("Encerrar CatFriend",#selector(quitApp))
    }
    @objc private func toggleStartup(){
        do {
            let service = SMAppService.mainApp
            if service.status == .enabled { try service.unregister() }
            else if service.status == .requiresApproval { SMAppService.openSystemSettingsLoginItems() }
            else {
                try service.register()
                if service.status == .requiresApproval { SMAppService.openSystemSettingsLoginItems() }
            }
        } catch { NSApp.activate(ignoringOtherApps:true);NSAlert(error:error).runModal() }
    }
    @objc private func toggleLock(){prefs["locked"] = !locked; synchronize()}
    @objc private func togglePrivacy(){prefs["privacy"] = !privacy; synchronize()}
    @objc private func quitApp(){NSApp.terminate(nil)}
    @objc private func toggleInput(){
        if input && denied {
            if let url=URL(string:"x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent"){NSWorkspace.shared.open(url)}
            return
        }
        prefs["input"] = !input
        if input && !CGPreflightListenEventAccess(){_ = CGRequestListenEventAccess()}
        synchronize()
    }
    private func setUpHotkeys(){
        var spec=EventTypeSpec(eventClass:OSType(kEventClassKeyboard),eventKind:UInt32(kEventHotKeyPressed))
        InstallEventHandler(GetApplicationEventTarget(),{_,event,raw in
            guard let raw,let event else {return OSStatus(eventNotHandledErr)}
            var key=EventHotKeyID()
            guard GetEventParameter(event,EventParamName(kEventParamDirectObject),EventParamType(typeEventHotKeyID),nil,MemoryLayout<EventHotKeyID>.size,nil,&key)==noErr else {return OSStatus(eventNotHandledErr)}
            let app=Unmanaged<Companion>.fromOpaque(raw).takeUnretainedValue()
            if key.id==1{app.toggleLock()}else if key.id==2{app.togglePrivacy()}
            return noErr
        },1,&spec,Unmanaged.passUnretained(self).toOpaque(),nil)
        for (id,code) in [(1,kVK_ANSI_L),(2,kVK_ANSI_P)]{
            var hotkey:EventHotKeyRef?
            let keyID=EventHotKeyID(signature:0x4145524c,id:UInt32(id))
            RegisterEventHotKey(UInt32(code),UInt32(cmdKey | optionKey),keyID,GetApplicationEventTarget(),0,&hotkey)
            if let hotkey { hotkeys.append(hotkey) }
        }
    }
    private func reportAccess(){
        send(panel,"permission",denied ? "Autorize CatFriend em Privacidade e Segurança → Monitoração de Entrada e reabra o app." : "")
    }
    private func checkAccess(){
        lastPermissionCheck=Date()
        denied = input && !CGPreflightListenEventAccess()
        reportAccess()
        guard input && !denied && cat.isVisible else { stopInput();return }
        if !listening {
            listening=true
            monitor=NSEvent.addGlobalMonitorForEvents(matching:.scrollWheel) { [weak self] e in
                self?.wheel = -e.scrollingDeltaY
            }
        }
    }
    private func clearPositions(){
        active.removeAll()
        send(pet,"clear")
    }
    private func stopInput(){
        if let monitor { NSEvent.removeMonitor(monitor);self.monitor=nil }
        if listening { clearPositions() }
        listening=false;wheel=0
    }
    // Look at the current physical state only. No character translation, text buffer, or event log.
    private func updatePaws(){
        if IsSecureEventInputEnabled(){
            if !active.isEmpty { clearPositions() }
            return
        }
        var down=Set<Int>()
        let hide=privacy
        for position in keyPositions where position.count==4 {
            if CGEventSource.keyState(.combinedSessionState, key:CGKeyCode(position[0])) {
                down.insert(hide ? -1-position[3] : position[2])
            }
        }
        if active == down {return}
        for i in active.symmetricDifference(down) {
            let pos:Any = i < 0 ? (i == -1 ? "L" : "R") : i
            send(pet,"key",[pos,down.contains(i)] as [Any])
        }
        active=down
    }
    @objc private func tick(){
        guard cat.isVisible else {return}
        // A completely transparent panel can initially be classed as occluded by
        // AppKit. Provide a bounded fallback clock until WebKit resumes rAF.
        if needsClock && !painting && ready.contains(ObjectIdentifier(pet)) {
            painting=true
            pet.evaluateJavaScript("Host.receive('paint')"){[weak self] _,_ in self?.painting=false}
        }
        if let offset=dragOffset {
            if NSEvent.pressedMouseButtons&1 == 0 {finishDrag()}
            else {
                let p=NSEvent.mouseLocation
                cat.setFrameOrigin(NSPoint(x:p.x-offset.x,y:p.y-offset.y))
            }
        }
        if input && Date().timeIntervalSince(lastPermissionCheck)>2 {checkAccess()}
        let p=NSEvent.mouseLocation
        let buttons=listening ? NSEvent.pressedMouseButtons & 7 : 0
        if prevMouse != p || buttons != prevButtons || wheel != 0 {
            prevMouse=p;prevButtons=buttons
            let r=cat.frame
            let x=(p.x-r.minX)*640/r.width, y=(r.maxY-p.y)*550/r.height
            send(pet,"mouse",[x,y,CGFloat(buttons),wheel])
            wheel=0
        }
        if listening {updatePaws()}
    }
}
let application=NSApplication.shared
let appDelegate=Companion()
application.delegate=appDelegate
application.setActivationPolicy(.accessory)
DispatchQueue.main.async { appDelegate.startOnce() }
withExtendedLifetime(appDelegate) { application.run() }
