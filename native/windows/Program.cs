using System;
using System.IO;
using System.Collections.Generic;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Threading;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Wpf;
using Microsoft.Web.WebView2.Core;
using Forms=System.Windows.Forms;
using Media=System.Windows.Media;
using Drawing=System.Drawing;

internal sealed class Companion : Application
{
    const string Name = "CatFriend";
    readonly string assets=Path.Combine(AppContext.BaseDirectory,"app");
    readonly string storage=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),Name);
    readonly Window pet=new() {
        Title=Name+" – Gato", WindowStyle=WindowStyle.None,ResizeMode=ResizeMode.NoResize,AllowsTransparency=true,
        Background=Media.Brushes.Transparent,Topmost=true,ShowInTaskbar=false,ShowActivated=false
    };
    readonly Window panel=new() {
        Title=Name,Width=1120,Height=790,MinWidth=390,MinHeight=500,WindowStartupLocation=WindowStartupLocation.CenterScreen
    };
    readonly WebView2CompositionControl cat=new(),controls=new();
    readonly Forms.NotifyIcon tray=new();
    readonly Forms.ContextMenuStrip menu=new();
    readonly DispatcherTimer timer=new(){Interval=TimeSpan.FromMilliseconds(16)};
    readonly HashSet<WebView2CompositionControl> ready=new();
    readonly HashSet<int> active=new();
    readonly HashSet<int> pressed=new();
    JsonObject prefs=new();
    IntPtr handle;
    int[][] positions=Array.Empty<int[]>();
    Point? drag;
    Drawing.Point lastCursor;
    int buttons,wheel;
    bool quitting,hidden;
    string Preferences=>Path.Combine(storage,"appearance.json");
    string Origin=>Path.Combine(storage,"position.json");
    bool Enabled(string k)=>prefs[k]?.GetValue<bool>()??false;
    [STAThread]
    public static void Main(){
        using var mutex=new Mutex(true,"Local\\CatFriend.User",out var owner);
        if(!owner)return;
        new Companion(){ShutdownMode=ShutdownMode.OnExplicitShutdown}.Run();
    }
    protected override async void OnStartup(StartupEventArgs e){
        base.OnStartup(e);
        try {
            Directory.CreateDirectory(storage);
            // Import only preferences and position from the previous app. Never enable input on migration.
            var previous=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Aeres Little");
            var firstLaunch=!File.Exists(Preferences);
            var config=firstLaunch?Path.Combine(previous,"appearance.json"):Preferences;
            if(File.Exists(config)) {
                try { prefs=JsonNode.Parse(File.ReadAllText(config))?.AsObject()??new(); }
                catch (Exception ex) when(ex is IOException or JsonException or UnauthorizedAccessException or InvalidOperationException){ prefs=new(); }
                if(firstLaunch)prefs["input"]=false;
            }
            positions=JsonSerializer.Deserialize<int[][]>(File.ReadAllText(Path.Combine(assets,"positions.json")))??Array.Empty<int[]>();
            panel.Closing+=(_,ev)=>{if(!quitting){ev.Cancel=true;ShowCat();}};
            pet.Closing+=(_,ev)=>{if(!quitting){ev.Cancel=true;ShowControls();}};
            pet.Content=cat;
            panel.Content=controls;
            handle=new WindowInteropHelper(pet).EnsureHandle();
            HwndSource.FromHwnd(handle)?.AddHook(WindowEvents);
            RegisterHotKey(handle,1,0x4003,0x4c);
            RegisterHotKey(handle,2,0x4003,0x50);
            SyncSize();
            Corner();
            var position=firstLaunch&&!File.Exists(Origin)?Path.Combine(previous,"position.json"):Origin;
            if(File.Exists(position)){
                try{
                    var xy=JsonSerializer.Deserialize<double[]>(File.ReadAllText(position));
                    if(xy?.Length==2&&double.IsFinite(xy[0])&&double.IsFinite(xy[1])){
                        pet.Left=xy[0];pet.Top=xy[1];Constrain();
                        if(firstLaunch)Remember();
                    }
                }catch(Exception ex) when(ex is IOException or JsonException or UnauthorizedAccessException){}
            }
            tray.Text=Name;
            tray.Icon=new Drawing.Icon(Path.Combine(assets,"catfriend.ico"));
            tray.ContextMenuStrip=menu;
            tray.DoubleClick+=(_,_)=>ShowControls();
            menu.Opening+=(_,ev)=>{RefreshMenu();ev.Cancel=false;};
            RefreshMenu();
            tray.Visible=true;
            cat.DefaultBackgroundColor=Drawing.Color.Transparent;
            pet.Show();
            new WindowInteropHelper(panel).EnsureHandle();
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(storage,"WebView2"));
            await Init(cat,"pet",env);
            timer.Tick+=Tick;
            timer.Start();
            await Init(controls,"panel",env);
            Apply();
        } catch (Exception ex) {
            MessageBox.Show("O CatFriend não pôde iniciar. Verifique a instalação do Microsoft Edge WebView2 e a pasta app.\n\n"+ex.Message,Name);
            Quit();
        }
    }
    async Task Init(WebView2CompositionControl view,string mode,CoreWebView2Environment env){
        await view.EnsureCoreWebView2Async(env);
        var core=view.CoreWebView2;
        var page=new Uri(Path.Combine(assets,"index.html")).AbsoluteUri;
        core.Settings.AreDefaultContextMenusEnabled=false;
        core.Settings.AreBrowserAcceleratorKeysEnabled=false;
        core.Settings.IsStatusBarEnabled=false;
        core.Settings.IsZoomControlEnabled=false;
        core.Settings.AreDevToolsEnabled=false;
        core.NavigationStarting+=(_,ev)=>{ev.Cancel=ev.Uri.Split('#')[0]!=page;};
        core.NewWindowRequested+=(_,ev)=>ev.Handled=true;
        core.WebMessageReceived+=(_,ev)=>{
            if(ev.Source.Split('#')[0]!=page)return;
            var body=JsonNode.Parse(ev.WebMessageAsJson);
            if(body?["cmd"] is JsonNode command)Receive(view,command.GetValue<string>(),body["value"]);
        };
        core.Navigate(page+"#"+mode);
    }
    void Send(WebView2CompositionControl view,string cmd,object? value=null){
        if(ready.Contains(view))view.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new object?[]{cmd,value}));
    }
    void Receive(WebView2CompositionControl view,string cmd,JsonNode? value){
        if(cmd=="ready"){
            ready.Add(view); Send(view,"prefs",prefs);
            Send(view,"pause",view==cat?!pet.IsVisible:!panel.IsVisible);return;
        }
        if(view==cat){
            switch(cmd){
                case "visibility":hidden=value?.GetValue<bool>()??false;break;
                case "menu":menu.Show(Forms.Cursor.Position);break;
                case "drag":drag=CursorPosition();break;
                case "dragEnd":FinishDrag();break;
            }
            return;
        }
        switch(cmd){
            case "input":prefs["input"]=value?.GetValue<bool>()??false;Apply();break;
            case "save":
                if(value is JsonObject o){o["input"]=Enabled("input");prefs=o;Apply();}break;
            case "center":Corner();Remember();break;
            case "hide":ShowCat();break;
            case "nap":Send(cat,"nap");break;
        }
    }
    void RefreshMenu(){
        menu.Items.Clear();
        void Add(string text,Action callback,bool check=false){
            var item=new Forms.ToolStripMenuItem(text){Checked=check};
            item.Click+=(_,_)=>callback();menu.Items.Add(item);
        }
        if(panel.IsVisible)Add("Só o gato",ShowCat);
        Add("Personalizar…",ShowControls);
        Add("Ajustes…",()=>{ShowControls();Send(controls,"settings");});
        Add("Trazer para o canto",()=>{Corner();Remember();});
        menu.Items.Add(new Forms.ToolStripSeparator());
        Add("Acompanhar teclado e mouse",()=>Toggle("input"),Enabled("input"));
        Add("Modo privado    Ctrl+Alt+P",()=>Toggle("privacy"),Enabled("privacy"));
        Add("Passar cliques    Ctrl+Alt+L",()=>Toggle("locked"),Enabled("locked"));
        menu.Items.Add(new Forms.ToolStripSeparator());
        Add("Encerrar CatFriend",Quit);
    }
    void Toggle(string name){prefs[name]=!Enabled(name);Apply();}
    void Apply(){
        File.WriteAllText(Preferences,prefs.ToJsonString());
        SyncSize();
        Constrain();
        active.Clear();pressed.Clear();
        Send(cat,"clear");
        Send(cat,"prefs",prefs);Send(controls,"prefs",prefs);
        SetMouseWheel(Enabled("input")&&pet.IsVisible);
    }
    void SyncSize(){
        var dx=pet.Width;var dy=pet.Height;
        pet.Width=prefs["size"]?.ToString() switch{"mini"=>148,"small"=>220,"large"=>466,_=>318};
        pet.Height=pet.Width*550/640;
        if(double.IsFinite(dx)&&double.IsFinite(dy)){
            pet.Left+=(dx-pet.Width)/2;pet.Top+=dy-pet.Height;
        }
        pet.Opacity=Math.Clamp((prefs["opacity"]?.GetValue<int>()??100)/100d,.2,1);
        var flags=GetWindowLongPtr(handle,-20).ToInt64()|0x08000000|0x80;
        SetWindowLongPtr(handle,-20,new IntPtr(Enabled("locked")?flags|0x20:flags&~0x20));
    }
    void Corner(){
        var area=SystemParameters.WorkArea;
        pet.Left=area.Right-pet.Width-24;pet.Top=area.Bottom-pet.Height-12;
    }
    void Remember()=>File.WriteAllText(Origin,JsonSerializer.Serialize(new double[]{pet.Left,pet.Top}));
    void Constrain(){
        var x=SystemParameters.VirtualScreenLeft;var y=SystemParameters.VirtualScreenTop;
        pet.Left=Math.Clamp(pet.Left,x,Math.Max(x,x+SystemParameters.VirtualScreenWidth-pet.Width));
        pet.Top=Math.Clamp(pet.Top,y,Math.Max(y,y+SystemParameters.VirtualScreenHeight-pet.Height));
    }
    void ShowControls(){
        Send(cat,"pause",true);pet.Hide();active.Clear();
        SetMouseWheel(false);
        panel.Show();panel.WindowState=WindowState.Normal;panel.Activate();Send(controls,"pause",false);
    }
    void ShowCat(){
        Send(controls,"pause",true);panel.Hide();pet.Show();Send(cat,"pause",false);
        SetMouseWheel(Enabled("input"));
    }
    void Quit(){
        quitting=true;
        timer.Stop();tray.Visible=false;tray.Dispose();
        if(handle!=IntPtr.Zero){
            UnregisterHotKey(handle,1);UnregisterHotKey(handle,2);SetMouseWheel(false);
        }
        Shutdown();
    }
    Point CursorPosition(){
        var p=Forms.Cursor.Position;
        return pet.PointFromScreen(new Point(p.X,p.Y));
    }
    void FinishDrag(){if(drag!=null){drag=null;Constrain();Remember();}}
    void Tick(object? sender,EventArgs e){
        if(!pet.IsVisible||!ready.Contains(cat))return;
        if(hidden)Send(cat,"paint");
        if(drag is Point offset){
            if(!IsDown(1))FinishDrag();
            else{
                var q=CursorPosition();
                pet.Left+=q.X-offset.X;pet.Top+=q.Y-offset.Y;
            }
        }
        bool input=Enabled("input");
        var b=input? ((IsDown(1)?1:0)|(IsDown(2)?2:0)|(IsDown(4)?4:0)):0;
        if(buttons!=b||Forms.Cursor.Position!=lastCursor||wheel!=0){
            var p=CursorPosition();
            Send(cat,"mouse",new double[]{p.X*640/pet.Width,p.Y*550/pet.Height,b,wheel});
            buttons=b;lastCursor=Forms.Cursor.Position;wheel=0;
        }
        if(!input)return;
        // Only the set of currently pressed physical positions reaches the renderer.
        pressed.Clear();
        bool anonymous=Enabled("privacy");
        foreach(var pos in positions){
            if(pos.Length==4&&pos[1]>=0&&IsDown(pos[1]))pressed.Add(anonymous?-1-pos[3]:pos[2]);
        }
        if(active.SetEquals(pressed))return;
        void Pose(int n,bool down){
            object p=n<0?(n==-1?"L":"R"):n;
            Send(cat,"key",new object[]{p,down});
        }
        foreach(var key in active)if(!pressed.Contains(key))Pose(key,false);
        foreach(var key in pressed)if(!active.Contains(key))Pose(key,true);
        active.Clear();active.UnionWith(pressed);
    }
    // Mouse wheel only. No global keyboard or mouse hooks.
    void SetMouseWheel(bool listen){
        var device=new RawDevice{Page=1,Usage=2,Flags=listen?0x100u:1u,Target=listen?handle:IntPtr.Zero};
        RegisterRawInputDevices(new[]{device},1,(uint)Marshal.SizeOf<RawDevice>());
    }
    IntPtr WindowEvents(IntPtr hwnd,int msg,IntPtr wParam,IntPtr lParam,ref bool handled){
        if(msg==0x0312){Toggle(wParam.ToInt32()==1?"locked":"privacy");handled=true;}
        if(msg==0x00FF && Enabled("input") && pet.IsVisible){
            const uint size=48,header=24;
            uint length=size;
            IntPtr data=Marshal.AllocHGlobal((int)size);
            try{
                if(GetRawInputData(lParam,0x10000003,data,ref length,header)==size&&Marshal.ReadInt32(data)==0&&(Marshal.ReadInt16(data,28)&0x0400)!=0)
                    wheel=-Math.Sign(Marshal.ReadInt16(data,30));
            } finally{Marshal.FreeHGlobal(data);}
        }
        return IntPtr.Zero;
    }
    static bool IsDown(int v)=>(GetAsyncKeyState(v)&0x8000)!=0;
    [StructLayout(LayoutKind.Sequential)] struct RawDevice{public ushort Page,Usage;public uint Flags;public IntPtr Target;}
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
    [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr hwnd,int id,uint mods,uint key);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr hwnd,int id);
    [DllImport("user32.dll",EntryPoint="GetWindowLongPtrW")] static extern IntPtr GetWindowLongPtr(IntPtr hwnd,int index);
    [DllImport("user32.dll",EntryPoint="SetWindowLongPtrW")] static extern IntPtr SetWindowLongPtr(IntPtr hwnd,int index,IntPtr value);
    [DllImport("user32.dll")] static extern bool RegisterRawInputDevices(RawDevice[] devices,uint count,uint size);
    [DllImport("user32.dll")] static extern uint GetRawInputData(IntPtr input,uint cmd,IntPtr data,ref uint size,uint hdrSize);
}
