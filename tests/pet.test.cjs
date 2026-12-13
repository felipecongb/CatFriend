const {test}=require('node:test')
const assert=require('node:assert/strict')
const {Canvas,Path2D,createCanvas}=require('@napi-rs/canvas')
global.OffscreenCanvas=Canvas
global.Path2D=Path2D
require('../app/model.js')
require('../app/fur.js')
require('../app/plush.js')
require('../app/draw.js')
const {settings,keys,keyFor,keyCenter,coats,extras,toggle,painter,Motion}=CatFriend
function advance(m,s,frames){
  for(let i=0;i<frames;i++)m.update(m.t+1/60,s)
}
test('The plush style with short fur is the default',()=>{
  const s=settings()
  assert.equal(s.style,'plush');assert.equal(s.texture,true)
  assert.equal(s.input,false);assert.equal(s.locked,false)
  assert.equal(s.fur,'#ff9844')
  assert.equal(settings({style:'classic',texture:false}).texture,false)
})
test('Only preferences and explicit profiles can be saved',()=>{
  const s=settings({recentKeys:['a'],pointer:[1,2],profiles:[null,{name:'   '},{name:'Azul',data:'secret',eyes:'#123456'}]})
  assert.equal(s.profiles.length,1)
  assert.equal(s.profiles[0].eyes,'#123456')
  assert(!('recentKeys' in s));assert(!('pointer' in s));assert(!('data' in s.profiles[0]))
  assert.equal(settings({fur:'invalid',coat:44,opacity:-1}).opacity,20)
})
test('Accessories coexist and competing slots switch cleanly',()=>{
  assert.equal(coats.length,15);assert.equal(extras.length,13)
  const a=['hat','snow','scarf','mini','collar','stars','stars'].reduce(toggle,[])
  assert.deepEqual(a,['snow','mini','collar'])
  assert.deepEqual(toggle(a,'mini'),['snow','collar'])
})
test('The physical maps point to real positions on each row',()=>{
  const map=require('../app/positions.json')
  for(let i=0;i<5;i++)assert.equal(keys.filter(k=>k.y===i).reduce((a,k)=>a+k.w,0),15)
  for(const [, ,i,side] of map)assert.equal(keys[i].side,side)
  assert.deepEqual(map.find(r=>r[0]===0),[0,65,keys.indexOf(keyFor('KeyA')),0])
  assert.equal(map.find(r=>r[1]===79)[2],keys.indexOf(keyFor('KeyO')))
})
test('Two simultaneous positions animate both paws, a quick tap survives a frame',()=>{
  const s=settings(),m=new Motion()
  m.key('KeyA',true,0,false);m.key('KeyO',true,0,false)
  advance(m,s,20)
  assert.equal(m.lit.size,2)
  assert(Math.abs(m.paws[0].x-keyCenter(keyFor('KeyA')).x)<1)
  assert(Math.abs(m.paws[1].x-keyCenter(keyFor('KeyO')).x)<1)
  m.key('KeyA',false,m.t,false);m.key('KeyO',false,m.t,false)
  m.key('KeyD',true,m.t,false);m.key('KeyD',false,m.t,false)
  advance(m,s,2);assert(m.lit.has(keyFor('KeyD')))
  advance(m,s,50)
  assert.equal(m.held.size,0);assert.equal(m.lit.size,0);assert.equal(m.tip,null)
  assert(m.paws.every(p=>!p.last))
})
test('A private pose carries only the side, never a key label',()=>{
  const m=new Motion(),s=settings({privacy:true})
  m.key('KeyR',true,0,true);m.key('R',true,0,true)
  advance(m,s,5)
  assert.deepEqual([...m.held.keys()],['L','R']);assert.equal(m.lit.size,0)
  assert.equal(m.tip,null);assert(m.paws.every(p=>p.last.key===null))
  m.clear();assert.equal(m.held.size,0)
})
test('Mouse, wheel, gaze and typing combine without crossing paws',()=>{
  const m=new Motion(),s=settings()
  m.mouse(.01,150,-80,1,54);m.key('KeyA',true,.01,false);advance(m,s,12)
  assert(m.gaze.x>0&&m.gaze.y<0);assert(m.wheel>0)
  assert(m.paws[0].x<110&&m.paws[1].x>150)
  s.follow=false;advance(m,s,70)
  assert(m.gaze.x<.001);assert(m.wheel<.01)
})
test('Daydream, sleep, waking, automatic nap disabled and petting',()=>{
  const m=new Motion(),s=settings({idle:10})
  advance(m,s,440);assert(m.dream>.99)
  advance(m,s,270);assert(m.sleep>.99);assert(m.closed>.99)
  m.key('Space',true,m.t,false);advance(m,s,24)
  assert(m.sleep<.01);assert(m.wake>10)
  m.clear();s.idle=0;advance(m,s,720);assert(m.sleep<.01)
  m.petting=true;advance(m,s,30);assert(m.pat>.99)
  m.clear();advance(m,s,30);assert(m.pat<.01)
})
test('Every coat and accessory draws on all transparent character styles',()=>{
  const canvas=createCanvas(320,275),c=canvas.getContext('2d')
  c.scale(.5,.5)
  const art=painter(c)
  for(const style of ['classic','illustrated','plush']){
    for(let coat=0;coat<coats.length;coat++){
      const s=settings({style,coat,extras:[extras[coat%extras.length].id]}),m=new Motion()
      m.mouse(.1,42,128);advance(m,s,12)
      c.clearRect(0,0,640,550)
      art.scene(s,m,true)
      const pixels=c.getImageData(0,0,320,275).data
      assert.equal(pixels[3],0)
      assert(pixels[4*(150+320*110)+3]>100)
    }
  }
})
test('Fur is stable frame to frame and changes the rendered coat',()=>{
  const canvas=createCanvas(640,550),c=canvas.getContext('2d'),m=new Motion(),s=settings()
  advance(m,s,10)
  const art=painter(c)
  function render(texture){
    c.clearRect(0,0,640,550)
    art.scene({...s,texture},m,true)
    return c.getImageData(180,150,230,150).data
  }
  const flat=render(false),fur=render(true)
  assert.deepEqual(fur,render(true))
  assert(fur.filter((v,i)=>Math.abs(v-flat[i])>4).length>10000)
})
test('Previous illustrated settings gain the new surface without losing the selected coat or controls',()=>{
  const s=settings({style:'sticker',coat:11,extras:['bow','hat'],size:'small',opacity:65,privacy:true})
  assert.equal(s.style,'plush')
  assert.equal(s.coat,11);assert.equal(s.privacy,true)
  assert.equal(s.opacity,65);assert.equal(s.size,'small')
  assert.deepEqual(s.extras,['bow','hat'])
})
test('Plush presets and their accessories survive saving, selecting and replacing headwear',()=>{
  const {plushColors,look}=CatFriend
  assert.deepEqual(plushColors.map(p=>p.extras[0]),['phones','sprout','pocket','scarf'])
  for(const p of plushColors){
    const current=settings({...p,base:'#123abc'})
    const profile=settings({profiles:[{name:p.name,...look(current)}]}).profiles[0]
    assert.equal(profile.name,p.name)
    assert.equal(profile.fur,p.fur);assert.equal(profile.base,'#123abc')
    assert.deepEqual(profile.extras,p.extras);assert.equal(profile.style,'plush')
  }
  assert.deepEqual(toggle(['phones','scarf'],'sprout'),['scarf','sprout'])
})
test('Orange plush silhouette has lit fur instead of a dark perimeter',()=>{
  const canvas=createCanvas(640,550),ctx=canvas.getContext('2d')
  const m=new Motion(),s=settings()
  advance(m,s,12);painter(ctx).scene(s,m,true)
  const scan=ctx.getImageData(0,214,640,1).data
  const xs=Array.from({length:640},(_,i)=>i).filter(i=>scan[4*i+3]>200)
  assert(xs.length>220)
  for(const i of [...xs.slice(0,4),...xs.slice(-4)])assert(scan[i*4]>120)
})
test('Personality and independent settings are bounded and survive reload',()=>{
  for(const mood of CatFriend.moods){
    const saved=settings(JSON.parse(JSON.stringify(settings(mood))))
    for(const key of ['lift','kick','tempo','swing','idleMoves'])assert.equal(saved[key],mood[key])
  }
  const s=settings({tempo:400,kick:0,lift:0,swing:-1,keyHints:false})
  assert.equal(s.tempo,150);assert.equal(s.kick,0);assert.equal(s.lift,0);assert.equal(s.swing,0)
  const m=new Motion()
  m.key('KeyG',true,0,false);advance(m,s,4)
  assert.equal(m.tip,null);assert.equal(m.lit.size,1);assert.equal(m.tailEnergy,0)
})
test('A paw leaves the surface, lands and returns without jumping, at 24, 30 or 60 fps',()=>{
  for(const fps of [24,30,60]){
    const s=settings(),m=new Motion()
    m.key('KeyA',true,0,false)
    const foot=m.paws[0],start=foot.x,goal=keyCenter(keyFor('KeyA'))
    m.update(1/fps,s)
    assert(foot.x<start&&foot.x>goal.x);assert(foot.lift>5)
    for(let i=2;i<=fps*.5;i++)m.update(i/fps,s)
    assert(Math.abs(foot.x-goal.x)<1);assert(foot.press>.97)
    m.key('KeyA',false,m.t,false)
    m.update(m.t+1/fps,s)
    assert(foot.x<start);assert(foot.lift>0)
    advance(m,s,20)
    assert.equal(foot.x,238);assert(foot.press<.01)
  }
})
test('Faster typing alternates the hind feet. The kick slider can suppress the reaction',()=>{
  for(const kick of [0,100]){
    const m=new Motion(),s=settings({kick})
    let left=0,right=0
    for(let i=0;i<110;i++){
      if(i%8===0){const code=i%16===0?'KeyS':'KeyL';m.key(code,true,m.t,false);m.key(code,false,m.t,false)}
      advance(m,s,1)
      const diff=m.feet[0].kick-m.feet[1].kick
      left=Math.max(diff,left);right=Math.max(-diff,right)
    }
    if(kick)assert(left>.5&&right>.5)
    else assert.equal(left+right,0)
    assert.equal(m.held.size,0)
  }
})
test('The panel plays the same physical poses as the cat and returns to rest',()=>{
  const m=new Motion(),s=settings()
  m.play('wave',0);advance(m,s,46)
  assert(m.wave>.95&&m.wink>.7&&m.paws[1].y<300)
  m.play('tickle',m.t);advance(m,s,32)
  assert(m.giggle>.9&&m.kicks>.7)
  m.play('stretch',m.t);advance(m,s,56)
  assert(m.stretch>.9&&m.paws[0].y>460&&m.paws[1].y>460)
  m.play('nap',m.t);advance(m,s,95)
  assert(m.sleep>.98&&!m.demo)
  m.play('wake',m.t);advance(m,s,39)
  assert(m.sleep<.01&&m.stretch>.75)
  advance(m,s,92)
  assert(m.stretch<.02&&m.wave<.02&&m.giggle<.02)
})
test('Idle movement, the tail and the voluntary wave can be configured independently',()=>{
  const m=new Motion(),s=settings({swing:0,idleMoves:false})
  advance(m,s,486)
  assert.equal(m.wave,0)
  assert.equal(m.tailEnergy,0)
  m.play('wave',m.t);advance(m,s,48)
  assert(m.wave>.9)
  const other=new Motion()
  advance(other,settings(),486)
  assert(other.wave>.9&&other.tailEnergy>.9)
})
test('Preview typing respects privacy and discards transient state',()=>{
  const m=new Motion(),s=settings({privacy:true})
  m.play('type',0)
  for(let i=0;i<200;i++){
    m.update(i/60,s)
    assert.equal(m.lit.size,0);assert.equal(m.tip,null)
  }
  assert.equal(m.demo,null);assert.equal(m.held.size,0)
  assert(m.paws.every(p=>!p.last))
})

