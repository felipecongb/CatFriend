// Repository artwork is rendered from the same motion engine, coats and bundled fonts as the app.
import {Canvas,Path2D,createCanvas,GlobalFonts} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import '../app/model.js'
import '../app/fur.js'
import '../app/plush.js'
import '../app/draw.js'

globalThis.OffscreenCanvas=Canvas
globalThis.Path2D=Path2D
GlobalFonts.registerFromPath('app/fonts/nunito.woff2','Nunito')
GlobalFonts.registerFromPath('app/fonts/caveat.woff2','Caveat')
mkdirSync('docs',{recursive:true})
const {Motion,settings,painter,plushColors,presets}=CatFriend
const cocoa='#412b2a'
function draw(c,path,color,width=0){
  c.fillStyle=c.strokeStyle=color
  if(width){c.lineWidth=width;c.stroke(new Path2D(path))}
  else c.fill(new Path2D(path))
}
function word(c,str,x,y,size,color,weight=0,font='Nunito'){
  c.font=size+'px '+font
  c.strokeStyle=c.fillStyle=color
  if(weight){c.lineWidth=weight;c.strokeText(str,x,y)}
  c.fillText(str,x,y)
  return c.measureText(str).width
}
function star(c,x,y,r,color){
  c.save();c.translate(x,y);c.scale(r,r)
  draw(c,'M0 -1 Q.11 -.13 .83 0 Q.1 .13 0 1 Q-.1 .13 -.83 0 Q-.1 -.13 0 -1',color)
  c.restore()
}
function paw(c,x,y,size,angle,color){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  draw(c,'M-10 5 Q0 -10 10 5 C17 16 5 11 0 11 C-6 11 -16 16 -10 5Z',color)
  for(const i of [-1,1])for(const outer of [0,1]){
    c.beginPath();c.ellipse(i*(4+7*outer),-9+outer*5,3.3,4.7,i*(.19+outer*.3),0,2*Math.PI);c.fill()
  }
  c.restore()
}
function plate(c,x,y,w,h,r,color){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
}
function context(w,h){
  const c=createCanvas(w,h).getContext('2d')
  c.lineCap=c.lineJoin='round'
  return c
}
const width=1200,height=450
function cover(){
  const c=context(width,height)
  const bg=c.createLinearGradient(0,0,width,height)
  bg.addColorStop(0,'#fff1de');bg.addColorStop(.53,'#fff6ed');bg.addColorStop(1,'#ffe3c9')
  plate(c,0,0,width,height,42,bg)
  c.clip()
  draw(c,'M603 450 C685 413 668 352 759 293 C897 199 1018 350 1214 165 L1220 451Z','#f0dfe9')
  draw(c,'M536 456 Q651 376 827 379 Q1068 360 1200 310 L1201 456Z','#e6d4ec')
  draw(c,'M655 390 C774 357 925 405 1139 334','#ffffff99',3)
  for(const [x,y,s,a] of [[41,401,1.34,-.69],[104,382,1.06,-.26],[135,335,.83,-.61],
      [1100,51,1.14,.34],[1154,84,.83,.85]])paw(c,x,y,s,a,'#f8d7b6')
  paw(c,94,108,1.00,-.24,'#c15c2c')
  c.letterSpacing='3px'
  word(c,'MASCOTE DE MESA',125,116,20,'#93502f',1.2)
  c.letterSpacing='-3px'
  const advance=word(c,'Cat',73,236,116,cocoa,7.9)
  word(c,'Friend',78+advance,236,116,'#db6127',7.9)
  c.letterSpacing='0px'
  word(c,'Ele digita com você.',87,314,52,'#695050',1.4,'Caveat')
  draw(c,'M315 328 Q385 313 447 321','#f5ac59',4.5)
  draw(c,'M491 286 C476 264 459 283 493 302 C512 272 493 268 491 286Z','#ea7d72',4)
  star(c,651,162,21,'#f5a23d');star(c,676,132,11,'#e38131')
  star(c,1083,154,17,'#f18c34');star(c,1113,181,9,'#f69c45')
  star(c,613,287,12,'#caa6d8')
  return c.canvas
}
function gallery(){
  const c=context(1320,340)
  const colors=['#e8f2ff','#e4f8ee','#fff0dd','#f1e8fc']
  plushColors.forEach((look,i)=>{
    const x=i*334,m=new Motion(),s=settings({...presets[[1,3,2,1][i]],...look})
    for(let f=0;f<25;f++)m.update(f/60,s)
    c.save()
    plate(c,x,0,318,340,24,colors[i])
    c.translate(x-3,0);c.scale(.51,.51)
    painter(c).scene(s,m,true)
    c.restore()
    c.textAlign='center'
    word(c,look.name,x+159,311,26,cocoa,1.3)
  })
  writeFileSync('docs/pelucias.png',c.canvas.toBuffer('image/png'))
}
function download(os,caption,file,color,ink){
  const c=context(690,200)
  c.scale(3,3)
  plate(c,1,1,228,64,17,color)
  c.save();c.translate(7,6)
  draw(c,'M28 13V32 M20 25L28 33L36 25 M15 35V38Q15 42 19 42H37Q41 42 41 38V35',ink,2.7)
  c.restore()
  word(c,os,63,30,16,ink,.9)
  word(c,caption,63,48,12.5,ink,.25)
  writeFileSync('docs/'+file+'.png',c.canvas.toBuffer('image/png'))
}
download('Baixar para Mac','Apple Silicon e Intel  ·  DMG','mac','#422e31','#fff9f2')
download('Baixar para Windows','Windows 10 e 11  ·  ZIP','windows','#e7dcf9','#423055')
gallery()
const still=process.argv.includes('--still')
const rate=20,seconds=5.6
const c=context(width,height),bg=cover(),art=painter(c),m=new Motion()
const s=settings({...presets[1],extras:['collar','pocket','bell'],keyHints:false,idleMoves:false})
const ff=still?null:spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba',
  '-s',width+'x'+height,'-r',String(rate),'-i','-','-an','-c:v','libwebp_anim','-quality','85',
  '-compression_level','4','-loop','0','docs/catfriend.webp'],{stdio:['pipe','inherit','inherit']})
const done=ff&&once(ff,'close')
for(let n=0;n<rate*seconds;n++){
  const t=n/rate
  if(n===5)m.play('wave',t)
  if(n===56)m.play('type',t)
  m.update(t,s)
  c.clearRect(0,0,width,height)
  c.drawImage(bg,0,0)
  c.save();c.translate(614,-3);c.scale(.82,.82)
  art.scene(s,m,true);c.restore()
  if(still&&n===21){
    mkdirSync('.build',{recursive:true})
    writeFileSync('.build/capa.png',c.canvas.toBuffer('image/png'));break
  }
  if(ff&&!ff.stdin.write(c.canvas.data()))await once(ff.stdin,'drain')
}
if(ff){ff.stdin.end();if((await done)[0])throw new Error('Falha na geração da capa')}
