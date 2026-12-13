// Small, locally lit plush surfaces. Build a relief from each part's alpha mask,
// then shade and comb its fibres once. The cached parts move with the skeleton.
;(() => {
  const {clamp,coats,keys,keyCenter}=CatFriend
  const {PI,sin,cos,min,max,sqrt,abs}=Math
  const cache=new Map()
  let used=0
  const budget=14*1024*1024
  function sprite(name,w,h,paint,scale=2) {
    const id=name+'@'+scale
    let img=cache.get(id)
    if(img){cache.delete(id);cache.set(id,img);return img}
    img=typeof document==='object'?document.createElement('canvas'):new OffscreenCanvas(w*scale,h*scale)
    img.width=w*scale;img.height=h*scale
    const ctx=img.getContext('2d',{willReadFrequently:true})
    ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round'
    paint(ctx,scale)
    const cost=4*img.width*img.height
    while(used+cost>budget && cache.size){
      const [key,old]=cache.entries().next().value
      cache.delete(key);used-=old.width*old.height*4
    }
    cache.set(id,img);used+=cost
    return img
  }
  function stops(g,list){
    for(const [where,col] of list)g.addColorStop(where,col)
    return g
  }
  const grad=(c,top,bottom,list)=>stops(c.createLinearGradient(0,top,0,bottom),list)
  function radial(c,x,y,r,list){return stops(c.createRadialGradient(x,y,0,x,y,r),list)}
  function fill(c,d,col){c.fillStyle=col;c.fill(typeof d==='string'?new Path2D(d):d)}
  function stroke(c,d,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(typeof d==='string'?new Path2D(d):d)}
  function oval(c,x,y,w,h,col,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fillStyle=col;c.fill()
  }
  function box(c,x,y,w,h,r,col){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
  }
  function local(c,x,y,angle,sx,sy,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()
  }
  function spot(c,x,y,w,h,col,a=0){
    local(c,x,y,a,w,h,()=>oval(c,0,0,1,1,radial(c,0,0,1,[[0,col],[1,'rgba(0,0,0,0)']])))
  }
  function mix(a,b,q) {
    const n=parseInt(a.slice(1),16),m=parseInt(b.slice(1),16)
    const at=i=>Math.round((n>>i&255)*(1-q)+(m>>i&255)*q)
    return '#'+[16,8,0].map(i=>at(i).toString(16).padStart(2,'0')).join('')
  }
  function pile(ctx,kind,thickness,furry,scale) {
    const {width:w,height:h}=ctx.canvas
    const image=ctx.getImageData(0,0,w,h),pixels=image.data,N=w*h
    const d=new Float32Array(N)
    // Two chamfer passes measure the roundover even at the little ear tips.
    for(let i=0;i<N;i++){
      if(pixels[4*i+3]>99)d[i]=min(d[i-1]+1,d[i-w]+1,d[i-w-1]+1.414,d[i-w+1]+1.414)
    }
    for(let i=N-1;i>=0;i--)if(d[i])d[i]=min(d[i],d[i+1]+1,d[i+w]+1,d[i+w+1]+1.414,d[i+w-1]+1.414)
    let seed=11377
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const radius=thickness*scale, sample=max(2,Math.round(radius*.115))
    const face=kind==='face',knit=kind==='knit',limb=kind==='limb'
    for(let y=0;y<h;y++){
      const v=(y/h-.5)*2
      for(let x=0;x<w;x++){
        const i=x+y*w,j=i*4
        if(!d[i])continue
        const u=(x/w-.5)*2
        const q=min(1,d[i]/radius)
        const k=min(sample,x,w-x-1,y,h-y-1)
        const dx=(d[i-k]-d[i+k])/(k*2),dy=(d[i-k*w]-d[i+k*w])/(k*2)
        const bevel=(1-q)**2
        let nx=dx*bevel+u*(1-bevel)*.91
        let ny=dy*bevel+(v-(face?.13:0))*(1-bevel)*.94
        if(kind==='tail'){nx=u*1.08;ny=-.12}
        const mag=max(1,sqrt(nx*nx+ny*ny)*1.01)
        nx/=mag;ny/=mag
        const nz=sqrt(max(0,1-nx*nx-ny*ny))
        const diffuse=clamp(.63*nz-.44*nx-.64*ny)
        const bounce=clamp(.85*nx-.53*ny)
        const edge=(1-q)**3
        const glow=(.27*bounce**2+.39*max(0,-ny)**2+.082)*edge+.05*diffuse**5
        const noise=furry?(random()+random()-1)*.058:0
        let gain=.79+.234*diffuse+.072*bounce-.041*v+noise
        if(face)gain+=.033+.073*nz**3+.139*clamp(v)-.04*u*u
        if(kind==='torso')gain+=.08-.20*clamp(-v*1.4)
        if(knit&&furry)gain+=.027*sin((x/scale+.34*sin(y*1.9/scale))*2.5)
        const dark=1-diffuse
        for(let p=0;p<3;p++){
          const value=pixels[j+p]
          const light=value*(gain-dark*[0,.081,.069][p])
          pixels[j+p]=light+glow*(255-light)+dark*[6,4,10][p]
        }
      }
    }
    ctx.putImageData(image,0,0)
    if(!furry||scale<1)return
    // Stroke colours come from the actual lit surface, including pigment boundaries.
    // A fixed seed keeps fibres still between animation frames.
    const count=w*h/(scale*scale)*(knit?.36:.66)
    ctx.save();ctx.setTransform(1,0,0,1,0,0)
    for(let n=0;n<count;n++){
      const x=Math.floor(random()*w),y=Math.floor(random()*h),i=y*w+x,j=i*4
      if(!d[i])continue
      const u=2*x/w-1,v=2*y/h-1
      let a=(limb?.18:.54)*u
      if(face)a=Math.tanh(u*3)*(1.28-.77*Math.tanh((v-.12)*3))+.13*sin(v*6)
      if(knit)a=.11*sin(x*.81)
      if(kind==='tail')a=.14*u
      const fringe=d[i]<scale*3.5
      if(fringe)a=Math.atan2(d[i-1]-d[i+1],d[i-w]-d[i+w])
      a+=(random()-.5)*(fringe?1.75:.77)+.15*sin(x/scale*.17+y/scale*.22)
      const length=scale*(fringe?.7+random()*2.1:knit?1+random()*2:1.5+random()*(limb?3.4:4.5))
      const dx=sin(a)*length,dy=cos(a)*length
      const g=.855+random()*.267, shine=random()>.82?23:0
      const channel=k=>min(255,(pixels[j+k]*g+shine)|0)
      ctx.strokeStyle='rgba('+channel(0)+','+channel(1)+','+channel(2)+','+(fringe?.49:.42)+')'
      ctx.lineWidth=(.29+random()*.54)*scale
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.quadraticCurveTo(x+dx*.51+dy*.086,y+dy*.51-dx*.086,x+dx,y+dy)
      ctx.stroke()
    }
    ctx.restore()
  }
  function form(c,path,color,detail){
    const p=new Path2D(path)
    fill(c,p,color)
    if(detail){c.save();c.clip(p);detail();c.restore()}
  }
  // Separate ears sit behind a single cheek volume. Their pivots stay inside
  // the skull even when they fold back for a stretch or turn towards a sound.
  const headShape='M-131 -4 C-128 -68 -83 -106 -3 -107 C76 -109 127 -70 131 -4 C138 9 142 20 141 35 C141 82 87 107 0 107 C-83 107 -141 84 -141 35 C-142 20 -137 9 -131 -4Z'
  function ear(c,s,side,m,small) {
    const dark=s.pattern==='point'||s.pattern==='calico'&&side>0
    const color=dark?s.mark:s.pattern==='calico'?'#f59541':s.pattern==='tortie'&&side<0?s.mark:s.fur
    const tex=s.texture&&!small
    const img=sprite('ear'+color+tex+side,118,141,(ctx,scale)=>{
      ctx.translate(60,106);ctx.scale(side,1)
      form(ctx,'M-49 -36 C-25 -65 10 -96 27 -95 C47 -94 53 -24 39 9 C21 38 -36 20 -49 -36Z',color,()=>{
        fill(ctx,'M-25 -32 C-13 -49 15 -75 22 -73 C32 -72 37 -24 28 -6Z',
          grad(ctx,-77,-15,[[0,'#c85c58'],[.44,'#ff9388'],[1,'#ffc1ac']]))
        fill(ctx,'M-1 -24 Q6 -39 17 -47 L16 -39 L27 -46 L24 -31 L35 -34 L23 -7Z',mix('#ffe4ce',color,.25))
      })
      pile(ctx,'ear',26,tex,scale)
    },small?1:2)
    const twitch=m?.ears?.[side>0?1:0]||0
    const tilt=twitch*.29+(m?.sleep||0)*.16+(m?.stretch||0)*.10
    local(c,side*85,-43,side*tilt,1,1-.06*twitch,()=>c.drawImage(img,-60,-106,118,141))
  }
  function headSurface(c,s){
    const {fur,mark,bib,pattern}=s
    const tabby=mix(fur,mark,.77)
    form(c,headShape,fur,()=>{
      if(pattern==='tabby'){
        for(let j=-1;j<=1;j++){
          local(c,j*39,-111+abs(j)*4,j*.23,1,j?.74:1,()=>fill(c,'M-15 -8 C-12 24 -11 55 0 55 C10 55 13 22 15 -8Z',tabby))
        }
        for(const i of [-1,1])local(c,0,0,0,i,1,()=>{
          fill(c,'M144 -15 C128 -8 103 -7 104 1 C105 8 128 8 144 6 M145 13 Q103 21 110 28 Q117 34 146 32Z',tabby)
        })
      }
      if(pattern==='point'){
        oval(c,0,10,116,97,radial(c,0,14,111,[[0,mark],[.48,mark],[.67,mix(mark,fur,.17)],[1,fur]]))
      }
      if(pattern==='tortie'||pattern==='calico'){
        fill(c,'M-149 42 Q-19 78 -11 -68 L-4 -129 H-158Z',pattern==='calico'?'#f59541':mark)
        fill(c,'M25 -135 Q17 29 143 29 L146 -147Z',pattern==='calico'?mark:'#322738')
        if(pattern==='tortie'){oval(c,104,47,37,35,mark);oval(c,-86,-47,18,14,fur)}
      }
      if(pattern==='tux')fill(c,'M-152 62 C-72 64 -31 38 -17 -10 C-8 -39 8 -39 17 -10 C31 38 72 64 152 62 V124 H-152Z',bib)
      else if(!['plain','point'].includes(pattern)){
        const chin=mix(bib,fur,pattern==='tabby'?.06:.025)
        fill(c,'M-133 72 C-104 61 -78 68 -57 49 C-33 26 -25 5 0 5 C25 5 33 26 57 49 C78 68 104 61 133 72 V125 H-133Z',chin)
      }
      // Soft patches of colour under the eyes, combed into the base pile.
      for(const i of [-1,1]){
        const blush=['point','tortie'].includes(pattern)?'#ff9f91':pattern==='plain'?'#ff8e8a':'#ff705c'
        local(c,85*i,46,.08*i,28,15,()=>oval(c,0,0,1,1,radial(c,0,0,1,[[0,blush+'99'],[.6,blush+'5a'],[1,blush+'00']])))
      }
    })
  }
  function eye(c,s,m,side,small){
    const gx=m?.gaze?.x||0,gy=m?.gaze?.y||0,near=m?.gaze?.near||0
    const closing=clamp(1.075*max(m?.closed||0,side>0?m?.wink||0:0))
    const joy=max(m?.pat||0,m?.giggle||0,side>0?m?.wink||0:0,m?.content||0)
    const perk=m?.startle||0
    const w=(small?25:22.7)+near*1.7+perk*1.7,h=(small?28:26)+near+perk*2
    const dark=s.pattern==='point'||parseInt(s.fur.slice(3,5),16)<80
    local(c,side*56+gx*2,10+gy*2,-.06*side,1-.04*gx*side,1,()=>{
      // A closing lid crops the eye, keeping the pupil and the catchlights round.
      const rim=dark?'#ffead3':'#412029'
      const height=h*(1-closing),bend=closing*(12-joy*28)
      const mid=closing*(2+joy*3)
      const left=mid-height,right=mid+height
      const up=new Path2D()
      up.moveTo(-w,mid)
      up.bezierCurveTo(-w,left*.56+bend*.24,-w*.55,left+bend*.5,0,left+bend*.5)
      up.bezierCurveTo(w*.55,left+bend*.5,w,left*.56+bend*.24,w,mid)
      const aperture=new Path2D(up)
      aperture.bezierCurveTo(w,right*.56+bend*.24,w*.55,right+bend*.5,0,right+bend*.5)
      aperture.bezierCurveTo(-w*.55,right+bend*.5,-w,right*.56+bend*.24,-w,mid)
      if(closing<.99){
        c.save()
        c.globalAlpha*=1-closing
        spot(c,-1,-2,w+11,h+10,'#722917ad')
        if(dark)spot(c,0,3,w+8,h+10,'#fff1cdd0')
        c.restore()
        c.save();c.clip(aperture)
        const honey=mix(s.eyes,'#fcaa52',.39)
        oval(c,0,0,w+1,h+2,grad(c,-h,h,[[0,'#100a16'],[.62,'#2a1620'],[.88,mix(honey,'#271325',.22)],[1,'#52262d']]))
        const x=gx*4,y=gy*3.5
        oval(c,x,y-2,w*.89,h*.91,radial(c,x,y-6,h*1.12,[[0,'#090714'],[.74,'#140c1b'],[1,'#47202a']]))
        oval(c,x*.55,y*.55-12,w*.79,h*.46,grad(c,-24,0,[[0,'#bedbff88'],[.55,'#cceaff20'],[1,'#aca8ff00']]),-.18)
        oval(c,x*.7-7,y*.75-11,w*.245,h*.22,'#fffcf7',.35)
        oval(c,x*.7+3,y*.75-14,1.9,1.9,'#fffef9df')
        oval(c,x*.6+9,y*.6+10,2.8,2.6,'#ffeac7b0')
        stroke(c,'M-7 20 Q0 23 6 20','#ffcf902f',2.6)
        c.restore()
      }
      stroke(c,up,closing>.88&&dark?rim:'#301625',2.1+closing*3.7)
    })
  }
  function muzzle(c,s,m,small){
    const dark=s.pattern==='point'&&parseInt(s.mark.slice(3,5),16)<120||s.pattern==='plain'&&parseInt(s.fur.slice(3,5),16)<88
    const ink=dark?'#ffe9d1':'#472028'
    const joy=max(m?.pat||0,m?.giggle||0,m?.wave||0,m?.content||0)
    const yawn=m?.yawn||0, tongue=m?.lick||0,doze=m?.sleep||0
    const open=max(joy*(1-doze),yawn,tongue)
    local(c,(m?.gaze?.x||0)*3,29+(m?.gaze?.y||0)*2,0,1,1,()=>{
      for(const i of [-1,1]){
        oval(c,i*15,5,22,16,radial(c,i*15,5,21,[[0,'#fff7d690'],[1,'#fff7d600']]))
        if(!small)for(const [x,y] of [[26,3],[33,8],[26,12]])oval(c,i*x,y,1.4,1.25,dark?'#fff8ed60':'#a56a586b')
      }
      if(open>.01){
        const w=open*12+2,h=open*(14+15*yawn)+1
        local(c,0,11,0,w/14,h/18,()=>{
          form(c,'M-14 0 Q0 -7 14 0 C14 24 -14 24 -14 0Z','#512133',()=>{
            oval(c,1,16,11,8,grad(c,8,20,[[0,'#ffaca0'],[1,'#f3556a']]))
          })
        })
      }
      const smile=joy*2+doze*1.4
      for(const i of [-1,1])local(c,0,0,0,i,1,()=>{
        const p=new Path2D()
        p.moveTo(0,3);p.lineTo(0,7)
        p.bezierCurveTo(3,14+smile,13,16,18,9-smile)
        stroke(c,p,ink,small?5.2:3.65)
      })
      if(tongue>.01)local(c,-8,11,-.47,1,tongue,()=>oval(c,0,6,7,11,'#fa8692'))
      // Sewn triangular nose with a soft specular highlight.
      fill(c,'M-9 -1 C-11 -8 10 -8 9 -1 Q7 5 0 6 Q-6 6 -9 -1Z',
        grad(c,-6,6,[[0,dark?'#ffbeb0':'#9a4845'],[1,dark?'#ed7783':'#522027']]))
      oval(c,-3,-3,3,1.25,'#ffe7d29e',-.14)
    })
  }
  function portrait(c,s,m,small=false){
    const key=['face',s.pattern,s.fur,s.mark,s.bib,s.texture,small].join()
    const img=sprite(key,300,236,(ctx,scale)=>{
      ctx.translate(150,118)
      headSurface(ctx,s)
      pile(ctx,'face',89,s.texture&&!small,scale)
    },small?.65:2)
    for(const i of [-1,1])ear(c,s,i,m,small)
    c.drawImage(img,-150,-118,300,236)
    const joy=max(m?.giggle||0,m?.pat||0,m?.content||0)
    for(const i of [-1,1]){
      if(joy>.01){
        c.save();c.globalAlpha*=.55*joy
        spot(c,85*i,44,29,15,'#ff6572e6');c.restore()
      }
      if(!small){
        const tilt=((m?.lookY||0)*.05+joy*.09+(m?.breath||0)*.011)
        local(c,i*99,48,-i*tilt,i,1,()=>{
          const dark=['point','tortie'].includes(s.pattern)||parseInt(s.fur.slice(3,5),16)<94
          const tint=dark?'#fff1dbd9':'#784136af'
          fill(c,'M0 -1 Q25 -12 57 -10 Q28 -8 1 2 Q-3 2 0 -1 M0 9 Q28 7 49 19 Q29 12 0 12 Q-3 11 0 9',tint)
        })
      }
    }
    local(c,(m?.lookX||0)*7,(m?.lookY||0)*6,0,1,1,()=>{
      for(const i of [-1,1])eye(c,s,m,i,small)
      muzzle(c,s,m,small)
    })
  }
  function torso(c,s) {
    const key=['chest',s.pattern,s.fur,s.bib,s.mark,s.texture].join()
    const img=sprite(key,260,218,(ctx,scale)=>{
      ctx.translate(130,107)
      form(ctx,'M-116 6 C-100 -78 -81 -98 -4 -98 C79 -98 99 -75 116 6 C132 84 81 98 1 98 C-81 98 -132 83 -116 6Z',s.fur,()=>{
        if(s.pattern==='tortie'||s.pattern==='calico'){
          oval(ctx,-107,43,54,68,s.pattern==='calico'?'#f59541':s.mark)
          oval(ctx,115,11,53,56,s.mark)
        }
        oval(ctx,0,57,69,89,mix(s.bib,s.fur,s.pattern==='tabby'?.18:0))
      })
      pile(ctx,'torso',96,s.texture,scale)
    })
    c.drawImage(img,-130,-205,260,218)
  }
  function pad(c,color,texture,x,y,w,h,angle=0){
    const img=sprite('pad'+color+texture,76,66,(ctx,scale)=>{
      oval(ctx,38,33,31,26,color)
      pile(ctx,'paw',25,texture,scale)
    })
    local(c,x,y,angle,w/31,h/26,()=>c.drawImage(img,-38,-33,76,66))
  }
  // A tapered, continuous sleeve along the shoulder / elbow / wrist arc.
  // Transport the coat normal with the curve, preserving the rounded shoulder
  // and the fibre size through short and long reaches.
  function sleeve(c,fur,texture,start,bend,end){
    const skin=sprite('sleeve'+fur+texture,84,184,(ctx,scale)=>{
      box(ctx,7,7,70,173,35,fur)
      pile(ctx,'limb',33,texture,scale)
    })
    const ax=bend.x-start.x,ay=bend.y-start.y
    const bx=end.x-bend.x-ax,by=end.y-bend.y-ay
    const count=Math.ceil((Math.hypot(ax,ay)+Math.hypot(ax+bx,ay+by))*.16)+5
    const angle=Math.atan2(-ax,ay)
    local(c,start.x,start.y,angle,1,1,()=>c.drawImage(skin,0,0,168,88,-42,-42,84,44))
    for(let j=0;j<count;j++){
      const u=(j+.5)/count
      const x=start.x+2*u*ax+u*u*bx,y=start.y+2*u*ay+u*u*by
      const dx=ax+u*bx,dy=ay+u*by
      const length=Math.hypot(dx,dy)*2/count
      const width=1-.28*u
      local(c,x,y,Math.atan2(-dx,dy),width,1,()=>{
        c.drawImage(skin,0,84+213*j/count,168,213/count+2,-42,-length*.5-1.65,84,length+3.3)
      })
    }
  }
  function mitt(c,fur,texture,x,y,angle,width,height,show,flex=0){
    const hand=sprite('mitt'+fur+texture,88,80,(ctx,scale)=>{
      // One continuous coat over the three toes.
      fill(ctx,'M9 40 C7 23 15 11 27 12 C34 4 53 4 61 12 C74 11 81 25 79 40 Q79 72 44 72 Q9 72 9 40Z',fur)
      pile(ctx,'paw',34,texture,scale)
    })
    local(c,x,y,angle,width/35,height/32,()=>{
      c.drawImage(hand,-44,-40,88,80)
      for(const side of [-1,1]){
        c.save();c.globalAlpha*=1-show
        local(c,side*10,24,side*.21,1,1,()=>spot(c,0,0,2.8,8,'#85463869'))
        c.restore()
      }
      if(show<=.01)return
      // The sole rolls towards the viewer, so its pad emerges from below.
      local(c,0,15*(1-show),0,.8+.2*show,.58+.42*show,()=>{
        c.globalAlpha*=clamp(show*1.4)
        spot(c,0,8,21,15,'#99374439')
        fill(c,'M-15 10 C-16 5 -8 -5 0 -5 C7 -5 15 4 15 10 Q16 18 6 15 Q0 13 -5 15 Q-15 18 -15 10Z',
          radial(c,-4,3,17,[[0,'#ffb8a7'],[.8,'#fa8e89'],[1,'#d96e6e']]))
        for(const digit of [-1,0,1]){
          const x=digit*(15+flex*1.8),y=-15+abs(digit)*5-flex
          oval(c,x,y,5.9,7.1,radial(c,x-2,y-2,10,[[0,'#ffccbb'],[.6,'#ff948c'],[1,'#d57379']]),digit*.37)
        }
      })
    })
  }
  function hindLeg(c,s,m,i){
    const side=i?1:-1,foot=m.feet[i],k=foot.kick
    const x=302+side*105+m.hip,y=383-m.hop*.41+6*m.doze-6*k
    const toes=s.pattern==='point'?s.mark:s.bib
    const fur=s.pattern==='calico'&&i?s.mark:s.fur
    spot(c,foot.x,422,48+7*k,12+5*k,'#6e422230')
    pad(c,fur,s.texture,x,y,45,47,-.55*side)
    spot(c,foot.x-2*side,foot.y,40,31,'#4d1d225c')
    mitt(c,toes,s.texture,foot.x,foot.y,foot.roll,33+3*k,27+9*k,clamp(.46+k-.40*m.doze),k)
  }
  function arm(c,s,m,i,reach,front=false){
    const side=i?1:-1,p=m.paws[i]
    const wave=i?m.wave:0,wash=i?0:m.wash
    const up=wave+wash
    const shoulder={
      x:302+side*78+reach*.64+m.hip*.56+side*(11*wave+18*wash),
      y:335+m.doze*34-m.hop*.72+m.breath*.5+17*m.bow+m.pressure*4
        +8*m.chase-11*up+side*m.turn*28
    }
    // A rounded elbow stays just outside the body. The wrist swings around
    // it, and never spins 180 degrees as it passes the shoulder.
    const dx=p.x-shoulder.x,dy=p.y-shoulder.y
    const length=max(1,Math.hypot(dx,dy))
    const curve=clamp((166-length)/88)
    const out=(1-up)*(6+curve*24+p.lift*.29)
    const elbow={
      x:shoulder.x+dx*.53+side*(out+wave*(37-12*m.waveTurn)+wash*29),
      y:shoulder.y+dy*.49+curve*8+wave*(38+13*m.waveTurn)+wash*37-p.lift*.56
    }
    // Limit the bend as the wrist tucks in. The inner radius cannot
    // cross the centreline or the fabric would fold through itself.
    const mx=shoulder.x+dx*.5,my=shoulder.y+dy*.5
    const nx=-dy/length,ny=dx/length,limit=length*length/183
    const bend=clamp((elbow.x-mx)*nx+(elbow.y-my)*ny,-limit,limit)
    elbow.x=mx+nx*bend
    elbow.y=my+ny*bend
    const fur=s.pattern==='point'||(s.pattern==='calico'&&i)?s.mark:s.fur
    const tip=['point','tortie'].includes(s.pattern)?s.mark:s.bib
    const altitude=clamp((p.lift+415-p.y)*.019)
    if(!front){
      c.save()
      c.globalAlpha*=(1-altitude*.9)*(1-clamp(up))
      spot(c,p.x,Math.max(p.y+18+p.lift,430),43+altitude*9,13+altitude*5,'#562e257d')
      c.restore()
      spot(c,(mx+elbow.x)*.5,(my+elbow.y)*.5+4,40,42,'#6a30193b')
    }
    const angle=clamp((elbow.x-p.x)/108,-.42,.42)*(1-up)+p.twist
    if(front){
      c.save()
      // Change depth as the paw passes the bib, before it reaches the face.
      // The entire rounded forearm is visible during a face wash.
      c.globalAlpha*=clamp((max(up,m.giggle)-.09)*2.8)
      spot(c,p.x+3,p.y+6,44,37,'#79382d59')
    }
    if(!front||wash>.01)sleeve(c,fur,s.texture,shoulder,elbow,p)
    spot(c,p.x,p.y-3,37,31,'#63261848')
    const depth=6*wave+3*wash+4*p.extend
    const width=32+3*p.squash+depth
    const height=28-5*p.squash+depth+3*p.pads-3*Math.sin(PI*p.pads)
    mitt(c,tip,s.texture,p.x,p.y,angle,width,height,p.pads,abs(m.waveTurn))
    if(front)c.restore()
  }
  function tail(c,s,m) {
    const t=m.tailClock,sleep=m.doze,swing=m.tailEnergy
    const dark=['point','calico','tortie'].includes(s.pattern)
    const color=dark?s.mark:s.fur
    const key=['tail',color,s.mark,s.bib,s.pattern,s.texture].join()
    const shaft=sprite(key,68,266,(ctx,scale)=>{
      form(ctx,'M7 15 H61 V226 C61 265 7 265 7 226Z',color,()=>{
        if(s.pattern==='tabby')for(let j=0;j<3;j++){
          local(ctx,34,78+j*43,.07,1,1,()=>{
            fill(ctx,'M-29 -11 Q0 -2 29 -11 V8 Q0 16 -29 8Z',mix(s.mark,color,.32))
          })
        }
        if(!dark)fill(ctx,'M4 197 Q34 211 64 197 V258 H4Z',s.bib)
      })
      pile(ctx,'tail',27,s.texture,scale)
    })
    // Integrate tangents from the pelvis to the tip. A fixed link length
    // keeps each stripe in place. The tip finishes the flick after the base.
    const n=s.quality==='eco'?24:40,step=(214-sleep*45)/n
    let x=381+m.hip,y=380-m.hop*.37,a=0
    let charmX=x,charmY=y
    for(let j=0;j<n;j++){
      const u=(j+.5)/n
      const lag=t-1.7*u
      const flick=(sin(lag)*.24+sin(lag*2.1+.5)*.11+sin(lag*.48)*.13)*swing
      const bend=CatFriend.clamp(u*1.93),tip=CatFriend.clamp((u-.62)/.38)
      const angle=.55-1.96*bend*bend*(3-2*bend)+.71*tip*tip*(3-2*tip)
      const resting=.41-.83*u+.34*sin(2*PI*u)
      const lift=m.weight*.55-m.giggle*.16+m.bow*.15
      a=(angle+(flick+lift)*u*1.39)*(1-sleep)+resting*sleep
      x+=cos(a)*step;y+=sin(a)*step
      const radius=.88+.15*sin(u*PI*.82)
      local(c,x,y,a-PI/2,radius,1,()=>{
        c.drawImage(shaft,0,32+j*420/n,136,420/n+2,-34,-step-1.72,68,step+3.44)
      })
      if(j===Math.floor(n*.84)){charmX=x;charmY=y}
    }
    local(c,x,y,a-PI/2,.96,1,()=>c.drawImage(shaft,0,449,136,83,-34,-1.5,68,41.5))
    m.tailTip={x,y}
    return [charmX,charmY]
  }
  function scarf(c,s,m) {
    const key='scarf'+s.texture
    const band=sprite(key,248,88,(ctx,scale)=>{
      fill(ctx,'M13 19 Q24 6 60 23 Q134 43 219 9 C244 7 242 55 215 65 C159 86 83 85 31 65 Q1 55 13 19Z','#ff6967')
      pile(ctx,'knit',27,s.texture,scale)
    })
    const end=sprite(key+'fringe',72,112,(ctx,scale)=>{
      for(let j=0;j<7;j++)box(ctx,12+7*j,79,5,21+(j%2)*5,2,'#e85660')
      fill(ctx,'M11 14 C11 3 55 3 58 15 Q65 51 61 87 Q35 94 9 87 Q5 44 11 14Z','#ff6b66')
      pile(ctx,'knit',23,s.texture,scale)
    })
    spot(c,0,21,122,45,'#6c122376')
    c.drawImage(band,-124,-46,248,88)
    local(c,66,-8,-.32+(m?m.turn*1.4+m.hip*.009+sin(m.phase*2.26)*.025:0),1,1,()=>{
      spot(c,-6,48,48,64,'#6b1a2999')
      c.drawImage(end,-36,-10,72,112)
    })
  }
  function cap(c,s,t){
    const hat=sprite('hat'+s.texture,246,168,(ctx,scale)=>{
      fill(ctx,'M18 126 C28 56 65 4 117 8 Q171 7 230 79 L194 106 L161 81 L182 134Z','#fd5859')
      pile(ctx,'knit',48,s.texture,scale)
    })
    const hem=sprite('hem'+s.texture,233,72,(ctx,scale)=>{
      fill(ctx,'M24 16 C65 6 172 6 208 17 Q233 22 221 52 Q216 64 199 61 Q111 52 30 62 C2 66 2 21 24 16Z','#fff9ec')
      pile(ctx,'knit',23,s.texture,scale)
    })
    spot(c,4,14,115,27,'#62321d6b')
    c.drawImage(hat,-102,-116,246,168)
    spot(c,15,-14,103,17,'#7a1b2f63')
    c.drawImage(hem,-117,-37,233,72)
    pad(c,'#fff8ee',s.texture,111,-31+sin(t*2.7)*3,28,27)
  }
  function charm(c,id){
    if(id==='bow'){
      for(const side of [-1,1])local(c,0,0,0,side,1,()=>{
        fill(c,'M0 0 L12 43 L23 33 L37 35 L10 0Z','#d73353')
        fill(c,'M1 -4 C43 -45 56 -20 44 13 Q40 32 2 6Z',radial(c,27,-13,34,[[0,'#ff8c86'],[1,'#ca224a']]))
      })
      oval(c,0,0,12,15,radial(c,-6,-8,23,[[0,'#ff9c9e'],[1,'#ce3056']]))
    }else if(id==='bell'){
      stroke(c,'M-7 -25 Q-8 -44 0 -44 Q8 -44 7 -25','#dfa34b',7)
      oval(c,0,0,35,35,radial(c,-14,-15,55,[[0,'#fff4a0'],[.3,'#ffd952'],[.7,'#ef9121'],[.9,'#d16617'],[1,'#ffc856']]))
      stroke(c,'M-33 8 Q0 16 33 8 M0 11 V34','#965221',4)
      oval(c,0,11,6,6,'#783011');oval(c,-12,-16,5,8,'#fff7de',.45)
    }else if(id==='antlers'){
      const img=sprite('antler',104,142,(ctx,scale)=>{
        stroke(ctx,'M66 122 C70 69 25 59 43 19 M52 76 Q13 66 16 42 M40 45 Q76 45 81 21','#bf7750',25)
        pile(ctx,'knit',15,true,scale)
      })
      c.drawImage(img,-66,-122,104,142)
    }
  }
  function keyboard(c,s,m) {
    const body='M148 422 H501 Q514 422 517 436 L535 498 Q540 514 524 514 H124 Q106 514 112 498 L131 436 Q134 422 148 422Z'
    const key='board'+s.key+s.base+s.accent
    const deck=sprite(key,450,124,ctx=>{
      ctx.translate(-100,-415)
      const side=mix(s.base,'#483442',.25)
      for(let y=10;y>=0;y-=2)local(ctx,0,y,0,1,1,()=>fill(ctx,body,grad(ctx,417,520,[[0,s.base],[1,side]])))
      fill(ctx,body,grad(ctx,421,513,[[0,mix(s.base,'#ffffff',.48)],[.26,s.base],[.92,mix(s.base,'#96795b',.18)],[1,s.base]]))
      for(const k of keys)keycap(ctx,k,s,false)
    })
    c.drawImage(deck,100,415,450,124)
    for(const [k,depth] of m.keyDepth)if(depth>.01)keycap(c,k,s,depth)
    if(s.extras.includes('lights'))bulbs(c,m.t)
  }
  function keycap(c,k,s,down){
    const {x,y,w}=keyCenter(k),width=w-3.2,py=y+1+3*down
    const base=k.accent?s.accent:s.key
    const col=down?mix(base,'#ff7051',down):base
    if(!down){
      box(c,x-width*.5-1,py-5,width+2,16.7,4.3,'#66453533')
      box(c,x-width*.5,py-3,width,13.8,4.4,mix(col,'#653a40',.31))
    }
    const top=grad(c,py-7,py+6,[[0,mix(col,'#ffffff',.51)],[.3,col],[1,mix(col,'#a3806e',.12)]])
    box(c,x-width*.5,py-7,width,13.4,4.4,top)
    if(k.code==='Space')box(c,x-16,py+1,32,1.6,1,'#62282238')
    if(k.code.startsWith('Arrow')){
      const a=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(k.code)
      local(c,x,py,a*PI/2,1,1,()=>stroke(c,'M-1 -2 L2 0 L-1 2','#69391b89',1.8))
    }
  }
  function bulbs(c,t){
    const colors=['#f7807a','#87c8a1','#ffc447','#8fbcff','#c190ea']
    stroke(c,'M121 510 Q186 523 291 511 Q394 505 457 516 Q484 518 528 512','#658374',3)
    for(let i=0;i<13;i++){
      const x=136+i*31.5,y=515+sin(i*.65)*4,col=colors[i%5]
      oval(c,x,y+3,7,8,radial(c,x-3,y-2,12,[[0,'#ffffea'],[.48,col],[1,mix(col,'#925452',.3)]]))
      c.save();c.globalAlpha=.45+.26*sin(i*3+t*4);spot(c,x,y+2,15,15,col);c.restore()
    }
  }
  function mouse(c,s,m){
    const x=m.mx,y=m.my
    spot(c,x+1,y+20,50,37,'#77473750')
    local(c,x,y,.28,1,1,()=>{
      const col=s.mouse
      const p='M-31 6 Q-32 -41 0 -41 Q32 -41 31 6 Q30 40 0 40 Q-30 40 -31 6Z'
      local(c,0,4,0,1,1,()=>fill(c,p,mix(col,'#865851',.4)))
      const top=radial(c,-7,-17,59,[[0,mix(col,'#ffffff',.65)],[.5,col],[.8,mix(col,'#c2926a',.22)],[1,mix(col,'#987a76',.46)]])
      form(c,p,top,()=>{
        if(m.buttons&1)box(c,-32,-41,32,37,7,s.accent)
        if(m.buttons&2)box(c,0,-41,32,37,7,s.accent)
        stroke(c,'M0 -41 V-6 M-32 -10 Q0 -1 32 -10','#7c57443a',1.9)
        box(c,-5,-31,10,19,5,'#79503b7d')
        box(c,-4,-30+m.wheel,8,15,4,m.buttons&4?'#ff7446':s.accent)
      })
    })
  }
  function floating(c,m,s){
    if(m.pat>.03){
      for(let i=0;i<3;i++){
        const f=(m.t*.85+i/3)%1
        local(c,m.head.x-130-sin(f*3)*19,m.head.y-120*f-34,-.19,1-f*.54,1-f*.54,()=>{
          c.globalAlpha=m.pat*sin(f*PI)
          fill(c,'M0 17 C-35 -6 -15 -27 0 -12 C13 -26 36 -7 0 17Z',grad(c,-18,18,[[0,'#ff94aa'],[1,'#f4516d']]))
        })
      }
    }
    if(m.sleep>.2)for(let i=0;i<3;i++){
      const u=(m.t*.4+i/3)%1
      local(c,m.head.x+117+60*u,m.head.y-61-145*u,sin(m.t+i)*.17,1+u,1+u,()=>{
        c.globalAlpha=m.sleep*sin(u*PI)
        stroke(c,'M-7 -7 H6 L-7 7 H7','#95789f',5)
      })
    }
    if(m.tip&&!s.privacy){
      const f=clamp((m.t-m.tip.time)/.68)
      local(c,m.tip.side?462:140,370-f*62,m.tip.side?.06:-.06,1,1,()=>{
        c.globalAlpha=clamp((1-f)*2.2)
        c.font='900 24px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle'
        const w=max(44,c.measureText(m.tip.text).width+18)
        box(c,-w/2,-15,w,39,12,'#ba9986')
        box(c,-w/2,-20,w,39,12,'#fffaf1')
        c.fillStyle='#604538';c.fillText(m.tip.text,0,0)
      })
    }
  }
  function headphones(c,behind){
    if(behind){
      const arc='M-144 -1 C-146 -202 146 -202 144 -1'
      stroke(c,arc,grad(c,-157,0,[[0,'#ffedd6'],[.35,'#dbbea4'],[.5,'#ae907c'],[.52,'#f5dcba'],[1,'#bc9977']]),19)
      stroke(c,'M-127 -79 C-84 -169 86 -169 127 -79','#fffae9cc',5)
      return
    }
    for(const i of [-1,1])local(c,130*i,-5,.16*i,i,1,()=>{
      spot(c,-11,3,37,63,'#7b4c3869')
      box(c,-12,-49,34,98,16,stops(c.createLinearGradient(-12,0,23,0),[[0,'#f8dbb1'],[.52,'#fff3dc'],[1,'#ba9a76']]))
      box(c,13,-44,17,88,8,'#c3a082')
      oval(c,26,0,19,42,radial(c,24,-21,61,[[0,'#fffdec'],[.6,'#ffe8c7'],[1,'#bb9976']]))
      stroke(c,'M-6 -41 Q-10 -22 -8 11','#fff9eda8',2)
    })
  }
  function sprout(c,t,furry){
    const leaf=sprite('leaf'+furry,106,66,(ctx,scale)=>{
      fill(ctx,'M7 53 C15 11 65 -2 92 9 C111 21 78 60 20 58 Q4 59 7 53','#83cfac')
      pile(ctx,'limb',26,furry,scale)
    })
    local(c,0,-99,sin(t*2.5)*.08,1,1,()=>{
      stroke(c,'M0 2 V-17','#53a081',7)
      for(const i of [-1,1])local(c,0,-3,-.13*i,i,.97,()=>c.drawImage(leaf,-9,-55,91,61))
    })
  }
  function pocket(c,texture){
    const patch=sprite('pocket'+texture,142,110,(ctx,scale)=>{
      const seam='M11 13 Q71 20 131 13 L131 62 Q129 102 71 102 Q10 102 11 62Z'
      fill(ctx,seam,'#ae92dd')
      fill(ctx,'M9 10 Q67 17 133 10 L133 35 Q68 43 9 35Z','#baa1e5')
      pile(ctx,'knit',12,texture,scale)
      ctx.setLineDash([3,5])
      stroke(ctx,'M19 21 Q70 26 123 21 V61 Q123 94 71 94 Q19 94 19 61Z','#fff3dc',1.7)
    })
    spot(c,0,16,80,59,'#8e3a2877')
    c.drawImage(patch,-71,-55,142,110)
  }
  function render(c,s,m,desktop,flurries,star){
    const t=m.t,has=id=>s.extras.includes(id)
    const breath=m.breath,jump=sin(PI*clamp((t-m.change)/.45))
    const reach=m.lean,doze=m.doze
    const headwear=has('hat')||has('antlers')
    const hx=302+reach+m.lookX*9+m.pat*m.lookX*11+m.sway+m.hip*.75-doze*9
    const hy=209+(headwear?20:0)*(1-doze)+m.lookY*5+breath+doze*99-m.dream*4
      +m.pat*14-jump*8-m.hop+m.nod-m.yawn*4
    const angle=reach*.0011-doze*.11+m.pat*.13+m.turn+sin(m.phase*1.24)*.012
    m.head={x:hx,y:hy}
    if(desktop&&has('snow'))flurries(t,false)
    spot(c,305,429,192,27,'#53251d4f')
    spot(c,320,519,253,26,'#58281560')
    const [tx,ty]=tail(c,s,m)
    if(has('bell'))local(c,tx,ty+24,sin(m.tailClock-.79)*.26*m.tailEnergy,.54,.54,()=>charm(c,'bell'))
    if(has('bow'))local(c,tx,ty,sin(m.tailClock-.5)*.2*m.tailEnergy,.65,.65,()=>charm(c,'bow'))
    for(let i=0;i<2;i++)hindLeg(c,s,m,i)
    // Anchor the rump. Shifting a shoulder or bowing into a stretch always
    // compresses the chest over the supporting paws.
    const squash=clamp(.49*doze+.12*m.bow+.04*m.pressure-.026*m.laugh,-.04,.52)
    local(c,302+m.hip,431,0,1+.17*squash,1-squash+.005*breath+.034*jump+.004*m.hop,()=>{
      c.transform(1,0,-reach*.0048,1,0,0)
      torso(c,s)
      if(has('pocket'))local(c,0,-56,0,.89,.88,()=>pocket(c,s.texture))
    })
    mouse(c,s,m)
    keyboard(c,s,m)
    for(let i=0;i<2;i++)arm(c,s,m,i,reach)
    const neck=306+breath+doze*62-m.dream*3-m.hop*.62+m.nod*.51
    local(c,302+reach*.62+m.hip,neck,angle*.47,1-.1*doze,1-.42*doze,()=>{
      spot(c,0,12,120,38,'#60201778')
      if(has('scarf'))scarf(c,s,m)
      if(has('collar')){
        stroke(c,'M-98 0 Q-5 47 98 0','#e54c57',18)
        local(c,0,42,sin(m.phase*2.1)*.05+m.turn*.97+m.hip*.012,.57,.57,()=>charm(c,'bell'))
      }
    })
    const squeeze=.045*m.pat+.04*doze+.035*m.bow+.0034*m.waveBob-.03*m.laugh
    local(c,hx,hy,angle,1+squeeze*.65,1-squeeze+.035*jump,()=>{
      if(has('antlers'))for(const i of [-1,1])local(c,i*65,-83,i*.3,i*.88,.86,()=>charm(c,'antlers'))
      if(has('phones'))headphones(c,true)
      portrait(c,s,m)
      if(has('phones'))headphones(c,false)
      if(has('sprout'))sprout(c,m.phase+m.turn*2,s.texture)
      if(has('hat'))local(c,10,-90,.105+sin(m.phase*2)*.012,1,1,()=>cap(c,s,m.phase))
      if(has('mini'))local(c,80,-96,.52,.62,.62,()=>cap(c,s,m.phase))
    })
    if(max(m.wave,m.giggle)>.09)arm(c,s,m,1,reach,true)
    if(max(m.wash,m.giggle)>.09)arm(c,s,m,0,reach,true)
    if(has('stars'))for(let i=0;i<7;i++)star(304+cos(i*2.24)*206,233+sin(i*2.24)*158,(sin(t*2.6+i*8)+1)*6.7+3,'#ffbb48')
    floating(c,m,s)
    if(has('snow'))flurries(t,true)
  }
  function sample(c,id){
    const s={texture:true}
    switch(id){
      case 'phones':local(c,0,10,0,.215,.29,()=>{headphones(c,true);headphones(c,false)});break
      case 'sprout':local(c,0,59,0,.5,.47,()=>sprout(c,0,true));break
      case 'pocket':local(c,0,0,0,.55,.56,()=>pocket(c,true));break
      case 'hat':local(c,-4,16,.14,.34,.34,()=>cap(c,s,0));break
      case 'mini':local(c,1,7,.46,.23,.23,()=>cap(c,s,0));break
      case 'scarf':local(c,-3,-10,-.12,.34,.41,()=>scarf(c,s));break
      case 'bell':local(c,0,2,.2,.87,.87,()=>charm(c,id));break
      case 'bow':local(c,0,-3,-.14,.8,.81,()=>charm(c,id));break
      case 'antlers':for(const i of [-1,1])local(c,i*14,32,i*.13,i*.49,.49,()=>charm(c,id));break
      case 'collar':local(c,0,-10,-.13,.7,.7,()=>{
        stroke(c,'M-46 -7 Q0 18 46 -7','#ec6267',22)
        local(c,0,30,0,.61,.61,()=>charm(c,'bell'))
      });break
      case 'lights':
        stroke(c,'M-40 -10 Q0 -4 40 -19','#72a187',4)
        for(let i=-1;i<=1;i++){
          const x=i*26,y=i===1?-6:2
          oval(c,x,y,11,14,radial(c,x-3,y-5,19,[[0,'#fff6d6'],[.7,['#ff6669','#67c4a6','#fdae3a'][i+1]]]))
        }
        break
      case 'snow':
        for(let i=0;i<6;i++)local(c,0,0,i*PI/3,1,1,()=>stroke(c,'M0 0 V-35 M-10 -28 L0 -17 L10 -28','#7ec6f0',6))
        break
      case 'stars':
        for(const [x,y,r] of [[-10,3,1],[20,-18,.5],[20,19,.35]])local(c,x,y,0,r,r,()=>fill(c,'M0 -32 Q5 -5 25 0 Q5 5 0 32 Q-4 5 -25 0 Q-4 -5 0 -32Z','#ffb63c'))
        break
    }
  }
  function mini(c,s) {
    const has=id=>s.extras.includes(id)
    if(has('phones'))headphones(c,true)
    portrait(c,s,null,true)
    if(has('phones'))headphones(c,false)
    if(has('sprout'))sprout(c,0,true)
    if(has('scarf'))local(c,0,93,0,.83,.62,()=>scarf(c,s))
    if(has('pocket'))local(c,0,88,0,.68,.65,()=>pocket(c,true))
  }
  CatFriend.plush={render,portrait,sample,mini}
})()
