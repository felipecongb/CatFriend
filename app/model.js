// All activity is transient. Only the explicit appearance and behaviour fields below are saved.
globalThis.CatFriend = (() => {
  const coats = [
    ['Laranja',     '#ff9844','#e96224','#fff3de','#88572c','tabby'],
    ['Frajola',     '#41404d','#272532','#fff9eb','#a1b55b','tux'],
    ['Tricolor',    '#fff5e4','#48404a','#fff9ed','#e6a438','calico'],
    ['Siamês',      '#f2dbbb','#674b45','#fff1d0','#76c5e6','point'],
    ['Branco',      '#fffdf5','#e7dcd4','#fffdf5','#7cc4d9','plain'],
    ['Rajado',      '#b48768','#75513f','#ffedd3','#b9bc65','tabby'],
    ['Cinza',       '#a6b2c6','#748096','#f3f3f6','#d0b968','tabby'],
    ['Preto',       '#393746','#262531','#393746','#ffcc56','plain'],
    ['Bicolor',     '#9299ab','#777e94','#fff9ec','#91bf91','tux'],
    ['Damasco',     '#fff0ce','#ed9545','#fff6e1','#86bdd9','point'],
    ['Escaminha',   '#4e4145','#da7a35','#ffdb9e','#ccba66','tortie'],
    ['Creme',       '#f4d39c','#d99c60','#fff3dd','#a9bc78','tabby'],
    ['Malhado',     '#ee9042','#c35c32','#fff6e3','#99bb88','tux'],
    ['Prata',       '#e0e3ec','#9399aa','#fffdf8','#70aecb','tabby'],
    ['Chocolate',   '#956352','#653f39','#f7d5ba','#e1b244','tux']
  ].map(([name,fur,mark,bib,eyes,pattern]) => ({name,fur,mark,bib,eyes,pattern}))
  const extras = [
    ['hat','Gorro de Natal','head'], ['mini','Mini gorro','head'], ['antlers','Galhada de rena','head'],
    ['scarf','Cachecol','neck'], ['collar','Coleira com sino','neck'], ['bell','Guizo na cauda'],
    ['bow','Laço na cauda'], ['lights','Luzes no teclado'], ['snow','Neve'], ['stars','Brilhos'],
    ['phones','Fones de ouvido','head'], ['sprout','Brotinho','head'], ['pocket','Bolso bordado']
  ].map(([id,name,slot]) => ({id,name,slot}))

  function toggle(list,id) {
    const extra=extras.find(e => e.id === id)
    if (!extra) return list
    if (list.includes(id)) return list.filter(x=>x!==id)
    return list.filter(x => !extra.slot || extras.find(e=>e.id===x)?.slot!==extra.slot).concat(id)
  }
  const presets = [
    ['Clássico','#e3c5ad','#fff9f0','#ffb068','#fff6e8'],
    ['Lavanda','#534563','#f5edff','#bc9be1','#dac2ff'],
    ['Morango','#7b4654','#fff1e9','#ff8da4','#ffcad6'],
    ['Menta','#305453','#e2fbef','#65cca8','#99e6cf'],
    ['Noturno','#272633','#535264','#9e9dba','#494857']
  ].map(([name,base,key,accent,mouse])=>({name,base,key,accent,mouse}))
  // Solid coats use the white cat's unmarked pattern. Custom profiles keep the
  // four editable colours, so applying a palette never replaces the desk setup.
  const plushColors=[
    ['Azul','#348df9','#234ba5','#479cff','#486f99'],
    ['Menta','#94e0c7','#63b99b','#a1e4cc','#507859'],
    ['Tangerina','#ff893a','#de5622','#ff963f','#824329'],
    ['Lilás','#b28af5','#895fd4','#b991fb','#725890']
  ].map(([name,fur,mark,bib,eyes],i)=>({
    name,coat:4,fur,mark,bib,eyes,style:'plush',extras:[['phones','sprout','pocket','scarf'][i]]
  }))
  const colorKeys=['fur','mark','bib','eyes','base','key','accent','mouse']
  const defaultLook={coat:0,extras:['scarf'], ...Object.fromEntries(colorKeys.map(k=>[k,coats[0][k]||presets[0][k]]))}
  const moods=[
    {name:'Tranquilo',tempo:72,swing:28,lift:35,kick:25,idleMoves:false},
    {name:'Curioso',tempo:100,swing:65,lift:65,kick:65,idleMoves:true},
    {name:'Brincalhão',tempo:128,swing:92,lift:95,kick:96,idleMoves:true}
  ]
  const motionDefaults={tempo:100,swing:65,lift:65,kick:65,idleMoves:true,follow:true,idle:60}
  const defaults={...defaultLook,...motionDefaults,keyHints:true,profiles:[],style:'plush',texture:true,size:'normal',opacity:100,privacy:false,
    quality:'auto',locked:false,green:false,input:false}
  const oneOf=(c,choices,d)=>choices.includes(c)?c:d
  function look(s) {
    const coat=Number.isInteger(s.coat)&&coats[s.coat]?s.coat:0
    const extras=Array.isArray(s.extras)?[...new Set(s.extras)].reduce(toggle,[]):defaultLook.extras.slice()
    const result={coat,extras}
    if(['plush','classic','illustrated'].includes(s.style))result.style=s.style
    for (const key of colorKeys) result[key]=/^#[0-9a-f]{6}$/i.test(s[key])?s[key]:(coats[coat][key]||defaultLook[key])
    return result
  }
  function settings(raw){
    const s=raw||{}
    const result={...defaults,...look(s),style:oneOf(s.style,['classic','illustrated','plush'],'plush'),size:oneOf(s.size,['mini','small','normal','large'],'normal'),
      opacity:Number.isFinite(s.opacity)?Math.min(100,Math.max(20,Math.round(s.opacity))):100,
      idle:oneOf(s.idle,[0,10,30,60,180,300],60),quality:oneOf(s.quality,['auto','smooth','eco'],'auto')}
    for(const [k,lo,hi] of [['tempo',60,150],['swing',0,100],['lift',0,100],['kick',0,100]]){
      if(Number.isFinite(s[k]))result[k]=clamp(Math.round(s[k]),lo,hi)
    }
    for(const k of Object.keys(defaults)) if(typeof defaults[k]==='boolean' && typeof s[k]==='boolean') result[k]=s[k]
    result.profiles=Array.isArray(s.profiles)?s.profiles.filter(p=>p && typeof p.name==='string'&&p.name.trim()).map(p=>({...look(p),name:p.name.trim().slice(0,30)})):[]
    return result
  }
  const rows=[
    'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace:2',
    'Tab:1.5 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash:1.5',
    'CapsLock:1.75 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter:2.25',
    'ShiftLeft:1.75 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight:1.25 ArrowUp Delete',
    'ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:6.25 AltRight MetaRight ArrowLeft ArrowDown ArrowRight'
  ]
  const keys=[], byCode={}
  rows.forEach((row,y)=>{
    let x=0
    for (const token of row.split(' ')){
      const [code,width]=token.split(':'), w=Number(width)||1
      const k={code,x,y,w,side:x+w/2<7.5?0:1,accent:['Backquote','Enter','Space','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(code)}
      keys.push(k); byCode[code]=k; x+=w
    }
  })
  const aliases={Escape:'Backquote',IntlBackslash:'ShiftLeft',IntlRo:'Slash',IntlYen:'Backslash',NumpadEnter:'Enter',NumpadAdd:'Equal',
    NumpadSubtract:'Minus',NumpadDivide:'Slash',NumpadMultiply:'Digit8',NumpadDecimal:'Period',NumpadComma:'Comma',
    Home:'ArrowLeft',End:'ArrowRight',PageUp:'ArrowUp',PageDown:'ArrowDown',Insert:'Delete',Fn:'ControlLeft',ContextMenu:'MetaRight'}
  for(let i=0;i<10;i++) aliases['Numpad'+i]='Digit'+i
  for(let i=1;i<=12;i++) aliases['F'+i]=keys[i].code
  const names={Backquote:'`', Minus:'−',Equal:'=',Backspace:'⌫',Tab:'⇥',BracketLeft:'[',BracketRight:']',Backslash:'\\',
    CapsLock:'⇪',Semicolon:';',Quote:"'",Enter:'↵',ShiftLeft:'⇧',ShiftRight:'⇧',Delete:'Del',Comma:',',Period:'.',Slash:'/',
    ControlLeft:'Ctrl',ControlRight:'Ctrl',MetaLeft:'⌘',MetaRight:'⌘',AltLeft:'Alt',AltRight:'Alt',Space:'␣',
    ArrowLeft:'←',ArrowDown:'↓',ArrowUp:'↑',ArrowRight:'→',Escape:'Esc',NumpadEnter:'↵'}
  aliases.ControlRight='MetaRight'
  const keyFor=code=>byCode[aliases[code]||code]
  const label=code=>names[code]||code.replace(/^(Key|Digit|Numpad)/,'')
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
  const approach=(a,b,dt,speed)=>a+(b-a)*(1-Math.exp(-dt*speed))

  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
  const envelope=(x,start,up,hold,down)=>smooth((x-start)/up)*(1-smooth((x-start-up-hold)/down))
  const mix=(a,b,u)=>a+(b-a)*u

  // Critically damped follow-through, independent of the refresh rate.
  function spring(obj,name,target,dt,k) {
    const key=name+'V',diff=obj[name]-target,v=obj[key]||0
    const a=v+k*diff,fall=Math.exp(-k*dt)
    obj[name]=target+(diff+a*dt)*fall
    obj[key]=(v-k*a*dt)*fall
  }
  // Shape-preserving Hermite curves. Each pair is [seconds, pose weight].
  // Match slopes between consecutive keys and come to rest at a reversal.
  function track(t,keys){
    const last=keys.length-2
    if(t<=keys[0])return keys[1]
    if(t>=keys[last])return keys[last+1]
    const slope=i=>{
      if(!i||i===last)return 0
      const a=(keys[i+1]-keys[i-1])/(keys[i]-keys[i-2])
      const b=(keys[i+3]-keys[i+1])/(keys[i+2]-keys[i])
      return a*b<=0?0:2*a*b/(a+b)
    }
    let i=0
    while(t>keys[i+2])i+=2
    const span=keys[i+2]-keys[i],v=(t-keys[i])/span
    return mix(keys[i+1],keys[i+3],smooth(v))+span*v*(1-v)*((1-v)*slope(i)-v*slope(i+2))
  }
  const clips={
    // Dip, lift, two sweeps, tuck the wrist, then land. The smaller second
    // sweep resolves the gesture instead of running a repeating oscillator.
    hand:[0,0,.14,0,.23,.18,.4,.91,.5,1,1.46,1,1.64,.94,1.92,.09,2.02,0],
    fan:[0,0,.34,.18,.51,1,.78,-1,1.06,.78,1.31,-.64,1.52,.39,1.76,0],
    weight:[0,0,.13,-.22,.38,1,.59,.86,1.53,.84,1.97,-.08,2.23,0],
    waveBob:[0,0,.14,10,.42,-13,.65,-7,1.04,-10,1.47,-7,1.94,7,2.1,-1,2.25,0],
    // Accents of the laugh, separated by an intake of breath.
    laugh:[0,0,.12,-.47,.29,1,.46,.18,.61,.73,.83,0,1.11,.96,1.3,.28,1.46,.63,1.71,-.2,2.05,0],
    pedal:[0,0,.065,.14,.17,1,.23,.96,.4,.15,.46,0],
    // One paw strokes the muzzle, then goes up over the ear and down the cheek.
    wash:[0,0,.14,0,.45,.96,.56,1,1.95,1,2.25,.04,2.37,0],
    sweep:[0,0,.82,0,1.14,1,1.49,.24,1.71,.84,2,.05,2.25,0],
    reach:[0,0,.18,0,.38,.28,.67,.99,1.33,1,1.6,.87,2.12,0],
    bow:[0,0,.18,-.18,.72,.74,1.19,1,1.62,.73,1.96,-.2,2.33,0],
    sink:[0,0,.11,.8,.22,1,.35,.82,.49,0,.61,-.32,.73,-.24,.84,0]
  }
  const lengths={type:2.45,wave:2.32,stretch:2.51,tickle:2.34,pat:2.1,knead:3.72,wash:2.62}
  const idleSequence=['wave','wash','knead','wash']
  class Motion {
    constructor(){
      this.gaze={x:0,y:0,near:0}; this.target={...this.gaze}
      this.paws=[238,366].map(x=>({x,y:415,press:0,lift:0,twist:0,travel:1,goal:'rest',pads:0,load:0,extend:0}))
      this.feet=[-1,1].map(side=>({x:302+side*126,y:400,roll:0,kick:0}))
      this.held=new Map();this.active=new Map();this.leftRight=[0,0]
      this.buttons=0;this.mouseUntil=0;this.wheel=0;this.idleSince=0;this.petting=false
      this.manualNap=false;this.sleep=0;this.dream=0;this.pat=0;this.wake=-5;this.change=-5
      this.tip=null;this.blinkAt=2.8;this.closed=0;this.t=0;this.dx=0;this.dy=0
      this.lookX=0;this.lookY=0;this.lean=0;this.turn=0;this.nod=0;this.nodV=0;this.sway=0
      this.phase=0;this.tailClock=0;this.tailEnergy=0;this.breath=0;this.ears=[0,0]
      this.lastHit=-5;this.hitSide=0;this.energy=0;this.burst=-5;this.giggle=0
      this.wave=0;this.stretch=0;this.waveTurn=0;this.kicks=0;this.yawn=0
      this.hop=0;this.hip=0;this.demo=null;this.lastMouse=-5;this.earAt=1.7
      this.startle=0;this.wink=0;this.patSince=null;this._nextIdle=7.2
      this.doze=0;this.laugh=0;this.bow=0;this.pressure=0
      this.wash=0;this.sweep=0;this.lick=0;this.knead=0;this.content=0
      this.weight=0;this.waveBob=0;this.keyDepth=new Map()
      this.idleIndex=0;this.automatic=null;this.earSide=0;this.blinks=0
      this.cursorAt=-10;this.chase=0;this.wakePhase=-10;this.burstPhase=-10
    }
    touch(t){
      this.idleSince=t;this.manualNap=false;this._nextIdle=7.2;this.automatic=null
      if(this.sleep>.3 && t-this.wake>1){this.wake=t;this.wakePhase=this.phase}
    }
    clear(){
      this.held.clear();this.active.clear();this.leftRight=[0,0];this.buttons=0
      this.tip=null;this.petting=false;this.demo=null;this.automatic=null;this.keyDepth.clear()
      for(const p of this.paws)p.last=null
    }
    play(name,t){
      this.clear();this.touch(t);this.mouseUntil=0;this.burst=-5;this.burstPhase=-10;this.energy=0
      if(name!=='wake')this.wakePhase=-10
      if(name==='nap'){
        this.manualNap=true
        this.idleSince=t-1
      }else if(name!=='wake'){
        this.demo={name,start:t,elapsed:0,step:-1}
      }
    }
    key(code,down,t,privacy){
      const anonymous=code==='L'||code==='R'
      const k=anonymous?null:keyFor(code)
      if(!k&&!anonymous)return
      const side=anonymous?Number(code==='R'):k.side
      const id=anonymous||privacy?(side?'R':'L'):code
      if(!down){this.held.delete(id);return}
      this.touch(t)
      if(!this.held.has(id)){
        this.energy=clamp(this.energy*Math.exp(-Math.max(t-this.lastHit,0)*1.62)+.29)
        if(this.energy>.84 && t-this.burst>2.4){this.burst=t;this.burstPhase=this.phase}
        this.lastHit=t;this.hitSide=side?1:-1
      }
      const entry={side,key:privacy?null:k,time:t}
      this.held.delete(id);this.held.set(id,entry)
      if(!privacy&&k){this.active.set(k,t+.16);this.tip={text:label(code),time:t,side}}
      this.leftRight[side]=t+.16
      this.paws[side].last=entry
    }
    mouse(t,x,y,buttons=0,wheel=0,nearPet=false){
      this.touch(t)
      if((buttons&&!this.buttons)||Math.abs(wheel)>0)this.lastMouse=t
      this.buttons=buttons;this.cursorAt=t;this.mouseUntil=nearPet?t:t+1.55
      const d=Math.hypot(x,y)
      this.target={x:x/Math.max(155,d),y:y/Math.max(180,d),near:clamp(1-d/300)}
      this.dx=clamp(x/350,-1,1)*10;this.dy=clamp(y/350,-1,1)*7
      if(wheel)this.wheel=clamp(this.wheel+Math.sign(wheel)*1.5,-3,3)
    }
    // Demonstrations only drive this local pose. No system events are emitted.
    preview(t,dt,rate,s){
      const d=this.demo
      if(!d)return
      d.elapsed+=dt*rate
      const u=d.elapsed
      this.touch(t)
      if(d.name==='type'){
        const sample=['KeyA','KeyL','KeyS','KeyJ','KeyD','KeyK','KeyE','KeyI','KeyF','KeyM','Space']
        const step=Math.floor(u/.155)
        if(step!==d.step&&step<sample.length){
          d.step=step
          this.key(sample[step],true,t,s.privacy);this.key(sample[step],false,t,s.privacy)
        }
      }
      if(u>(lengths[d.name]||2.3))this.demo=null
    }
    update(t,s) {
      // Substep a delayed frame. Hand contacts, ear drag and weight transfer
      // must stay in order on 24 Hz displays and after the panel was hidden.
      const dt=clamp(t-this.t,0,.10)
      const steps=Math.max(1,Math.ceil(dt*100-1e-7))
      for(let n=steps-1;n>=0;n--)this.step(t-n*dt/steps,dt/steps,s)
    }
    step(t,dt,s) {
      this.t=t
      const rate=s.tempo/100,beat=dt*rate
      this.phase+=beat
      const phase=this.phase
      this.preview(t,dt,rate,s)
      const held=Array.from(this.held.values())
      if(this.buttons||this.petting||held.length)this.touch(t)
      const idle=t-this.idleSince
      const asleep=this.manualNap||s.idle>0&&idle>=s.idle
      const dozing=s.idle>0&&idle>=Math.min(16,s.idle*.5)&&!asleep
      this.sleep=approach(this.sleep,+asleep,dt,asleep?3.3:13)
      this.dream=approach(this.dream,+dozing,dt,4)
      spring(this,'doze',this.sleep,dt,11)
      const awake=1-this.sleep
      const wake=phase-this.wakePhase
      if(!s.idleMoves||asleep)this.automatic=null
      if(this.automatic&&phase-this.automatic.start>lengths[this.automatic.name])this.automatic=null
      if(!this.demo&&!this.automatic&&s.idleMoves&&!asleep&&idle>=this._nextIdle){
        const name=idleSequence[this.idleIndex%idleSequence.length]
        if(!s.idle||idle+lengths[name]/rate+1.8<s.idle){
          this.automatic={name,start:phase}
          this.idleIndex++
        }
        this._nextIdle=idle+(12+[2.6,6.2,3,7.5][this.idleIndex%4])/rate
      }
      const action=this.demo?.name||this.automatic?.name
      const u=this.demo?.elapsed??(this.automatic?phase-this.automatic.start:0)
      const age=name=>action===name?u:-10
      const w=age('wave'),laugh=age('tickle'),wash=age('wash'),knead=age('knead')
      const love=this.petting||action==='pat'&&u<1.77
      if(!love)this.patSince=null
      else if(this.patSince===null)this.patSince=phase
      const patTime=this.patSince===null?-10:phase-this.patSince
      this.pat=approach(this.pat,+love,dt,11)
      this.wheel=approach(this.wheel,0,dt,6)
      const hit=t-this.lastHit,energy=this.energy*Math.exp(-1.62*hit)
      const party=phase-this.burstPhase
      const reaction=Math.max(laugh,patTime-.61)
      const ease=(key,target,speed=36)=>spring(this,key,target*awake,beat,speed)
      ease('giggle',envelope(reaction,.095,.15,1.26,.44))
      ease('laugh',track(reaction,clips.laugh))
      ease('wave',track(w,clips.hand),w<0?15:41)
      ease('waveTurn',track(w,clips.fan),43)
      ease('weight',track(w,clips.weight))
      ease('waveBob',track(w,clips.waveBob))
      ease('wash',track(wash,clips.wash),wash<0?15:36)
      ease('sweep',track(wash,clips.sweep))
      ease('lick',Math.max(envelope(wash,.48,.08,.02,.115),envelope(wash,.72,.07,.01,.11)))
      ease('knead',envelope(knead,0,.31,2.76,.5))
      const stretch=Math.max(age('stretch'),wake<1.76&&!action&&!held.length?wake*1.43:-10)
      ease('stretch',track(stretch,clips.reach))
      ease('bow',track(stretch,clips.bow))
      const beforeSleep=s.idle>0&&!this.manualNap?envelope(idle,s.idle-2.15,.46,.66,.75):0
      ease('yawn',Math.max(envelope(stretch,.32,.43,.36,.64),beforeSleep),19)
      ease('startle',Math.max(envelope(wake,0,.08,.1,.3),envelope(t-this.lastMouse,0,.045,.04,.23),
        envelope(laugh,0,.05,.06,.12)),31)
      ease('wink',envelope(w,.57,.095,.155,.23))
      this.content=Math.max(this.knead*.72,this.wash*.52)
      this.breath=Math.sin(phase*2.09)*2.7+Math.sin(phase*1.045+.54)*.65
      this.tailClock+=beat*(1.47+energy*.99+this.pat*.75)*(.36+awake*.64)
      this.tailEnergy=approach(this.tailEnergy,(s.swing/65)*awake*(1+.19*energy+.12*this.pat),dt,5.5)
      const blinkProgress=(phase-this.blinkAt)/.215
      const blink=envelope(blinkProgress,0,.29,.13,.58)
      if(blinkProgress>=1)this.blinkAt=phase+[3.25,4.87,2.86,.17,4.22][this.blinks++%5]
      const shut=Math.max(this.pat,this.giggle,this.knead*.97,this.wash*.89,this.yawn)
      this.closed=Math.max(this.sleep,shut,blink)
      const look=s.idleMoves&&!action?envelope(idle,3.1,.24,1.37,.46)*awake:0
      const tracking=s.follow&&!action?(1-this.dream)*(1-smooth((t-this.cursorAt-1.4)/1.35)):0
      const focus=envelope(hit,0,.065,.16,.35)*awake*(this.buttons?0:1)
      const gx=mix(this.target.x*tracking,.77,look)*(1-.8*focus)
      const gy=mix(this.target.y*tracking,-.56,look)
      this.gaze.x=approach(this.gaze.x,(gx+.43*envelope(w,.05,.12,.13,.2)-this.wash*.44)*awake,dt,23)
      this.gaze.y=approach(this.gaze.y,mix(gy,.74,focus)*awake,dt,22)
      this.gaze.near=approach(this.gaze.near,this.target.near*tracking*awake,dt,15)
      spring(this,'lookX',this.gaze.x,dt,12)
      spring(this,'lookY',this.gaze.y,dt,12)
      if(phase>this.earAt+.62){this.earAt=phase+[3.24,2.56,5.13][this.earSide%3];this.earSide++}
      for(let i=0;i<2;i++){
        const flick=s.idleMoves?envelope(phase-this.earAt,i===this.earSide%2?0:.18,.066,.024,.23):0
        spring(this.ears,i,awake*(flick-.42*this.startle+.5*this.giggle+this.pat*.47
          +.56*this.sweep*(1-i)+.27*this.wave*i+.19*envelope(hit,(i?1:-1)===this.hitSide?0:.09,.04,0,.16))
          +clamp(this.nodV*.002,-.23,.23),beat,29)
      }
      for(const [k,until] of this.active)if(t>=until)this.active.delete(k)
      if(this.tip&&(t-this.tip.time>.68||s.privacy||!s.keyHints))this.tip=null
      this.lit=new Set([...this.active.keys(),...held.map(h=>h.key).filter(Boolean)])
      const hands=this.paws.map((p,i)=>{
        const current=held.filter(h=>h.side===i).pop(),last=p.last
        if(this.leftRight[i]>t&&last&&(!current||last.time>current.time))return last
        if(!current)p.last=null
        return current
      })
      const mouse=(t<this.mouseUntil||this.buttons)&&!asleep&&!love&&!action&&this.stretch<.1
      // A moving pointer can relinquish the left paw. A held mouse button
      // cannot. In that case allow only a short reach across the body.
      if(this.buttons&&mouse&&hands[0]&&!hands[1]&&!s.privacy){hands[1]=hands[0];hands[0]=null}
      const usingMouse=mouse&&!hands[0]&&(hit>.38||this.buttons||hands[1]?.side===1)
      spring(this,'chase',+!!usingMouse,dt,21)
      this.mx=approach(this.mx??88,88+this.dx*.77,dt,12)
      this.my=approach(this.my??457,457+this.dy*.83,dt,12)
      this.paws.forEach((p,i)=>{
        const entry=hands[i],side=i?1:-1
        let x=mix(i?366:238,302+side*40,this.doze),y=415+this.doze*2
        let press=0,goal='rest'
        if(s.style==='classic')y-=59+10*Math.sin(phase*1.75+i*2)-this.sleep*54
        if(entry){
          const pos=entry.key?keyCenter(entry.key):{x:i?417:223,y:466}
          x=entry.side===i?pos.x:Math.max(pos.x,251)
          y=pos.y-12;press=1;goal=entry.time
        }else if(usingMouse&&i===0){
          x=this.mx+2;y=this.my-14+(this.buttons?5:0);press=+!!this.buttons;goal='mouse'
        }
        this.movePaw(p,x,y,press,goal,dt,rate,s.lift/65)
        if(entry?.key)this.keyDepth.set(entry.key,p.press)
        this.posePaw(p,i,beat,knead,stretch)
      })
      for(const [k,d] of this.keyDepth)if(!hands.some(h=>h?.key===k)){
        const v=d*Math.exp(-dt*29)
        if(v<.01)this.keyDepth.delete(k)
        else this.keyDepth.set(k,v)
      }
      this.balance(dt,beat,s,party,reaction,energy)
    }
    posePaw(p,i,beat,knead,stretch){
      const side=i?1:-1,w=i?this.wave:0,wash=i?0:this.wash
      const turn=this.waveTurn,sweep=this.sweep
      // Offsetting the two presses by half a beat leaves one paw supporting
      // the kitten while the other is airborne.
      const cycle=Math.max(knead-.12,0)+i*.42
      const pump=track(cycle%.84,clips.sink)*envelope(knead,.12,.3,2.47,.44)
      spring(p,'load',pump,beat,46)
      spring(p,'extend',track(stretch-.085*i,clips.reach),beat,34)
      let x=p.baseX,y=p.baseY
      const forward=p.extend
      x=mix(x,302+side*99,forward)+side*9*4*forward*(1-forward)
      y=mix(y,476,forward)-Math.sin(Math.PI*forward)*11
      x+=side*(14*this.knead+5*p.load)
      y+=this.knead*5+p.load*(p.load<0?77:21)
      // Laugh: tuck both paws towards the chest, then relax one at a time.
      x=mix(x,302+side*(48+9*this.laugh),this.giggle)
      y=mix(y,359-14*this.laugh+side*5*this.laugh,this.giggle)
      if(i){
        x=mix(x,443+turn*29,w)+38*(4*w*(1-w))
        y=mix(y,234+turn*8+turn*turn*7,w)-6*Math.sin(Math.PI*w)
      }else{
        x=mix(x,253-79*sweep,wash)-45*(4*wash*(1-wash))
        y=mix(y,291-100*sweep,wash)-12*Math.sin(Math.PI*wash)
      }
      p.x=x;p.y=y
      p.twist=w*(.13+turn*.62)-wash*(.28+sweep*.34)+side*(forward*.12+this.giggle*.22)
      p.pads=clamp(smooth((w-.39)/.5)+.46*this.giggle)
      p.squash=Math.max(p.press,clamp(p.load),.51*forward)
    }
    balance(dt,beat,s,party,reaction,energy){
      const [left,right]=this.paws
      // Adjacent keys are narrower than two mittens. Keep both key centres
      // under a toe without letting the front paws pass through one another.
      const spread=clamp((58-(right.x-left.x))*.5,0,24)*clamp(1-Math.abs(right.y-left.y)/58)
      left.x-=spread;right.x+=spread
      const load=right.load-left.load
      const pedal=(t,start)=>track(t-start,clips.pedal)
      let maxKick=0
      this.feet.forEach((foot,i)=>{
        const side=i?1:-1
        // Short, distinct impulses. Keep the heel on the ground in between.
        const typing=pedal(party,.03+.29*i)*.76
        const tickle=Math.max(pedal(reaction,.09+.3*i),pedal(reaction,.85+.32*i)*.89)
        const target=Math.max(tickle,typing)*(s.kick/100)*(1-this.sleep)
        maxKick=Math.max(maxKick,target)
        spring(foot,'kick',target,beat,43)
        spring(foot,'roll',side*(.37-.35*foot.kick-.15*this.sleep),beat,27)
        const f=foot.kick
        const lift=f*(1.1-.1*f)
        foot.x=302+side*(132+lift*20-6*this.sleep)
        foot.y=398-44*lift+this.sleep*4
      })
      this.kicks=Math.max(maxKick,this.giggle*s.kick/88,this.feet[0].kick,this.feet[1].kick)
      const counter=this.feet[0].kick-this.feet[1].kick
      const shift=clamp((left.baseX+right.baseX-604)*.18,-34,30)
      const contact=right.press-left.press
      const typing=energy*(1-this.sleep)
      const tilt=this.weight*(-.14)+.049*this.waveTurn-.125*this.wash+.28*this.sweep
      spring(this,'hip',counter*7-this.weight*6+load*3,beat,18)
      spring(this,'hop',this.laugh*13+this.kicks*3,beat,24)
      spring(this,'lean',shift-20*this.chase-24*this.weight+load*12-12*this.wash-13*this.sweep
        +counter*6+this.lookX*5+contact*5,dt,17)
      spring(this,'turn',tilt+load*.065+contact*.052+counter*.105+this.lookX*.046,beat,17)
      const press=Math.max(left.press,right.press)
      spring(this,'pressure',Math.max(press,left.load,right.load),beat,24)
      spring(this,'nod',typing*11+this.pressure*7+this.waveBob+this.bow*48-this.startle*11+this.wash*12
        +this.knead*12+this.chase*9-this.sweep*20,beat,21)
      this.sway=Math.sin(this.phase*1.18)*1.8*(1-this.sleep)
    }
    movePaw(p,x,y,press,goal,dt,rate,amplitude){
      const key=typeof goal==='number'
      const oldX=p.baseX??p.x,oldY=p.baseY??p.y
      if(p.goal!==goal){
        p.fromX=oldX;p.fromY=oldY
        p.travel=0;p.goal=goal
        const distance=Math.hypot(x-p.fromX,y-p.fromY)
        p.arc=amplitude*(key?12+Math.min(distance*.122,14):Math.min(31,10+distance*.13))
        p.duration=key?clamp((.092+distance*.00019)/rate,.078,.132):
          (goal==='mouse'?(this.buttons ? .226 : .29):distance>115?.33:.205)/rate
        // A new key can arrive halfway through a release. Keep the incoming
        // tangent instead of braking to zero and restarting at the wrist.
        p.tangentX=clamp((p.vx||0)*p.duration,-100,100)
        p.tangentY=clamp((p.vy||0)*p.duration,-64,64)
      }
      p.travel=clamp(p.travel+dt/(p.duration||1))
      const u=p.travel,curve=smooth(u)
      const liftPhase=u+.43*u*(1-u),carry=u*(1-u)**2
      p.lift=(p.arc||0)*16*(liftPhase*(1-liftPhase))**2
      p.baseX=mix(p.fromX??x,x,curve)+carry*(p.tangentX||0)
      p.baseY=Math.max(345,mix(p.fromY??y,y,curve)+carry*(p.tangentY||0)-p.lift)
      if(dt>0){p.vx=(p.baseX-oldX)/dt;p.vy=(p.baseY-oldY)/dt}
      const contact=smooth((u-.71)/.29)
      p.press=approach(p.press,press*contact,dt,56)
    }
  }
  function keyCenter(k){
    const unit=(366+k.y*8)/15
    return {x:324+(k.x+k.w/2-7.5)*unit,y:436+15.6*k.y,w:unit*k.w}
  }
  return {coats,extras,moods,motionDefaults,plushColors,defaultLook,defaults,presets,colorKeys,toggle,settings,look,Motion,clamp,keys,keyFor,label,keyCenter}
})()
