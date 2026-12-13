// The two Finder icons and their labels are live items, placed in dmg.json.
import { Canvas, Path2D, createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import '../app/model.js'
import '../app/plush.js'

globalThis.OffscreenCanvas=Canvas
globalThis.Path2D=Path2D
GlobalFonts.registerFromPath('app/fonts/nunito.woff2','Nunito')
mkdirSync('.build',{recursive:true})

for(const scale of [1,2]){
  const image=createCanvas(640*scale,382*scale)
  const c=image.getContext('2d')
  c.scale(scale,scale)
  c.lineCap=c.lineJoin='round'
  const bg=c.createLinearGradient(0,0,640,382)
  bg.addColorStop(0,'#fff1dc')
  bg.addColorStop(.76,'#ffdcbe')
  bg.addColorStop(1,'#ffd1af')
  c.fillStyle=bg
  c.fillRect(0,0,640,382)
  c.fillStyle='#392e2f'
  c.strokeStyle=c.fillStyle
  c.lineWidth=1.9
  c.font='900 40px Nunito, sans-serif'
  c.strokeText('CatFriend',43,68)
  c.fillText('CatFriend',43,68)
  c.fillStyle='#6e4833'
  c.font='700 18px Nunito, sans-serif'
  c.fillText('Arraste o gatinho para Aplicativos.',45,104)
  c.save()
  c.translate(508,103)
  c.rotate(.10)
  c.scale(.62,.62)
  CatFriend.plush.portrait(c,{...CatFriend.coats[0],texture:true},null)
  c.restore()
  c.fillStyle='#fffdfa'
  c.beginPath()
  c.roundRect(20,139,600,223,25)
  c.fill()
  for(const x of [461,554]){
    c.fillStyle='#fffcf5'
    c.beginPath();c.ellipse(x,139,17,12,0,0,2*Math.PI);c.fill()
    c.strokeStyle='#efcbb2';c.lineWidth=1.7
    for(const j of [-1,1]){
      c.beginPath();c.moveTo(x+j*5,138);c.lineTo(x+j*5,144);c.stroke()
    }
  }
  c.strokeStyle='#e57332';c.lineWidth=5
  c.stroke(new Path2D('M279 232 Q312 209 357 231 M344 211 L359 232 L335 236'))
  for(const [x,y,r] of [[393,74,13],[607,104,10],[374,55,5]]){
    c.save();c.translate(x,y);c.scale(r,r)
    c.fillStyle='#ed913b'
    c.fill(new Path2D('M0 -1 Q.13 -.13 .82 0 Q.13 .13 0 1 Q-.13 .13 -.82 0 Q-.13 -.13 0 -1'))
    c.restore()
  }
  writeFileSync('.build/install'+(scale===1?'':'@2x')+'.png',image.toBuffer('image/png'))
}
