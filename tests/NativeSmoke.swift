// Included only in the test target. No OS input is requested or generated.
extension Companion {
    func runSmoke() {
        DispatchQueue.main.asyncAfter(deadline:.now()+2.5) {
            self.send(self.pet,"key",[29,true] as [Any])
            DispatchQueue.main.asyncAfter(deadline:.now()+0.6) {
                let check = """
                (function(){
                    const c=document.getElementById('cat'),ctx=c.getContext('2d')
                    const data=ctx.getImageData(0,0,c.width,c.height).data
                    let painted=0
                    for(let i=3;i<data.length;i+=4)if(data[i]>100)painted++
                    const coverage=painted/(c.width*c.height)
                    return {err:window.smokeError||[],dim:[c.width,c.height,c.clientWidth,c.clientHeight],time:CatFriend.m.t,held:CatFriend.m.held.size,visible:document.visibilityState,mode:location.hash,pet:Host.pet,texture:CatFriend.s.texture,style:CatFriend.s.style,keys:CatFriend.m.lit.size,area:coverage,ok:Host.pet&&CatFriend.m.lit.size===1&&coverage>.10&&coverage<.85&&CatFriend.s.texture&&CatFriend.s.style==='plush'}
                })()
                """
                self.pet.evaluateJavaScript(check){data,error in
                    print("Pet",data ?? "no data",error?.localizedDescription ?? "")
                    print("Panel",self.cat.isVisible,self.cat.frame,self.cat.isOpaque,self.cat.level.rawValue, "hotkeys",self.hotkeys.count)
                    let checkOK=(data as? [String:Any])?["ok"] as? Bool == true
                    guard checkOK && self.cat.isVisible && !self.cat.isOpaque && self.cat.level == .floating else {exit(1)}
                    self.send(self.pet,"key",[29,false] as [Any])
                    self.send(self.pet,"nap")
                    self.send(self.panel,"settings")
                    self.panel.evaluateJavaScript("Host.native && !Host.pet && !document.getElementById('settings').hidden && document.querySelectorAll('#motion input[type=range]').length===4 && ['type','wave','tickle','knead','wash','stretch','nap'].every(name=>document.querySelector('[data-demo='+name+']')) && document.querySelectorAll('#coats button').length===15 && document.querySelectorAll('#plushLooks button').length===4"){ result,err in
                        print("Settings",result ?? "no data",err?.localizedDescription ?? "")
                        guard result as? Bool == true else {exit(2)}
                        if ProcessInfo.processInfo.environment["CATFRIEND_DOCS"] == "1" {
                            self.renderGuide()
                        } else {exit(0)}
                    }
                }
            }
        }
        DispatchQueue.main.asyncAfter(deadline:.now()+10){exit(3)}
    }

    // Render just the test WebView, without a desktop screenshot or any saved user profile.
    private func renderGuide() {
        let fixture = """
        (() => {
            const cat = CatFriend
            cat.apply({...cat.presets[1],extras:['collar','pocket','bell']})
            cat.openPanel('motion')
            const pose = new cat.Motion()
            pose.play('wave',0)
            for (let n=0;n<=33;n++) pose.update(n/60,cat.s)
            const ctx=document.getElementById('cat').getContext('2d')
            ctx.clearRect(0,0,640,550)
            cat.painter(ctx).scene(cat.s,pose,false)
            cat.updateActions(pose)
        })()
        """
        panel.evaluateJavaScript(fixture) { _,err in
            if let err=err { print(err); exit(4) }
            DispatchQueue.main.asyncAfter(deadline:.now()+0.3) {
                let config=WKSnapshotConfiguration()
                config.snapshotWidth=NSNumber(value:1120.0/(self.controls.backingScaleFactor))
                self.panel.takeSnapshot(with:config){ image,error in
                    guard let data=image?.tiffRepresentation,
                          let png=NSBitmapImageRep(data:data)?.representation(using:.png,properties:[:]) else {
                        print(error?.localizedDescription ?? "Sem imagem do painel");exit(5)
                    }
                    do {try png.write(to:URL(fileURLWithPath:"docs/painel.png"))}
                    catch {print(error);exit(6)}
                    exit(0)
                }
            }
        }
    }
}