test('A wave loads one side before liftoff, sweeps twice and leaves a planted paw',()=>{
  const s=settings({idleMoves:false}),m=new Motion()
  m.play('wave',0)
  let left=0,right=0
  for(let i=1;i<=160;i++){
    advance(m,s,1)
    assert.equal(m.paws[0].x,238)
    assert.equal(m.paws[0].y,415)
    if(i===9){assert(m.nod>0);assert(m.paws[1].y>413)}
    if(m.wave>.95){
      left=Math.min(left,m.waveTurn)
      right=Math.max(right,m.waveTurn)
    }
  }
  assert(left<-.8&&right>.8)
  assert(Math.abs(m.paws[1].y-415)<.01)
  assert(m.paws[1].pads<.001)
})

test('Making biscuits alternates pressure, leaves the heels planted and cannot send keystrokes',()=>{
  const m=new Motion(),s=settings()
  m.play('knead',0)
  const down=[0,0]
  for(let i=0;i<260;i++){
    advance(m,s,1)
    for(const [index,paw] of m.paws.entries()){
      if(paw.load>.85){
        down[index]++
        assert(m.paws[1-index].load<0)
        assert(paw.squash>.8)
      }
    }
    for(const foot of m.feet)assert.equal(foot.y,398)
    assert.equal(m.keyDepth.size,0)
    assert.equal(m.held.size,0);assert.equal(m.lit.size,0)
  }
  assert(down.every(n=>n>=15))
  assert(!m.demo&&m.knead<.001)
})

