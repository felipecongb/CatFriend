// Renders the same animation code shipped with the app, using fixed sample events.
import { Canvas, Path2D, createCanvas, GlobalFonts } from '@napi-rs/canvas'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import '../app/model.js'
import '../app/fur.js'
import '../app/plush.js'
import '../app/draw.js'
globalThis.OffscreenCanvas=Canvas
globalThis.Path2D=Path2D
GlobalFonts.registerFromPath('app/fonts/nunito.woff2','Nunito')
mkdirSync('dist',{recursive:true})
const {Motion,painter,settings,plushColors}=CatFriend
// Contact sheet at the size of a desktop companion.
const sheet=createCanvas(1520,327),ctx=sheet.getContext('2d')
ctx.fillStyle='#f8f7f5';ctx.fillRect(0,0,1520,327)
plushColors.forEach((preset,i)=>{
  const pose=new Motion(),style=settings(preset)
  for(let n=0;n<34;n++)pose.update(n/60,style)
  ctx.save();ctx.translate(i*380,0);ctx.scale(380/640,380/640)
  painter(ctx).scene(style,pose,true);ctx.restore()
})
writeFileSync('dist/Cores.png',sheet.toBuffer('image/png'))
const width=800,height=720,rate=60,frames=rate*22
const canvas=createCanvas(width,height),c=canvas.getContext('2d')
const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-s',width+'x'+height,'-r',String(rate),'-pix_fmt','rgba','-i','-','-an','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','dist/CatFriend.mp4'],{stdio:['pipe','inherit','inherit']})
const finished=once(ff,'close')
const gradient=c.createRadialGradient(385,310,45,400,360,557)
gradient.addColorStop(0,'#fffefd');gradient.addColorStop(1,'#f5f3f0')
// Keep a single coat, camera and scale throughout the performance so the
// weight transfer is visible across changes of action.
const m=new Motion(),art=painter(c)
const s=settings({...CatFriend.presets[1],extras:['pocket','collar','bell'],keyHints:false})
const events=new Map([
  [17,'wave'], [175,'wash'], [342,'knead'], [580,'tickle'],
  [733,'type'], [1040,'stretch'], [1188,'nap']
])
for(let n=0;n<frames;n++){
  const t=n/rate
  if(events.has(n))m.play(events.get(n),t)
  if(n>=893&&n<1000){
    const u=(n-893)/60
    m.mouse(t,-290*Math.cos(u*2.48),136*Math.sin(u*3),n>=922&&n<930?1:0,n===967?1:0)
  }
  m.update(t,s)
  c.fillStyle=gradient;c.fillRect(0,0,width,height)
  c.save();c.translate(20,23);c.scale(1.21,1.21);art.scene(s,m,true);c.restore()
  if(n===66)writeFileSync('dist/Prévia.png',canvas.toBuffer('image/png'))
  if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain')
}
ff.stdin.end()
if((await finished)[0])throw Error('Falha ao renderizar o vídeo')
