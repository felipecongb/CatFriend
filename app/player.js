;(() => {
  const {native,pet,post}=Host
  const {settings,Motion,painter,keyCenter,keys}=CatFriend
  const canvas=document.querySelector('#cat'), c=canvas.getContext('2d')
  const now=()=>performance.now()/1000
  const m=new Motion()
  let config
  try {
    if(!native) config=JSON.parse(localStorage.getItem('catfriend.appearance')??localStorage.getItem('little.appearance'))
  } catch {}
  const s=settings(config)
  m.idleSince=now()
  let draw=painter(c), lastFrame=-1, changed=true
  let wakeAfter=0, timer, paused=false
  function toast(message){
    const el=document.querySelector('.toast')
    el.textContent=message; el.classList.add('show')
    clearTimeout(timer); timer=setTimeout(()=>el.classList.remove('show'),2100)
  }
  function apply(next) {
    if(next.privacy!==s.privacy||next.input!==s.input)m.clear()
    Object.assign(s,settings(next))
    if(pet)document.body.style.background=s.green?'#00ff00':'transparent'
    changed=true
    CatFriend.renderUI?.()
  }
  function save(change,animate=false) {
    apply({...s,...change})
    if(animate)m.change=now()
    if(native)post('save',s)
    else try{localStorage.setItem('catfriend.appearance',JSON.stringify(s))}catch{toast('O navegador não permitiu salvar o visual.');return}
    CatFriend.didSave?.()
  }
  function resize(){
    const scale=Math.max(.15,Math.min(2.5,canvas.clientWidth/640*(window.devicePixelRatio||1)))
    canvas.width=Math.round(640*scale);canvas.height=Math.round(550*scale)
    c.setTransform(canvas.width/640,0,0,canvas.height/550,0,0)
    draw=painter(c); changed=true
    paint()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  let pendingFrame=0
  function frame(){
    cancelAnimationFrame(pendingFrame)
    if(paused)return
    pendingFrame=requestAnimationFrame(frame)
    paint()
  }
  function paint(){
    if(paused)return
    const t=now(),idle=t-m.idleSince
    const moving=m.demo||m.automatic||m.petting||
      Math.max(m.wave,m.giggle,m.stretch,m.kicks,m.yawn,m.knead,m.wash)>.005
    const rate=s.quality==='eco'?24:s.quality==='smooth'?60:idle>2.5&&!moving?30:60
    if(!changed&&t-lastFrame<1/rate-.002)return
    lastFrame=t; changed=false
    m.update(t,s)
    c.clearRect(0,0,640,550)
    draw.scene(s,m,pet)
    if(!pet){
      CatFriend.updateActions?.(m)
      for(const el of document.querySelectorAll('[data-key]')){
        el.classList.toggle('down',!s.privacy&&m.lit.has(CatFriend.keyFor(el.dataset.key)))
      }
    }
  }
  function point(e) {
    const b=canvas.getBoundingClientRect()
    return {x:(e.clientX-b.x)*640/b.width,y:(e.clientY-b.y)*550/b.height}
  }
  function overHead(x,y){
    const h=m.head||{x:302,y:219}
    const radius=s.style==='classic'?94:s.style==='plush'?142:136
    return ((x-h.x)/radius)**2+((y-h.y)/(radius*.81))**2<1 || (Math.abs(x-h.x)<radius*.82&&y>h.y-(s.extras.includes('hat')?183:102)&&y<h.y)
  }
  function reaction(x,y){
    if(s.style!=='plush')return
    if(m.feet.some(f=>Math.hypot(x-f.x,y-f.y)<32))return 'tickle'
    if(m.tailTip&&Math.hypot(x-m.tailTip.x,y-m.tailTip.y)<32)return 'wave'
    if(pet||y<424){
      const front=m.paws.findIndex(p=>Math.hypot(x-p.x,y-p.y)<29)
      if(front!==-1)return front?'knead':'wash'
    }
  }
  function move(x,y,buttons,wheel=0) {
    if(now()<wakeAfter||m.demo)return
    // While the user reaches for the kitten, keep the target paw in place.
    const close=s.style==='plush'&&x>129&&x<596&&y>49&&y<435
    m.mouse(now(),x-302,y-217,close?0:buttons,wheel,close)
  }
  function key(code,down) {
    if(down){wakeAfter=0;m.demo=null}
    m.key(code,down,now(),s.privacy)
    changed=true
  }
  function perform(name){
    const t=now()
    m.play(name,t)
    wakeAfter=name==='nap'?t+.74:0
    changed=true
  }
  const nap=()=>perform('nap')
  const tapped=new Map()
  function release(e){
    const id=e.pointerId,action=tapped.get(id)
    if(action==='pat'){m.petting=false;m.touch(now())}
    else if(action==='drag')post('dragEnd')
    else if(action)key(action,false)
    tapped.delete(id)
    m.buttons=e.buttons||0
  }
  function press(e,action){
    e.currentTarget.setPointerCapture?.(e.pointerId)
    tapped.set(e.pointerId,action)
    if(action==='pat'){m.touch(now());m.petting=true}
    else if(action==='drag')post('drag')
    else key(action,true)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return
    const {x,y}=point(e)
    if(overHead(x,y)){m.demo=null;press(e,'pat');return}
    const name=reaction(x,y)
    if(name){perform(name);return}
    if(pet){press(e,'drag');return}
    const hit=keys.find(k=>{
      const q=keyCenter(k)
      return Math.abs(x-q.x)<q.w*.5&&Math.abs(y-q.y)<8
    })
    if(hit)press(e,hit.code)
  })
  for(const el of document.querySelectorAll('[data-key]')){
    el.addEventListener('pointerdown',e=>{if(!e.button)press(e,el.dataset.key)})
    el.addEventListener('click',e=>{if(e.detail===0){key(el.dataset.key,true);key(el.dataset.key,false)}})
  }
  window.addEventListener('pointerdown',e=>{
    if(e.target.closest('dialog,.panel,header,.reactions,.keycaps'))return
    const p=point(e);wakeAfter=0;move(p.x,p.y,e.buttons)
  })
  window.addEventListener('pointermove',e=>{
    if(e.target.closest('dialog,.panel,header,.reactions,.keycaps'))return
    const p=point(e)
    if(e.target===canvas)canvas.style.cursor=overHead(p.x,p.y)||reaction(p.x,p.y)?'pointer':pet?'grab':p.y>420&&p.y<520?'pointer':'default'
    move(p.x,p.y,e.buttons)
  })
  window.addEventListener('wheel',e=>{
    if(e.target.closest('dialog,.panel,header,.reactions,.keycaps'))return
    const p=point(e);move(p.x,p.y,e.buttons,e.deltaY)
  },{passive:true})
  window.addEventListener('pointerup',release)
  window.addEventListener('pointercancel',release)
  window.addEventListener('lostpointercapture',e=>{if(tapped.has(e.pointerId))release(e)})
  window.addEventListener('blur',()=>{if(!pet){tapped.clear();m.clear()}})
  canvas.addEventListener('dblclick',e=>{
    if(pet&&window.webkit?.messageHandlers?.catfriend){
      e.preventDefault();post('dragEnd');post('panel')
    }
  })
  window.addEventListener('contextmenu',e=>{
    if(pet){e.preventDefault();post('menu')}
    else if(e.target===canvas){e.preventDefault();CatFriend.openPanel('settings')}
  })
  window.addEventListener('keydown',e=>{
    if(pet||e.target.closest('dialog,input,select,textarea,[contenteditable]'))return
    if(e.target.closest('button')&&['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.code))return
    if(!native&&e.altKey&&(e.ctrlKey||e.metaKey)&&e.code==='KeyP'){
      e.preventDefault()
      if(!e.repeat){save({privacy:!s.privacy});toast('Modo privado '+(s.privacy?'ativado':'desativado'))}
      return
    }
    if(!e.repeat)key(e.code,true)
  })
  window.addEventListener('keyup',e=>{if(!pet)key(e.code,false)})
  Host.receive=(type,v)=>{
    switch(type){
      case 'paint':paint();break
      case 'prefs':apply(v);paint();break
      case 'key':key(typeof v[0]==='number'?keys[v[0]].code:v[0],v[1]);break
      case 'mouse':move(...v);break
      case 'clear':m.clear();break
      case 'nap':nap();break
      case 'permission':document.querySelector('#permission').textContent=v;break
      case 'settings':CatFriend.openPanel?.('settings');break
      case 'motion':CatFriend.openPanel?.('motion');break
      case 'pause':
        if(paused===v)break
        paused=v;m.clear();m.touch(now())
        if(!v)frame()
        break
    }
  }
  if(native)window.chrome?.webview?.addEventListener('message',e=>Host.receive(e.data[0],e.data[1]))
  Object.assign(CatFriend,{s,m,save,toast,nap,perform,apply})
  frame()
  if(pet){
    const visibility=()=>post('visibility',document.hidden)
    document.addEventListener('visibilitychange',visibility)
    post('ready'); visibility()
  }
})()