test('Grooming starts at the muzzle, wipes the cheek, and returns to the keyboard',()=>{
  const m=new Motion(),s=settings()
  m.play('wash',0)
  advance(m,s,38)
  assert(m.lick>.45)
  assert(m.paws[0].y>270&&m.paws[0].y<310)
  advance(m,s,34)
  assert(m.paws[0].y<200&&m.paws[0].x<190&&m.closed>.82)
  assert.equal(m.paws[1].y,415)
  advance(m,s,102)
  assert(m.wash<.001&&m.lick<.001&&!m.demo)
  assert(Math.abs(m.paws[0].x-238)<.01)
})

test('Key compression follows the physical paw and clears on release or privacy change',()=>{
  const m=new Motion(),s=settings(),k=keyFor('KeyK')
  m.key('KeyK',true,0,false);advance(m,s,2)
  assert(m.paws[1].lift>0);assert.equal(m.keyDepth.get(k),0)
  advance(m,s,10);assert(m.keyDepth.get(k)>.95)
  m.key('KeyK',false,m.t,false);advance(m,s,14)
  assert.equal(m.keyDepth.size,0)
  m.key('KeyA',true,m.t,false);advance(m,s,9)
  m.clear();advance(m,s,1)
  assert.equal(m.keyDepth.size,0)
})

