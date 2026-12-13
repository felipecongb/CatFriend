import {createCanvas,Canvas,Path2D} from '@napi-rs/canvas'
import {writeFileSync, mkdirSync} from 'node:fs'
import '../app/model.js'
import '../app/fur.js'
import '../app/plush.js'
import '../app/draw.js'
globalThis.OffscreenCanvas=Canvas
globalThis.Path2D=Path2D
const {thumbnail,settings,Motion,painter}=CatFriend
mkdirSync('.build',{recursive:true})
function icon(n) {
  const canvas=createCanvas(n,n)
  thumbnail(canvas,'icon',0)
  return canvas.toBuffer('image/png')
}
writeFileSync('app/logo.png',icon(180))
const png=icon(256),head=Buffer.alloc(22)
head.writeUInt16LE(1,2);head.writeUInt16LE(1,4);head.writeUInt16LE(1,10);head.writeUInt16LE(32,12);head.writeUInt32LE(png.length,14);head.writeUInt32LE(22,18)
writeFileSync('app/catfriend.ico',Buffer.concat([head,png]))
function chunk(name,data){
  const header=Buffer.alloc(8)
  header.write(name,0,'ascii');header.writeUInt32BE(8+data.length,4)
  return Buffer.concat([header,data])
}
const images=Object.entries({icp4:16,icp5:32,icp6:64,ic07:128,ic08:256,ic09:512,ic10:1024}).map(([id,n])=>chunk(id,icon(n)))
writeFileSync('.build/CatFriend.icns',chunk('icns',Buffer.concat(images)))
const canvas=createCanvas(640,550),c=canvas.getContext('2d')
c.fillStyle='#f8f7f5';c.fillRect(0,0,640,550)
const m=new Motion(),s=settings()
m.update(1,s)
painter(c).scene(s,m,true)
writeFileSync('.build/preview.png',canvas.toBuffer('image/png'))
