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
                    return {err:window.smokeError||[],dim:[c.width,c.height,c.clientWidth,c.clientHeight],time:Little.m.t,held:Little.m.held.size,visible:document.visibilityState,mode:location.hash,pet:Host.pet,texture:Little.s.texture,style:Little.s.style,keys:Little.m.lit.size,area:coverage,ok:Host.pet&&Little.m.lit.size===1&&coverage>.10&&coverage<.85&&Little.s.texture&&Little.s.style==='plush'}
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
                        exit(result as? Bool == true ? 0 : 2)
                    }
                }
            }
        }
        DispatchQueue.main.asyncAfter(deadline:.now()+10){exit(3)}
    }
}