test('Gesture positions match at shared sample times and handoffs do not teleport the paws',()=>{
  const s=settings({idle:0,idleMoves:false})
  for(const name of ['wave','knead','wash','tickle','stretch']){
    const path=hz=>{
      const m=new Motion(),samples=[]
      m.play(name,0)
      for(let n=1;n<=hz*4;n++){
        m.update(n/hz,s)
        if(n*6%hz===0)samples.push(m.nod,m.lean,...m.paws.flatMap(p=>[p.x,p.y]),...m.feet.map(p=>p.y))
      }
      return samples
    }
    const fine=path(120)
    for(const rate of [24,30,60]){
      const frames=path(rate)
      assert.equal(frames.length,fine.length)
      assert(frames.every((x,i)=>Math.abs(x-fine[i])<.5),name+' at '+rate+' fps')
    }
    const m=new Motion()
    m.play(name,0);advance(m,s,47)
    const from=m.paws.map(p=>({...p}))
    m.play(name==='wave'?'wash':'wave',m.t);advance(m,s,1)
    assert(m.paws.every((p,i)=>Math.hypot(p.x-from[i].x,p.y-from[i].y)<24))
  }
})

test('Paws stay reachable when the pointer approaches the cat and automatic gestures stop on input',()=>{
  const m=new Motion(),s=settings({idle:0})
  m.mouse(0,60,183,0,0,true);advance(m,s,23)
  assert.equal(m.paws[0].x,238)
  advance(m,s,465);assert.equal(m.automatic.name,'wave')
  m.mouse(m.t,-450,-230);advance(m,s,30)
  assert(!m.automatic&&m.paws[0].x<100&&m.wave<.02)
  m.mouse(m.t,60,183,0,0,true);advance(m,s,28)
  assert.equal(m.paws[0].x,238)
})

test('The seven panel actions draw on all styles, with no clipped ears or stray edges',()=>{
  const canvas=createCanvas(320,275),c=canvas.getContext('2d')
  c.scale(.5,.5)
  const art=painter(c)
  for(const style of ['plush','classic','illustrated']){
    const s=settings({style,extras:['collar','pocket','bell']})
    for(const name of ['type','wave','tickle','wash','knead','stretch','nap']){
      const m=new Motion()
      m.play(name,0)
      for(let f=1;f<=90;f++){
        advance(m,s,1)
        if(f%14!==0)continue
        c.clearRect(0,0,640,550);art.scene(s,m,true)
        const px=c.getImageData(0,0,320,275).data
        assert(px[(152+135*320)*4+3]>127)
        for(let x=0;x<320;x++)assert.equal(px[x*4+3],0)
        for(let y=0;y<275;y++)assert.equal(px[(y*320+319)*4+3],0)
      }
    }
  }
})
