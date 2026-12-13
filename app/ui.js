;(() => {
  if(Host.pet)return
  const {native,post}=Host
  const {s,m,coats,extras,defaultLook,colorKeys,look,presets,thumbnail,save,toast}=CatFriend
  const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
  const icons={
    bread:'<path d="M4 19.5C.5 18 1 12 6 7s11.5-6 15-2.6c3.5 3.5-1 12.4-8 15.2-3.5 1.4-6.4 1.3-9-.1ZM5 8.5q3-1 4.6 2.8M9.1 5q3.5-.3 4.7 3.4m.1-5.3q3.2.3 4 3.3" stroke-width="1.8"/>',
    wash:'<path d="M16.5 15.6A6.5 6.5 0 1 1 4 13c.6-1.2 3.5-5.6 6-9 1.4 2 4.8 6.9 5.8 8.5m-9.2 2a3.2 3.2 0 0 0 2.8 3.1M19 2v6m-3-3h6m-3 12v4m-2-2h4" stroke-width="1.9"/>',
    motion:'<path d="M2 13h3l3-8 5 15 3-10 2 3h4"/>',
    wave:'<path d="M9.8 14.5 4.4 8.8a1.6 1.6 0 0 1 2.3-2.2l5.2 5.3L6.7 5.7a1.5 1.5 0 1 1 2.4-1.9l5.3 6.4-3.2-4.4a1.5 1.5 0 0 1 2.4-1.7L19 11q4 5-1 9-4 4-9 0l-5.4-4.4a1.65 1.65 0 0 1 1.9-2.7l3.1 2M18 2q3 1 4 5M2 18q1 3 4 4" stroke-width="1.65"/>',
    paw:'<ellipse cx="5" cy="10" rx="1.8" ry="2.4"/><ellipse cx="10" cy="6" rx="1.8" ry="2.4"/><ellipse cx="15.5" cy="6" rx="1.8" ry="2.4"/><ellipse cx="20" cy="10" rx="1.8" ry="2.4"/><path d="M6.4 16.1c-2.4 3.8 1 5.8 4.6 4.4q1-.4 2 0c3.6 1.4 7-.6 4.6-4.4-3.6-5.7-7.6-5.7-11.2 0Z"/>',
    stretch:'<path d="m4 4 5 5m6 6 5 5M4 10V4h6m10 10v6h-6M14 4h6v6M4 14v6h6m5-11 5-5M4 20l5-5"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9a2.6 2.6 0 1 1 4.4 2c-1 .9-1.9 1-1.9 2.2 M12 16.8h.01"/>',
    gear:'<path d="m9.8 3 .6-1h3.2l.6 1 .5 1.8 2 .9 1.9-.8 2.2 2.2-.8 2 .9 2 1.8.5v3l-1.8.5-.9 2 .8 1.9-2.2 2.2-1.9-.8-2 .8-.6 1.8h-3.2l-.6-1.8-2-.8-1.9.8-2.2-2.2.8-1.9-.9-2-1.8-.5v-3l1.8-.5.9-2-.8-2 2.2-2.2 1.9.8 2-.9Z" transform="translate(-.5 -1) scale(1 .99)"/><circle cx="12" cy="12" r="3.4"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/>',
    dice:'<g transform="rotate(14 12 12)"><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4"/><path stroke-width="3" d="M8.2 8.2h.01M15.8 8.2h.01M12 12h.01M8.2 15.8h.01M15.8 15.8h.01"/></g>',
    reset:'<path d="M3 4v6h6 M4 9a8.5 8.5 0 1 1 .6 7"/>',
    right:'<path d="m9 5 7 7-7 7"/>',
    palette:'<path d="M12 2a10 10 0 1 0 0 20c2 0 3-1.4 2-3.2-1.1-2 .2-3.8 2.2-3.8h2.1c2.5 0 3.7-1.6 3.7-4C22 6 17.3 2 12 2Z"/><path stroke-width="3" d="M7 14h.01M8 9h.01M13 7h.01M17.5 10h.01"/>',
    mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
    key:'<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 15.3h8"/>',
    moon:'<path d="M20.5 14.4A9 9 0 0 1 9.6 3.5a9 9 0 1 0 10.9 10.9Z M17 3v5m-2.5-2.5h5"/>',
    heart:'<path d="M20 5.4c-2.4-2.3-6-2.1-8 1-2-3.1-5.6-3.3-8-1C-1 10.3 5 16.2 12 21c7-4.8 13-10.7 8-15.6Z"/>',
    x:'<path d="m6 6 12 12M18 6 6 18"/>',
    move:'<path d="M12 2v20 M2 12h20 M9 5l3-3 3 3 M9 19l3 3 3-3 M5 9l-3 3 3 3 M19 9l3 3-3 3"/>',
    windows:'<path stroke="none" fill="currentColor" d="M2 3.7 10.5 2.5V11H2ZM12 2.3 22 1V11H12ZM2 12.5H10.5V21L2 19.8ZM12 12.5H22V22.5L12 21.2Z"/>',
    apple:'<path stroke="none" fill="currentColor" d="M16.8 1c.1 1.4-.6 2.8-1.4 3.6-.9.9-2.1 1.6-3.6 1.5 0-1.3.6-2.7 1.5-3.5.9-1 2.3-1.6 3.5-1.6ZM21 17q-1 3.2-3.6 5.2c-1.5 1.2-3.4-.5-5.3-.5-1.8 0-3.3 1.6-5 .5-4-3.2-6-11-2-14.4 2-1.7 4.3-1.4 6.9-.3 2.4-.8 5.5-2.2 8.2 1.2-3.6 2.2-3.1 6.9.8 8.3Z"/>',
    hide:'<path d="m5 9 7 7 7-7"/>'
  }
  const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>'
  const shortcut=window.webkit?.messageHandlers?.catfriend?'⌘ ⌥ ':'Ctrl + Alt + '
  $('.privacy-key').textContent=shortcut+'P'
  $('.lock-key').textContent=shortcut+'L'
  if(native){
    const btn=$('#getApp')
    btn.removeAttribute('data-modal')
    btn.innerHTML='<i data-icon="hide"></i>Só o gato'
    btn.onclick=()=>post('hide')
  }
  all('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon))
  thumbnail($('#logo'),'head',0)
  function element(type,parent,text) {
    const el=document.createElement(type)
    parent.append(el)
    if(text!==undefined)el.textContent=text
    return el
  }
  function thumb(parent,kind,id,s){
    const pic=element('canvas',parent)
    pic.width=pic.height=156;pic.setAttribute('aria-hidden','true')
    thumbnail(pic,kind,id,s)
  }
  function option(parent,name,click){
    const b=element('button',parent)
    b.setAttribute('aria-label',name)
    b.onclick=click
    return b
  }
  function selectCoat(i){
    const {fur,mark,bib,eyes}=coats[i]
    return {coat:i,fur,mark,bib,eyes}
  }
  const coatButtons=coats.map(({name},i)=>{
    const b=option($('#coats'),name,()=>save(selectCoat(i),true))
    thumb(b,'head',i)
    return b
  })
  const extraButtons=extras.map(({id,name})=>{
    const b=option($('#extras'),name,()=>save({extras:CatFriend.toggle(s.extras,id)},true))
    b.dataset.item=id
    thumb(b,'item',id)
    return b
  })
  const plushButtons=CatFriend.plushColors.map(look=>{
    const b=option($('#plushLooks'),look.name,()=>save(look,true))
    thumb(b,'preset',look.coat,look)
    b.append(look.name)
    return b
  })
  const clearButton=$('#clear'),accessoryHeading=clearButton.parentElement
  $('#clear').onclick=()=>save({extras:[]},true)
  $('#restore').onclick=()=>{save({...defaultLook,style:'plush',texture:true},true);toast('Visual original restaurado')}
  $('#shuffle').onclick=()=>{
    const i=(s.coat+1+Math.floor(Math.random()*(coats.length-1)))%coats.length
    const extrasActive=extras.filter(({id})=>(s.style==='plush'||!['sprout','phones','pocket'].includes(id))&&Math.random()<.36).reduce((a,e)=>CatFriend.toggle(a,e.id),[])
    save({...selectCoat(i),...presets[Math.floor(Math.random()*presets.length)],extras:extrasActive},true)
  }
  const flakes=$('#flakes')
  for(let i=0;i<68;i++){
    const flake=element('span',flakes).style
    flake.left=(Math.random()*105)+'%'
    flake.width=flake.height=(2+Math.random()*6)+'px'
    flake.animationDuration=(12+Math.random()*17)+'s'
    flake.animationDelay=(-Math.random()*32)+'s'
    flake.opacity=(.28+Math.random()*.57).toFixed(2)
  }
  const dialog=$('#modal')
  const tabs=all('[role="tab"]')
  const demoButtons=all('[data-demo]')
  const moodButtons=all('[data-mood]')
  const outputs=['tempo','lift','kick','swing']
  const moodKeys=['tempo','lift','kick','swing','idleMoves']
  let currentTab='motion',lastAction='',savedTimer
  function didSave(){
    const status=$('.saved')
    status.textContent='Salvo'
    clearTimeout(savedTimer)
    savedTimer=setTimeout(()=>{status.textContent=''},1700)
  }
  CatFriend.didSave=didSave
  function openPanel(page){
    if(dialog.open)dialog.close()
    currentTab=page
    const tab=page==='colors'?'look':page
    for(const el of tabs){
      const active=el.id==='tab-'+tab
      el.setAttribute('aria-selected',active);el.tabIndex=active?0:-1
    }
    for(const section of all('.tab-pane')){
      section.hidden=section.id!==page
      if(!section.hidden)section.scrollTop=0
    }
    $('#shuffle').hidden=page!=='look'
    $('#restore').hidden=page!=='look'
    $('#resetMotion').hidden=page!=='motion'
    $('#tab-look').setAttribute('aria-controls',page==='colors'?'colors':'look')
    $('.stage').classList.toggle('show-settings',page==='settings')
    renderUI()
  }
  CatFriend.openPanel=openPanel
  tabs.forEach((el,i)=>{
    el.onclick=()=>openPanel(el.id.slice(4))
    el.onkeydown=e=>{
      const dest={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
      if(dest===undefined)return
      e.preventDefault();tabs[dest].click();tabs[dest].focus()
    }
  })
  $('#editColors').onclick=()=>{openPanel('colors');$('#back-look').focus({preventScroll:true})}
  $('#back-look').onclick=()=>{openPanel('look');$('#editColors').focus({preventScroll:true})}
  $('#resetMotion').onclick=()=>{
    save(CatFriend.motionDefaults)
    CatFriend.perform('type')
    toast('Movimento original restaurado')
  }
  demoButtons.forEach(button=>{
    button.onclick=()=>{
      const waking=button.dataset.demo==='nap'&&(m.manualNap||m.sleep>.5)
      CatFriend.perform(waking?'wake':button.dataset.demo)
    }
  })
  CatFriend.updateActions=pose=>{
    const sleeping=pose.manualNap||pose.sleep>.5
    const name=pose.demo?.name||(sleeping?'nap':'')
    if(name===lastAction)return
    lastAction=name
    for(const button of demoButtons)button.setAttribute('aria-pressed',button.dataset.demo===name)
    const button=$('[data-demo="nap"]')
    button.querySelector('span').textContent=sleeping?'Acordar':'Dormir'
    button.querySelector('i').innerHTML=svg(sleeping?'sun':'moon')
  }
  function drawMood(el,index){
    const ctx=el.querySelector('canvas').getContext('2d')
    const shirt=index===0?CatFriend.plushColors[1]:index===1?coats[0]:CatFriend.plushColors[3]
    const pose={gaze:{x:0,y:0,near:0},closed:index===1?0:1,pat:index===2?1:0,sleep:index===0?1:0}
    ctx.save();ctx.translate(89,73);ctx.scale(.48,.48);ctx.rotate([-.13,.08,-.1][index])
    ctx.lineCap='round';ctx.lineJoin='round'
    CatFriend.plush.portrait(ctx,{pattern:index===1?'tabby':'plain',...shirt},pose,true)
    ctx.restore()
  }
  moodButtons.forEach((button,i)=>{
    button.setAttribute('aria-label',CatFriend.moods[i].name)
    drawMood(button,i)
    button.onclick=()=>{
      const {name,...values}=CatFriend.moods[i]
      save(values)
      CatFriend.perform(i===0?'stretch':i===1?'wave':'tickle')
    }
  })
  function renderMotion(){
    const index=CatFriend.moods.findIndex(p=>moodKeys.every(key=>p[key]===s[key]))
    $('#customMood').hidden=index!==-1
    moodButtons.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
    for(const key of outputs){
      const field=$('[data-setting="'+key+'"]')
      const label=key==='tempo'?(s[key]/100).toLocaleString('pt-BR',{maximumFractionDigits:2})+'×':s[key]+'%'
      $('#'+key+'Value').value=label
      field.setAttribute('aria-valuetext',label)
      field.style.setProperty('--progress',(s[key]-field.min)/(field.max-field.min)*100+'%')
    }
    const hint=$('[data-setting="keyHints"]')
    hint.disabled=s.privacy
    hint.checked=!s.privacy&&s.keyHints
    const style=$('.stage').style
    style.setProperty('--demo-size',({mini:.46,small:.65,normal:.84,large:1}[s.size]))
    style.setProperty('--demo-opacity',s.opacity/100)
    $('.stage').classList.toggle('chroma',s.green&&native)
  }
  const titles={help:'Como usar',download:'Baixar app'}
  function openModal(name){
    m.clear()
    for(const section of all('dialog>section'))section.hidden=section.id!==name
    $('#dialog-title').textContent=titles[name]
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    $('#close').focus({preventScroll:true})
    renderUI()
  }
  CatFriend.openModal=openModal
  all('[data-modal]').forEach(b=>b.onclick=()=>openModal(b.dataset.modal))
  $('#close').onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{
    const b=dialog.getBoundingClientRect()
    if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()
  })
  $('#nap').onclick=()=>{
    dialog.close()
    CatFriend.nap()
  }
  $('#center').onclick=()=>post('center')
  all('[data-setting]').forEach(el=>{
    const key=el.dataset.setting
    el.oninput=()=>{
      const value=el.type==='checkbox'?el.checked:typeof s[key]==='number'?Number(el.value):el.value
      if(key==='idle')m.touch(performance.now()/1000)
      if(key==='input'){post('input',value);return}
      if(el.type==='range'){
        s[key]=value
        renderMotion()
        $('#opacity').value=s.opacity+'%'
        return
      }
      if(key==='style'&&value!=='plush'){
        save({style:value,extras:s.extras.filter(id=>!['phones','pocket','sprout'].includes(id))})
      } else save({[key]:value})
    }
    if(el.type==='range')el.onchange=()=>{
      save({[key]:Number(el.value)})
      if(key==='lift'||key==='tempo')CatFriend.perform('type')
      if(key==='kick')CatFriend.perform('tickle')
    }
  })
  const colorInputs=colorKeys.map((key,i)=>{
    const label=element('label',$(i<4?'#furColors':'#deskColors'))
    const input=element('input',label)
    input.type='color'
    const desc=['Pelo','Marcas','Peito','Olhos','Base','Teclas','Destaque','Mouse'][i]
    label.append(desc)
    input.setAttribute('aria-label',desc)
    input.oninput=()=>save({[key]:input.value})
    return input
  })
  $('#resetColors').onclick=()=>save({...selectCoat(s.coat),...presets[0]})
  function palette(el,colors){
    el.replaceChildren()
    for(const color of colors)element('span',el).style.background=color
  }
  for(const p of presets){
    const b=option($('#presets'),'Teclado '+p.name.toLowerCase(),()=>save(p))
    palette(b,[p.base,p.key,p.accent])
  }
  function renderProfiles(){
    const container=$('#profiles')
    container.replaceChildren()
    for(const p of s.profiles){
      const row=element('div',container)
      row.className='line'
      const b=option(row,'Usar '+p.name,()=>{save(look(p),true);openPanel('look');toast('Visual aplicado')})
      thumb(b,'head',p.coat,p)
      b.append(p.name)
      const del=option(row,'Excluir '+p.name,()=>{
        del.textContent='Excluir?'
        del.onclick=()=>save({profiles:s.profiles.filter(q=>q.name!==p.name)})
      })
      del.className='text-btn';del.textContent='Excluir'
    }
  }
  $('#save').onsubmit=e=>{
    e.preventDefault()
    const name=$('#name').value.trim()
    if(!name)return
    if(s.profiles.some(p=>p.name===name)){
      $('#name').setCustomValidity('Já existe um visual com esse nome.')
      $('#name').reportValidity()
      return
    }
    save({profiles:[{name,...look(s)},...s.profiles]})
    $('#name').value=''
    $('#profiles').scrollIntoView({block:'nearest'})
  }
  $('#name').oninput=()=>$('#name').setCustomValidity('')
  function renderUI(){
    flakes.hidden=!s.extras.includes('snow')
    const custom=colorKeys.slice(0,4).some(k=>s[k]!==coats[s.coat][k])
    const selected=CatFriend.plushColors.findIndex(look=>s.coat===look.coat&&colorKeys.slice(0,4).every(k=>s[k]===look[k]))
    $('#breed').textContent=selected>=0?CatFriend.plushColors[selected].name:custom?'Personalizada':coats[s.coat].name
    plushButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===selected&&s.style==='plush'&&s.extras.includes(CatFriend.plushColors[i].extras[0])))
    const plush=s.style==='plush'
    const holder=plush?$('#extras'):accessoryHeading
    if(clearButton.parentElement!==holder)holder.append(clearButton)
    $('#extras').classList.toggle('plush',plush)
    $('#active-extras').textContent=plush&&s.extras.length?s.extras.length+(s.extras.length===1?' ativo':' ativos'):''
    clearButton.disabled=s.extras.length===0
    coatButtons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',s.coat===i)
      b.setAttribute('aria-label',custom&&i===s.coat?$('#breed').textContent+' · restaurar '+coats[i].name:coats[i].name)
      thumbnail(b.firstChild,'head',i,i===s.coat?s:null)
    })
    extraButtons.forEach((b,i)=>{
      b.hidden=s.style!=='plush'&&['sprout','phones','pocket'].includes(extras[i].id)
      b.setAttribute('aria-pressed',s.extras.includes(extras[i].id))
    })
    palette($('#chips'),CatFriend.plushColors.map(p=>p.fur))
    all('[data-setting]').forEach(el=>{
      if(el.type==='checkbox')el.checked=s[el.dataset.setting]
      else el.value=s[el.dataset.setting]
    })
    $('#opacity').value=s.opacity+'%'
    renderMotion()
    if(currentTab==='colors'){
      colorInputs.forEach((input,i)=>input.value=s[colorKeys[i]])
      renderProfiles()
    }
  }
  CatFriend.renderUI=renderUI
  openPanel('motion')
  post('ready')
})()
