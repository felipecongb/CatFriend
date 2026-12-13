// Shared articulated illustration, drawn in a 640 × 550 coordinate space.
;(() => {
  const {coats,keyCenter,keys,clamp}=CatFriend
  const ink='#402a25',red='#eb493b',ruby='#b92d31',gold='#ffbf36',milk='#fff9ec'
  const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos
  function tint(hex,amount){
    const n=parseInt(hex.slice(1),16), target=amount<0?0:255, blend=v=>Math.round(v+(target-v)*Math.abs(amount))
    return 'rgb('+blend(n>>16)+','+blend(n>>8&255)+','+blend(n&255)+')'
  }
  const headPath='M-120 -29 Q-127 -68 -117 -109 C-113 -129 -104 -130 -86 -120 Q-60 -106 -43 -89 Q-6 -98 40 -89 Q62 -107 89 -120 Q112 -132 117 -110 Q128 -68 120 -30 C140 12 137 50 102 70 C77 87 42 93 0 93 C-50 93 -88 86 -110 66 Q-148 34 -120 -29Z'
  const bodyPath='M217 282 C218 330 170 351 185 398 C198 443 263 435 306 435 C362 435 419 440 429 395 C439 350 389 313 384 276Z'
  const pathCache=new Map()
  function painter(c) {
    c.lineJoin='round';c.lineCap='round'
    let textured=false
    function hairs(kind,x,y,w,h,opacity=1){
      if(textured)CatFriend.fur(c,kind,x,y,w,h,opacity)
    }
    function roundFur(x,y,w,h){
      if(!textured)return
      const p=new Path2D();p.ellipse(x,y,w,h,0,0,TAU)
      clipped(p,()=>hairs('paw',x-w,y-h,2*w,2*h))
    }
    function path(d) {
      if(typeof d!=='string')return d
      if(!pathCache.has(d))pathCache.set(d,new Path2D(d))
      return pathCache.get(d)
    }
    function draw(p,fill,outline=ink,w=5){
      const shape=path(p)
      if(fill){c.fillStyle=fill;c.fill(shape)}
      if(outline&&w){c.lineWidth=w;c.strokeStyle=outline;c.stroke(shape)}
    }
    const solid=(p,color)=>draw(p,color,null)
    const line=(d,color=ink,w=4)=>draw(d,null,color,w)
    function oval(x,y,rx,ry,fill,outline=null,w=4,angle=0) {
      const p=new Path2D();p.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,TAU);draw(p,fill,outline,w)
    }
    function box(x,y,width,height,r,fill,outline=null,w=2) {
      const p=new Path2D();p.roundRect(x,y,width,height,r);draw(p,fill,outline,w)
    }
    function group(x,y,sx,sy,r,fn){
      c.save(); c.translate(x,y); c.rotate(r); c.scale(sx,sy);fn();c.restore()
    }
    function clipped(d,fn){c.save();c.clip(path(d));fn();c.restore()}
    function star(x,y,r,color,outline=null,w=2.8) {
      group(x,y,r/20,r/20,0,()=>draw('M0 -22 Q2 -3 17 0 Q2 3 0 22 Q-3 3 -17 0 Q-3 -3 0 -22Z',color,outline,w))
    }
    function heart(x,y,r) {
      group(x,y,r/20,r/20,-.18,()=>draw('M0 18 C-40 -9 -13 -28 0 -12 C14 -29 39 -8 0 18Z','#ff6b76',ink,3))
    }
    function tuft(s,side){
      group(0,0,side,1,0,()=>{
        const color=s.pattern==='calico'?(side===1?s.mark:'#ec973a'):s.pattern==='point'?s.mark:s.fur
        solid('M55 -81 Q74 -104 112 -125 L129 -34Z',color)
        draw('M74 -81 Q93 -99 103 -101 Q107 -89 107 -54 Q91 -71 74 -81Z','#ffa59e',ink,3.7)
        solid('M92 -76 L104 -82 L101 -70 L111 -70 L105 -59Z','#ffd1ad')
      })
    }
    function markings(s){
      const {mark,bib,fur,pattern}=s
      if(pattern==='tabby'){
        for(let i=-1;i<=1;i++){
          group(i*35,-91,1,1,-i*.3,()=>solid(i===0?'M-11 -8 L11 -8 Q12 43 0 45 Q-12 43 -11 -8Z':'M-10 -8 L10 -8 Q11 31 0 33 Q-10 31 -10 -8Z',mark))
        }
        for(const side of [-1,1])group(0,0,side,1,0,()=>{
          solid('M136 -5 Q85 0 104 10 Q113 15 136 12 M135 23 Q84 20 104 31 Q114 37 130 41Z',mark)
        })
      }
      if(pattern==='point'){
        solid('M-117 -58 Q-73 -89 -33 -57 Q0 -39 33 -57 Q76 -88 114 -60 Q104 -27 106 12 C105 66 56 83 0 81 C-72 81 -104 48 -105 15 Q-109 -9 -117 -58Z',mark)
      }
      if(pattern==='calico'||pattern==='tortie'){
        solid('M-134 48 C-80 53 -31 27 -20 -12 Q-4 -59 -10 -103 L-135 -136Z',pattern==='calico'?'#f49e42':mark)
        solid('M25 -112 C15 -56 47 -35 55 -19 Q80 7 143 2 L127 -139Z',pattern==='calico'?mark:'#2b2b35')
        if(pattern==='tortie'){
          oval(91,54,44,27,mark,null,0,-.24)
          oval(48,-64,23,14,mark)
          oval(-94,-37,16,21,fur)
        }
      }
      if(pattern==='tux'){
        solid('M0 -45 C-22 -42 -13 0 -50 22 Q-91 48 -139 36 L-105 103 H112 L137 34 Q62 49 30 7 Q17 -10 13 -33 Q10 -45 0 -45Z',bib)
      }else if(pattern!=='point'&&pattern!=='plain'){
        solid('M-117 78 Q-106 56 -58 50 Q-33 48 -21 35 Q0 16 21 35 Q38 49 61 50 Q104 51 116 82 L103 109 H-107Z',bib)
      }
    }
    function face(s,m,small=false) {
      const gx=m?.gaze.x||0,gy=m?.gaze.y||0,near=m?.gaze.near||0
      const closed=m?.closed||0,pat=m?.pat||0,asleep=m?.sleep||0
      const dark=['point'].includes(s.pattern)||(parseInt(s.fur.slice(1,3),16)<100&&s.pattern!=='tux')
      const faceInk=dark?'#ffebcd':ink
      solid(headPath,s.fur)
      clipped(headPath,()=>{
        markings(s)
        if(!small)hairs('head',-136,-108,272,205)
        tuft(s,1);tuft(s,-1)
        solid('M-141 8 Q-116 80 -5 80 C86 80 125 61 142 5 L136 105 H-144Z','#59251916')
      })
      line(headPath,ink,small?10:5.6)
      group(gx*4,gy*4,1,1,0,()=>{
        for(const i of [-1,1]){
          const x=i*56,y=7
          if(closed>.82){
            group(x,y,1,1,0,()=>line(pat>.5?'M-22 4 Q0 -18 22 4':'M-23 0 Q0 15 23 0',faceInk,small?10:6.5))
          }else{
            group(x,y,1,Math.max(.1,1-closed),i*.01,()=>{
              oval(0,0,small?24:25.5,small?30:31,s.eyes,'#382624',small?7:4)
              oval(gx*5,-3+gy*4,16+near*6,24.5+near*2,'#241b20')
              oval(gx*5-6,-13+gy*4,7,8,'#fffdfa')
              if(!small)oval(gx*5+6,-3+gy*4,3,3,'#fffdfa')
            })
          }
          oval(i*88,37,15+pat*4,7.2+pat*3,'rgba(255,128,122,'+(.51+pat*.4)+')',null,0,i*-.12)
          if(!small){
            for (let j=0;j<3;j++)group(i*88+8*(j-1),36,1,1,.32,()=>line('M0 -3 L0 3','#d959526b',2))
            group(0,0,i,1,0,()=>{
              line('M107 27 Q129 22 149 23',ink,3.7)
              line('M105 42 Q131 44 143 50',ink,3.7)
            })
          }
        }
        if(asleep>.6)oval(0,48,5,6,ink)
        else line('M-16 39 C-14 48 -4 48 0 38 C4 48 14 48 16 39',faceInk,small?7:4)
        draw('M-8 28 Q0 25 8 28 Q10 32 0 37 Q-10 32 -8 28Z','#eb7771',ink,small?5:3.5)
      })
    }
    function santa(t=0){
      // Origin at centre of hat band, pompom hangs from a curved fold.
      draw('M-86 -7 C-78 -46 -39 -112 13 -104 C60 -98 95 -63 116 -38 L93 -17 L60 -39 Q74 -23 82 -6Z',red,ink,5)
      solid('M-78 -15 Q3 -21 49 -68 Q62 -50 59 -39 Q69 -19 79 -10Z',ruby)
      line('M-51 -45 Q-28 -80 3 -85','#ff8871',7)
      line('M60 -39 L49 -67',ink,4)
      group(107,-31+sin(t*3)*2,1,1,0,()=>{
        draw('M-20 -2 C-26 -18 -11 -31 3 -24 C14 -29 29 -14 24 -1 Q30 14 14 20 C4 32 -16 23 -17 16 Q-28 11 -20 -2Z',milk,ink,5)
        solid('M-14 9 Q10 18 22 1 Q21 15 11 17 Q-2 26 -14 9Z','#efdccd')
      })
      draw('M-89 -17 C-66 -28 47 -28 81 -17 Q98 -13 95 8 Q93 22 78 21 Q-3 9 -81 22 Q-102 23 -102 5 Q-104 -10 -89 -17Z',milk,ink,5)
      solid('M-98 3 Q-68 -10 64 3 Q92 7 92 -6 Q95 17 80 18 Q-2 6 -82 19 Q-97 20 -98 3Z','#ecd7c8')
    }
    function antler(){
      const p='M-4 10 Q0 -24 -17 -48 Q-26 -66 -20 -99 M-12 -41 Q-51 -37 -53 -72 M-19 -62 Q13 -60 21 -85'
      line(p,ink,27);line(p,'#ba713d',18)
      oval(-4,-1,19,12,red,ink,4,-.1)
      oval(-4,-2,6,6,gold)
    }
    function bow(){
      draw('M0 0 C-41 -39 -53 -37 -49 2 Q-51 49 0 9 Q56 44 50 -6 C48 -37 39 -33 0 0Z',red,ink,6)
      line('M-27 -6 L-8 3 M8 1 L27 -6',ruby,6)
      draw('M-6 6 L-25 48 L-6 41 L0 51 L7 13 L20 43 L25 34 L42 37 L12 2Z',red,ink,5)
      oval(0,4,12,13,'#ff7662',ink,5)
    }
    function bell(){
      oval(0,-32,9,11,gold,ink,5)
      oval(0,2,34,34,gold,ink,5)
      solid('M-28 9 Q4 26 31 -6 Q28 26 7 32 Q-20 36 -28 9Z','#e88b24')
      line('M-20 -9 Q-16 -18 -7 -20','#fff2ab',6)
      line('M-31 7 Q0 13 31 7',ink,4);oval(0,14,6,6,ink);line('M0 14 V34',ink,5)
    }
    function scarf(){
      draw('M56 2 Q72 48 54 75 Q73 91 98 90 Q114 54 91 0Z',ruby,ink,5)
      draw('M47 8 Q76 31 77 78 Q94 86 121 68 Q116 22 84 -6Z',red,ink,5)
      line('M76 57 Q93 59 113 47 M78 67 Q96 68 116 57',milk,5)
      line('M80 82 L82 89 M91 82 L93 89 M103 78 L106 85 M114 73 L119 79',ink,4)
      draw('M-99 -24 Q-111 -4 -102 15 C-77 43 71 44 103 13 Q111 0 101 -23 Q1 -4 -99 -24Z',red,ink,5)
      solid('M-103 -1 Q-78 26 40 20 Q90 16 104 -2 L101 11 Q77 34 8 32 Q-70 34 -100 13Z',ruby)
      line('M-89 9 Q-77 17 -53 18','#ff8a67',5)
    }
    function lights(t,n=12,width=392) {
      const colors=['#ff6654','#72d5a5','#ffda61','#79b9ff','#ff8aab']
      const wire=new Path2D()
      wire.moveTo(-width/2-13,-3)
      for(let j=0;j<n;j++){
        const x=width*(j/(n-1)-.5),y=(j%2)*5
        wire.quadraticCurveTo(x-width/(2*n),y+4,x,y)
      }
      wire.lineTo(width/2+12,-3)
      line(wire,ink,4)
      for(let j=0;j<n;j++){
        const x=width*(j/(n-1)-.5),y=(j%2)*5,col=colors[j%colors.length]
        group(x,y,1,1,sin(j*2.3)*.29,()=>{
          box(-4,-3,8,8,2,ink)
          oval(0,9,7.5,9,col,ink,2.8)
          oval(-2,6,2.6,3.4,'rgba(255,255,235,'+(.56+.4*sin(t*4+j*2))+')')
          oval(0,9,11,12,col+(sin(t*3+j*2)>0?'42':'06'))
        })
      }
    }
    function snowflake(){
      for(let i=0;i<6;i++)group(0,0,1,1,i*TAU/6,()=>{
        line('M0 0 V-40 M-11 -29 L0 -20 L11 -29','#317ab0',9)
        line('M0 0 V-40 M-11 -29 L0 -20 L11 -29','#acebff',4)
      })
    }
    function accessory(id){
      switch(id){
        case 'hat':group(-5,15,.34,.34,.1,santa);break
        case 'mini':group(4,9,.24,.24,.48,santa);star(-22,-16,8,gold,ink,5);break
        case 'antlers':for(const i of [-1,1]) group(i*16,28,i*.49,.49,i*.16,antler);break
        case 'scarf':group(0,-8,.34,.43,-.16,scarf);break
        case 'collar':group(0,-10,.72,.72,-.12,()=>{
          draw('M-44 -17 Q0 -2 44 -17 L41 13 Q-4 30 -42 13Z',red,ink,4)
          group(0,31,.56,.56,0,bell)
        });break
        case 'bell':group(0,2,.8,.8,.16,bell);break
        case 'bow':group(0,-6,.65,.69,-.08,bow);break
        case 'lights':group(0,-8,1.2,1.3,-.14,()=>lights(0,3,50));break
        case 'snow':group(0,0,.77,.77,0,snowflake);break
        case 'stars':star(-9,3,27,gold,ink,3.5);star(20,-19,13,'#ffe367',ink,5);star(20,20,9,'#ffaf3e',ink,6);break
      }
    }
    function tail(s,m){
      const {t,sleep}=m
      const u=m.tailClock
      const lift=(1-sleep)*111+20*sin(u)*m.tailEnergy
      const x=526+(15*sin(u*.5)-11*sin(u))*m.tailEnergy
      const y=412-lift
      const a={x:390,y:384},b={x:488,y:439},d={x,y}
      const ctrl={x:x-30+35*cos(u)*m.tailEnergy,y:y-30+lift*.68}
      function point(t){
        const h=1-t
        return ['x','y'].map(k=>h*h*h*a[k]+3*h*h*t*b[k]+3*h*t*t*ctrl[k]+t*t*t*d[k])
      }
      function segment(start,end,color,w){
        const p=new Path2D();p.moveTo(...point(start))
        for(let j=1;j<=32;j++)p.lineTo(...point(start+(end-start)*j/32))
        line(p,color,w)
      }
      segment(0,1,ink,49);segment(0,1,s.fur,39)
      c.save()
      c.lineCap='butt'
      if(s.pattern==='tabby'){
        segment(.31,.40,s.mark,39)
        segment(.56,.66,s.mark,39)
        segment(.78,.91,s.mark,39)
      }
      if(['point','tortie','calico'].includes(s.pattern))segment(.22,1,s.mark,39)
      c.lineCap='round'
      if(['point','tortie','calico'].includes(s.pattern))oval(x,y,19,19,s.mark)
      else if(['tabby','tux'].includes(s.pattern))oval(x,y,19,19,s.bib)
      if(textured) {
        const strip=new Path2D()
        function boundary(u,side){
          const [px,py]=point(u),[px2,py2]=point(u+.001)
          const a=Math.atan2(py2-py,px2-px)
          return [px-side*18*Math.sin(a),py+side*18*Math.cos(a)]
        }
        strip.moveTo(...boundary(0,1))
        for(let j=1;j<=20;j++)strip.lineTo(...boundary(j/20,1))
        for(let j=20;j>=0;j--)strip.lineTo(...boundary(j/20,-1))
        clipped(strip,()=>group(a.x,a.y,1,1,Math.atan2(a.x-d.x,d.y-a.y),()=>{
          hairs('limb',-68,-16,136,266,.88)
        }))
        roundFur(x,y,18,18)
      }
      c.restore()
      const [tx,ty]=point(.9)
      if(s.extras.includes('bell'))group(tx,ty+30,.58,.58,sin(u)*.32,bell)
      if(s.extras.includes('bow'))group(tx,ty,.65,.65,sin(u)*.2,bow)
    }
    function paw(x,y,sz,color,turn=0,press=0){
      group(x,y,sz*(1+.11*press),sz*(1-.12*press),turn,()=>{
        draw('M-26 5 C-27 -11 -15 -22 0 -22 C17 -22 27 -10 26 6 C25 18 14 22 1 22 Q-24 22 -26 5Z',color,ink,5)
        roundFur(0,0,23,19)
        solid('M-23 4 Q-1 22 23 4 Q21 20 0 19 Q-21 19 -23 4Z',tint(color,-.1))
        line('M-8 20 Q-12 16 -9 10 M8 20 Q11 16 8 10',ink,3.2)
      })
    }
    function arm(s,m,i) {
      const {x,y,press}=m.paws[i], side=i?1:-1
      const ax=303+side*72+(m.head.x-302)*.40,ay=347+12*m.sleep
      const fur=s.pattern==='point'?s.mark:(s.pattern==='calico'&&i?s.mark:s.fur)
      const curve=new Path2D()
      curve.moveTo(ax,ay)
      curve.quadraticCurveTo((ax+x)*.5+side*17,(ay+y)*.5-6,x,y)
      line(curve,ink,50);line(curve,fur,40)
      oval(ax,ay-5,24,18,fur)
      const armLength=Math.hypot(x-ax,y-ay)
      group(ax,ay,1,1,Math.atan2(ax-x,y-ay),()=>{
        const patch=new Path2D()
        patch.moveTo(-18,0)
        patch.quadraticCurveTo(-18+side*14,armLength*.5,-18,armLength)
        patch.lineTo(18,armLength);patch.quadraticCurveTo(18+side*14,armLength*.5,18,0)
        clipped(patch,()=>hairs('limb',-34,0,68,270,.91))
      })
      const angle=Math.atan2(-(x-ax),y-ay)
      if(s.pattern==='tabby'){
        group((x+ax)*.5+side*8,(y+ay)*.5-3,side,1,angle,()=>{
          solid('M19 -9 Q-14 -5 18 1 M18 5 Q-10 9 18 15',s.mark)
        })
      }
      const dark=['point','tortie'].includes(s.pattern)
      paw(x,y,1.03,dark?s.mark:s.bib,angle*.35,press)
    }
    // In the two flat styles draw the washing paw on the near side of
    // the cheek, after the head, just as in the plush renderer.
    function washFace(s,m,foot,matte){
      if(m.wash<.12)return
      const {x,y,twist}=m.paws[0]
      const path=new Path2D()
      const base=m.head.x-(matte?56:76)
      path.moveTo(base,matte?292:339)
      path.quadraticCurveTo(base-41,313,x,y)
      c.save()
      c.globalAlpha*=clamp((m.wash-.12)*2.2)
      line(path,matte?tint(s.fur,-.32):ink,matte?37:46)
      line(path,s.fur,matte?34:36)
      if(matte)oval(x,y,23,18,foot,tint(foot,-.33),1.6,twist)
      else paw(x,y,1.04,foot,twist)
      c.restore()
    }
    function mouse(s,m){
      group(m.mx,m.my,1,1,.28,()=>{
        const p='M-31 7 Q-32 -39 0 -39 Q32 -39 31 7 Q30 40 0 40 Q-30 40 -31 7Z'
        group(0,6,1,1,0,()=>draw(p,s.base,ink,4.5))
        draw(p,s.mouse,ink,4.5)
        clipped(p,()=>{
          if(m.buttons&1)box(-32,-39,32,33,3,s.accent)
          if(m.buttons&2)box(0,-39,32,33,3,s.accent)
          solid('M-32 -8 Q-18 42 17 29 L30 9 Q26 40 -2 41 Q-40 39 -32 -8Z','#44180021')
        })
        line('M0 -39 V-5 M-30 -6 Q0 0 30 -6',ink,3)
        box(-5.5,-30+m.wheel*1.8,11,19,6,m.buttons&4?red:s.accent,ink,3)
        line('M-3 -21 H3',ink,1.5)
        if(Math.abs(m.wheel)>.4){
          group(-1,-51,1,Math.sign(m.wheel),0,()=>line('M-6 -3 L0 3 L6 -3 M-6 -11 L0 -5 L6 -11',ink,3))
        }
      })
    }
    function keyboard(s,m){
      const casing='M143 422 H505 Q514 422 517 433 L536 502 Q538 514 525 514 H123 Q111 514 113 502 L131 433 Q134 422 143 422Z'
      group(0,9,1,1,0,()=>draw(casing,tint(s.base,-.3),ink,5))
      draw(casing,s.base,ink,5)
      for(const k of keys){
        let {x,y,w}=keyCenter(k)
        const lit=m.lit.has(k)
        const color=lit?'#ff7950':k.accent?s.accent:s.key
        w-=3.1
        if(!lit)box(x-w/2,y-3,w,12.5,3,tint(color,-.22))
        y+=lit?3:0
        box(x-w/2,y-7,w,12.4,3.4,color)
        if(!lit)box(x-w/2+2,y-6,w-4,1.6,1,'#ffffff88')
        if(k.code.startsWith('Arrow')) {
          const idx=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(k.code)
          group(x,y-1,1,1,idx*Math.PI/2,()=>line('M-1 -2 L2 0 L-1 2','#563225',1.8))
        } else if(k.code==='Space'){
          box(x-14,y,28,1.8,1,'#4b1f1b4d')
        } else if(lit||k.code==='KeyJ'||k.code==='KeyF')oval(x,y,2,1.3,lit?milk:'#54302455')
      }
      if(s.extras.includes('lights')) group(324,513,1,1,0,()=>lights(m.t))
    }
    function flurries(t,front){
      for(let j=front?0:8;j<(front?8:42);j++){
        const v=25+(j*19)%40
        const y=(t*v+j*146)%546
        const x=28+(j*217)%580+sin(t*.8+j)*18
        c.globalAlpha=Math.min(.86,y/50,(546-y)/42)*(front?.78:1)
        oval(x,y,2+j%4,2+j%4,'#fffcfa',front?'#85769425':null,1)
      }
      c.globalAlpha=1
    }
    // Thin, matte finish for the small floating window.
    function classic(s,m,desktop){
      const t=m.t, has=id=>s.extras.includes(id),pattern=coats[s.coat].pattern
      const accent=s.accent, fur=s.fur, mark=s.mark
      const edge=tint(fur,-.33), white=s.bib, foot=pattern==='point'?mark:white
      const cream='#fffcf2', crimson='#c94439'
      const deep=pattern==='point'||pattern==='tortie'||parseInt(fur.slice(1,3),16)<95
      const stripe=pattern==='tabby', point=pattern==='point', patch=pattern==='calico'||pattern==='tortie'
      const change=clamp((t-m.change)/.36)
      const bob=m.breath
      const {pat,dream,sleep,gaze}=m
      const [l,r]=m.paws
      const lean=m.lean
      const dx=lean+m.lookX*12+pat*14*gaze.x
      const down=m.nod-m.hop+sleep*68-10*dream+pat*9+bob-sin(change*Math.PI)*4
      const hx=302+dx,hy=202+down
      const angle=dx*.0022-sleep*.2+pat*gaze.x*.18+m.turn+.012*sin(m.phase*1.71)
      m.head={x:hx,y:hy}
      if(desktop&&has('snow'))flurries(t,false)
      oval(310,426,119,9,'#52321a0e')
      // Tail in two travelling bends. The tip settles last when the cat falls asleep.
      const phase=m.tailClock
      const tailEndX=507+sin(phase*.57)*17*m.tailEnergy
      const tailEndY=313+sin(phase)*20*m.tailEnergy+sleep*99
      const tipAngle=cos(phase)*.26*m.tailEnergy
      const tailPath=new Path2D()
      tailPath.moveTo(354,354+sleep*38)
      tailPath.bezierCurveTo(458,421,423+14*m.tailEnergy*sin(phase-.8),tailEndY-20*tipAngle,tailEndX,tailEndY)
      line(tailPath,patch||point?mark:fur,26)
      group(tailEndX,tailEndY,1,1,tipAngle,()=>{
        if(stripe)line('M-10 -1 L-1 0',mark,24)
        if(pattern==='tux')line('M-19 -1 L-1 0',white,25)
        if(has('bow'))group(-14,1,.44,.44,.1,bow)
        if(has('bell'))group(-12,20,.4,.4,-tipAngle,bell)
      })
      for(const side of [-1,1]){
        const flex=m.feet[side===1?1:0].kick
        oval(300+side*(62+44*flex),417-22*flex,22,16,foot,tint(foot,-.27),1.4,side*-.31)
      }
      const bodyX=300+dx*.27
      group(bodyX,419,1+.08*sleep,1+dream*.09-sleep*.19+bob*.004,0,()=>{
        c.transform(1,0,-dx*.0036,1,0,0)
        const torso='M-76 -179 C-76 -218 51 -229 69 -178 Q80 -154 96 -77 Q109 -1 41 1 Q-21 6 -58 -1 C-103 -12 -107 -64 -96 -99Z'
        draw(torso,fur,edge,1.4)
        clipped(torso,()=>{
          if(pattern==='tux'||point)solid('M-49 -207 Q-17 -170 -45 -110 Q-76 -47 -38 15 H45 Q78 -57 48 -94 Q20 -136 46 -204Z',white)
          if(patch){
            oval(-66,-38,43,66,pattern==='calico'?'#df9b4e':mark)
            oval(83,-120,55,67,mark)
          }
          hairs('chest',-110,-190,220,200)
          if(stripe)for(const side of [-1,1])group(0,0,side,1,0,()=>{
            solid('M99 -103 Q45 -121 98 -94 M102 -79 Q48 -101 103 -69 M102 -54 Q60 -68 101 -46Z',mark)
          })
        })
      })
      // A low-profile mechanical keyboard, with each cap independently depressed.
      const deck='M146 434 H504 Q512 434 514 442 L528 506 Q530 516 521 516 H127 Q118 516 120 506 L135 442 Q137 434 146 434Z'
      draw(deck,s.base,tint(s.base,-.32),2.3)
      for(const k of keys){
        const center=keyCenter(k),x=center.x,w=center.w-2.25
        const pressed=m.lit.has(k)
        const y=center.y+4
        const col=pressed?'#eb6657':k.accent?s.accent:k.w>1&&k.code!=='Space'?tint(s.key,-.14):s.key
        box(x-w/2,y-3.5,w,13.6,2.2,tint(col,-.18))
        box(x-w/2,y-7+(pressed?5:0),w,13,2.5,col)
        if(k.w===1&&!pressed)oval(x,y-1,1.42,1.05,'#322c2a')
      }
      if(has('lights')){
        group(323,494,1,1,0,()=>{
          line('M-196 0 Q-130 20 -80 8 Q-23 -5 40 7 Q122 20 193 0','#386443',5)
          const cols=['#c44b3f','#edb64f','#599365','#659bd0','#da8aaf']
          for(let i=0;i<13;i++){
            const x=-190+i*31.7,y=7+sin(i*.85-.6)*5
            const col=cols[i%5]
            oval(x,y,7.8,9,col,'#514534',.8,.15*sin(i))
            oval(x-2,y-3,2,2,'rgba(255,250,223,'+(.45+sin(t*3+i)*.35)+')')
          }
        })
      }
      group(m.mx,m.my,1,1,.36,()=>{
        oval(0,0,27,30,s.mouse,ink,2.6,.36)
        if(m.buttons&1)oval(-10,-11,7,9,accent)
        if(m.buttons&2)oval(10,-11,7,9,accent)
        box(-2.3,-14+m.wheel*2,4.6,15,2.2,m.buttons&4?accent:ink)
        oval(0,-10+m.wheel*2,2.8,4.3,accent)
        if(Math.abs(m.wheel)>.32)group(0,-43,1,Math.sign(m.wheel),0,()=>line('M-5 -2 L0 3 L5 -2 M-5 -11 L0 -6 L5 -11',edge,2.8))
      })
      // Tapered forelegs follow the shoulders when the torso shifts.
      for(const i of [1,0]){
        const side=i?1:-1,p=m.paws[i]
        const ax=300+side*49+dx*.65,ay=260+down*.67
        const x=p.x,y=p.y+4,h=Math.hypot(x-ax,y-ay),a=Math.atan2(ax-x,y-ay)
        const armColor=patch?(i?mark:fur):fur
        group(ax,ay,1,1,a,()=>{
          const outline=new Path2D()
          outline.moveTo(-28,0);outline.quadraticCurveTo(-22,h*.39,-17,h-4)
          outline.lineTo(18,h-4);outline.quadraticCurveTo(16,h*.46,29,0)
          draw(outline,armColor,tint(armColor,-.31),1.8)
          clipped(outline,()=>hairs('limb',-30,0,60,270))
          if(stripe&&h>135) {
            oval(0,h*.5,13,15,tint(fur,.19),edge,1)
            oval(-3,h*.5+3,2,2,mark)
          }
          if(point)box(-17,h-40,34,37,6,mark)
        })
        oval(x,y+3,23,17,foot,tint(foot,-.46),1.6,a*.35)
        oval(x,y-2,23,17,foot)
        roundFur(x,y-1,22,17)
      }
      if(has('scarf')||has('collar')){
        group(301+dx*.8,265+down*.73,1,1,angle*.47,()=>{
          if(has('scarf')){
            group(-64,8,1,1,.18+lean*.004,()=>{
              draw('M-12 -6 Q-25 29 -21 76 L16 80 Q16 36 22 4Z',crimson,'#9f3731',1.5)
              line('M-20 54 L14 58 M-21 62 L14 66','#fff1dc',4)
              for(let j=-18;j<17;j+=6)line('M'+j+' 79 l-1 6','#973f34',2)
            })
            draw('M-81 -23 Q-99 -16 -88 14 C-70 42 77 35 86 11 Q96 -15 75 -23Z',crimson,'#984332',1.4)
            solid('M-88 -4 Q-26 25 88 -6 Q82 15 -6 17 Q-87 16 -88 -4Z','#ac382e')
          }else{
            line('M-76 -7 Q-10 22 77 -7',crimson,17)
            group(0,20,.44,.44,sin(t*4)*.09,bell)
          }
        })
      }
      group(hx,hy,1+.04*pat,1-.05*pat,angle,()=>{
        for(const i of [-1,1]){
          group(0,0,i,1,sin(t*3)*.006,()=>{
            draw('M28 -60 Q63 -113 75 -84 Q84 -64 80 -24Z',point?mark:fur,edge,1.1)
            solid('M40 -56 Q66 -92 69 -69 L72 -32Z','#efa99d')
          })
        }
        const face='M-88 7 C-89 -48 -48 -73 2 -73 C53 -73 88 -38 88 8 Q88 73 2 73 Q-88 72 -88 7Z'
        draw(face,fur,edge,1.2)
        clipped(face,()=>{
          if(stripe)for(let i=-1;i<=1;i++)oval(i*16,-24+Math.abs(i)*4,4.2,i?9:11,mark,null,0,i*.19)
          if(pattern==='tux')solid('M-98 46 Q-7 35 -5 -34 Q0 -46 7 -30 Q20 38 96 44 L96 88 H-99Z',white)
          if(point)oval(0,13,67,56,mark)
          if(patch){
            solid('M-104 28 Q5 49 -9 -78 L-105 -93Z',pattern==='calico'?'#e9a04b':mark)
            solid('M1 -79 Q26 12 91 18 L93 -87Z',pattern==='calico'?mark:'#312935')
          }
        })
        clipped(face,()=>hairs('head',-90,-79,180,155))
        for(const i of [-1,1]){
          group(i*35+gaze.x*5,4+gaze.y*5,1,1,-i*.4,()=>{
            if(m.closed>.82)line(pat>.48?'M-20 5 Q0 -8 20 5':'M-20 0 Q0 10 20 0',s.eyes,4)
            else group(0,0,1,Math.max(.02,1-m.closed),0,()=>{
              oval(0,0,24.5,19,s.eyes)
              oval(gaze.x*8,gaze.y*5+2,7.7+gaze.near*7,13.6+gaze.near*1.7,'#191619',null,0,i*.4)
              oval(gaze.x*8-2,gaze.y*5-4,1.8,2.6,'#fffbea')
            })
          })
          group(0,0,i,1,0,()=>{
            for(let j=0;j<3;j++)group(44,32+j*6,1,1,j*.26,()=>line('M0 0 Q19 0 38 6',deep||stripe?'#ffefce':'#8d7762',1.3))
          })
        }
        const muzzle=deep?cream:tint(fur,-.47)
        draw('M-5 25 Q0 23 5 25 Q3 30 0 30 Q-4 29 -5 25Z',muzzle,null)
        line('M-8 33 Q-3 36 0 31 Q4 36 8 33',muzzle,1.4)
        if(has('antlers'))for(const i of [-1,1])group(i*53,-70,.78*i,.78,.17*i,antler)
        if(has('hat')||has('mini')){
          const mini=has('mini')
          group(mini?55:-3,-54,mini?.58:1,mini?.58:1,mini?.54:.073,()=>{
            draw('M-65 -7 Q-45 -75 -22 -89 L5 -87 Q-13 -112 9 -112 L65 -115 L41 -72 L56 -9Z',crimson,'#98382c',1.2)
            solid('M-24 -89 L6 -87 L14 -72Z','#b1382a')
            oval(66,-112+2.7*sin(t*2.8),21,21,cream,'#d6cec0',1.3)
            draw('M-71 -23 Q-19 -13 62 -19 C87 -20 93 15 68 18 Q4 25 -68 11 C-91 6 -89 -22 -71 -23Z',cream,'#d6cec0',1.2)
          })
        }
      })
      washFace(s,m,foot,true)
      if(has('stars'))for(let i=0;i<6;i++)star(310+cos(i*2.22)*193,217+sin(i*2.22)*159,6+5*sin(i*5+t*3),gold)
      if(sleep>.15)for(let i=0;i<3;i++){
        const f=(t*.37+i/3)%1
        c.globalAlpha=sleep*sin(f*Math.PI)
        group(hx+102+50*f,hy-38-f*159,1+f,1+f,.12* sin(t+i),()=>{
          line('M-7 -7 H6 L-7 7 H7',milk,6);line('M-7 -7 H6 L-7 7 H7','#73635b',3)
        })
        c.globalAlpha=1
      }
      if(m.tip&&!s.privacy){
        const f=clamp((t-m.tip.time)/.68)
        c.globalAlpha=clamp(1-f)*.9
        group(m.tip.side?464:144,396-f*61,1,1,0,()=>{
          c.font='700 20px Nunito,sans-serif';c.textBaseline='middle';c.textAlign='center'
          const w=Math.max(43,c.measureText(m.tip.text).width+12)
          box(-w/2,-16,w,32,8,cream,'#5e574c',2);c.fillStyle='#413b32';c.fillText(m.tip.text,0,0)
        })
        c.globalAlpha=1
      }
      if(has('snow'))flurries(t,true)
    }
    function scene(s,m,desktop=false){
      textured=s.texture
      if(s.style==='classic')return classic(s,m,desktop)
      const skin={...s,pattern:coats[s.coat].pattern},t=m.t, has=id=>s.extras.includes(id)
      if(s.style==='plush')return CatFriend.plush.render(c,skin,m,desktop,flurries,star)
      const breath=m.breath
      const change=clamp((t-m.change)/.45),jump=sin(Math.PI*change)
      const reach=m.lean
      const hx=302+reach+m.lookX*9+m.pat*m.gaze.x*12+m.sway
      const hy=222+m.lookY*5+m.nod-m.hop+breath+m.sleep*52-m.dream*10+m.pat*13-jump*8
      const angle=reach*.0019+m.turn+m.sleep*-.12+m.pat*.15+sin(m.phase*1.24)*.012
      m.head={x:hx,y:hy}
      if(desktop&&has('snow'))flurries(t,false)
      oval(303,482,278,46,'#84432a16')
      oval(325,512,220,21,'#77341627')
      oval(302,428,151,15,'#59321e25')
      tail(skin,m)
      group(302,432,1+.045*m.sleep,1-.12*m.sleep+.005*breath+.05*jump,0,()=>{
        c.transform(1,0,-reach*.0048,1,0,0)
        c.translate(-302,-432)
        draw(bodyPath,s.fur,ink,5.3)
        clipped(bodyPath,()=>{
          oval(302,385,76,90,s.bib)
          if(skin.pattern==='calico'||skin.pattern==='tortie'){
            oval(211,387,54,46,skin.pattern==='calico'?'#ef9936':s.mark)
            oval(419,351,37,49,s.mark)
          }
          if(skin.pattern==='tabby')for (const i of [-1,1])group(306,0,i,1,0,()=>{
            solid('M115 344 Q51 349 123 364 M133 369 Q60 372 128 390Z',s.mark)
          })
          hairs('chest',176,259,257,185)
          oval(302,306,125,37,'#3b15182b')
        })
        m.feet.forEach((foot,i)=>paw(i?398+foot.kick*29:209-foot.kick*29,415-35*foot.kick,1.04,s.bib,foot.roll))
      })
      mouse(s,m);keyboard(s,m)
      arm(skin,m,1);arm(skin,m,0)
      if(has('scarf'))group(302+reach*.65,307+breath+m.sleep*27-m.dream*5,.99,.95,angle*.4,scarf)
      if(has('collar'))group(302+reach*.65,319+breath+m.sleep*27-m.dream*5,1,1,angle*.4,()=>{
        draw('M-95 -18 Q0 15 95 -18 L98 4 Q0 50 -98 4Z',red,ink,5)
        group(0,42,.63,.63,sin(t*3)*.08,bell)
      })
      group(hx,hy,1+.035*m.pat,1-.06*m.pat+.035*jump,angle,()=>{
        if(has('antlers'))for(const i of [-1,1])group(i*72,-98,i*.91,.91,i*.28,antler)
        face(skin,m)
        if(has('hat'))group(16,-92,1.04,1,.115+sin(t*2)*.012,()=>santa(t))
        if(has('mini'))group(79,-102,.62,.62,.52,()=>santa(t))
      })
      washFace(s,m,['point','tortie'].includes(skin.pattern)?s.mark:s.bib,false)
      if(has('stars'))for(let i=0;i<7;i++){
        const size=(sin(t*2.6+i*8)+1)*6.7+3
        star(304+cos(i*2.24)*208,233+sin(i*2.24)*158,size,gold,ink,3)
      }
      if(m.pat>.03){
        c.globalAlpha=m.pat
        for(let i=0;i<3;i++){
          const u=(t*.84+i/3)%1
          heart(hx-147-36*sin(u*3+i),hy-37-98*u,(1-u)*13+6)
        }
        c.globalAlpha=1
      }
      if(m.sleep>.2){
        for(let i=0;i<3;i++){
          const u=(t*.4+i/3)%1
          c.globalAlpha=m.sleep*sin(u*Math.PI)
          group(hx+130+62*u,hy-60-145*u,1+u,1+u,sin(t+i)*.15,()=>{
            line('M-7 -7 H6 L-7 7 H7',milk,8);line('M-7 -7 H6 L-7 7 H7',ink,4)
          })
        }
        c.globalAlpha=1
      }
      if(m.tip&&!s.privacy) {
        const u=clamp((t-m.tip.time)/.68)
        c.globalAlpha=clamp((1-u)*2.2)
        group(m.tip.side?471:135,362-55*u,1,1,(m.tip.side?1:-1)*.08,()=>{
          c.font='900 25px Nunito, sans-serif'
          c.textAlign='center'; c.textBaseline='middle'
          const w=Math.max(44,c.measureText(m.tip.text).width+18)
          box(-w/2,-18,w,42,11,ink);box(-w/2,-22,w,40,11,milk,ink,3.5)
          c.fillStyle=ink;c.fillText(m.tip.text,0,-1)
        })
        c.globalAlpha=1
      }
      if(has('snow'))flurries(t,true)
    }
    return {scene,face,accessory,star,box,group,oval}
  }
  function thumbnail(canvas,kind,id,s){
    const c=canvas.getContext('2d')
    c.save(); c.clearRect(0,0,canvas.width,canvas.height)
    const scale=canvas.width/100
    c.scale(scale,scale)
    const p=painter(c)
    if(kind==='icon') {
      const g=c.createLinearGradient(0,0,0,100)
      g.addColorStop(0,'#fffdf8');g.addColorStop(1,'#ffe2cb')
      p.box(2,2,96,96,23,g)
      p.oval(50,84,31,4,'#9c5f302f')
    }
    if(kind==='preset') p.group(50,54,.258,.258,0,()=>CatFriend.plush.mini(c,{...coats[id],...s}))
    else if(kind==='item') p.group(50,50,1.12,1.12,0,()=>CatFriend.plush.sample(c,id))
    else {
      const f=kind==='icon'?.305:.336
      p.group(50,55,f,f,0,()=>CatFriend.plush.portrait(c,{...coats[id],...s,texture:kind==='icon'},null,kind!=='icon'))
    }
    c.restore()
  }
  Object.assign(CatFriend,{painter,thumbnail})
})()
