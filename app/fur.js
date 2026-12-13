// Hair direction is defined in each moving part's local space. These three
// transparent textures are rasterized once, independent of the coat colours.
;(() => {
  const cache=new Map()
  const profiles={
    head:[272,224,0x31ffef],
    chest:[250,180,0x29d912],
    limb:[60,270,0x67bc9f],
    paw:[62,48,0xf9da31]
  }
  function generate(kind) {
    const [w,h,seed]=profiles[kind]
    const canvas=typeof document==='object'?document.createElement('canvas'):new OffscreenCanvas(w*2,h*2)
    canvas.width=w*2;canvas.height=h*2
    const c=canvas.getContext('2d')
    c.scale(2,2)
    let state=seed
    function random(){
      state=(Math.imul(state,1664525)+1013904223)>>>0
      return state/4294967296
    }
    const limb=kind==='limb',face=kind==='head',paw=kind==='paw'
    const gradient=c.createRadialGradient(w*.45,h*.4,w*.12,w*.5,h*.47,limb?w*.74:w*.61)
    gradient.addColorStop(0,'rgba(255,243,204,.14)')
    gradient.addColorStop(.58,'rgba(255,237,210,0)')
    gradient.addColorStop(1,'rgba(88,43,17,.16)')
    c.fillStyle=gradient
    if(!limb)c.fillRect(0,0,w,h)
    const count=Math.floor(w*h*(paw?.31:.235))
    const length=face?1:paw?.54:1.05
    // Adjacent tufts are combed together. On the cheeks the hair fans away
    // from the nose. Along the spine and limbs it lies almost parallel.
    for(let pass=0;pass<2;pass++){
      const detail=pass===1
      for(let n=0;n<(detail?count:count/5);n++){
        const x=random()*w,y=random()*h
        const nx=2*x/w-1,ny=2*y/h-1
        const curl=.09*Math.sin(x*.12+y*.04)+.08*Math.sin(y*.16-x*.08)
        let direction=nx*.37
        if(face){
          const spread=Math.tanh(nx*3.8)
          const transition=Math.tanh((ny-.11)*2.5)
          direction=spread*(1.30-.52*transition)
          direction+=Math.sin(ny*5)*spread*.14
          if(ny>.36)direction*=1.08-(ny-.36)*.9
        }
        if(limb)direction=nx*.14
        if(paw)direction=nx*.65
        direction+=curl+(random()-.5)*.47
        const len=length*(detail?3.5+random()*7:10+random()*6)
        const dx=Math.sin(direction)*len,dy=Math.cos(direction)*len
        const thick=(detail?.25+random()*.45:1.5+random())*length
        const bend=(random()-.6)*.14
        const perpendicularX=dy/len*thick,perpendicularY=-dx/len*thick
        const cx=x+dx*.56+dy*bend,cy=y+dy*.56-dx*bend
        c.beginPath()
        c.moveTo(x,y)
        c.quadraticCurveTo(cx+perpendicularX,cy+perpendicularY,x+dx,y+dy)
        c.quadraticCurveTo(cx-perpendicularX,cy-perpendicularY,x,y)
        const bright=random()>.43
        c.fillStyle=bright?'#fff8de':'#572508'
        c.globalAlpha=(detail?.15+random()*.41:.07+random()*.12)*(bright?1:.65)
        c.fill()
      }
    }
    return canvas
  }
  CatFriend.fur=(c,kind,x,y,w,h,amount=1)=>{
    if(!amount)return
    if(!cache.has(kind))cache.set(kind,generate(kind))
    const alpha=c.globalAlpha
    c.globalAlpha=amount*alpha*(kind==='chest'?.58:.74)
    c.drawImage(cache.get(kind),x,y,w,h)
    c.globalAlpha=alpha
  }
})()
