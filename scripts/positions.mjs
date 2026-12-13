// Geometry, Mac virtual key and Windows virtual key. The native hosts only send
// positions from this allow-list, or two anonymous paw states in private mode.
import '../app/model.js'
import {writeFileSync} from 'node:fs'
const mac=[
  [50,18,19,20,21,23,22,26,28,25,29,27,24,51],
  [48,12,13,14,15,17,16,32,34,31,35,33,30,42],
  [57,0,1,2,3,5,4,38,40,37,41,39,36],
  [56,6,7,8,9,11,45,46,43,47,44,60,126,117],
  [59,55,58,49,61,54,123,125,124]
].flat()
const text=s=>Array.from(s,c=>c.charCodeAt(0))
const win=[
  192,...text('1234567890'),189,187,8,
  9,...text('QWERTYUIOP'),219,221,220,
  20,...text('ASDFGHJKL'),186,222,13,
  160,...text('ZXCVBNM'),188,190,191,161,38,46,
  162,91,164,32,165,92,37,40,39
]
const mapped=CatFriend.keys.map((k,i)=>[mac[i],win[i],i,k.side])
function extra(a,b,code){
  const k=CatFriend.keyFor(code)
  mapped.push([a,b,CatFriend.keys.indexOf(k),k.side])
}
extra(53,27,'Escape'); extra(62,163,'ControlRight'); extra(10,226,'IntlBackslash')
;[122,120,99,118,96,97,98,100,101,109,103,111].forEach((a,i)=>extra(a,i+112,'F'+(i+1)))
;[82,83,84,85,86,87,88,89,91,92].forEach((a,i)=>extra(a,i+96,'Numpad'+i))
for(const [a,b,code] of [[76,-1,'Enter'],[65,110,'Period'],[69,107,'Equal'],[78,109,'Minus'],[75,111,'Slash'],[67,106,'Digit8'],[115,36,'Home'],[119,35,'End'],[116,33,'PageUp'],[121,34,'PageDown']])extra(a,b,code)
if(mac.length!==CatFriend.keys.length||win.length!==mac.length)throw Error('Invalid key geometry')
writeFileSync('app/positions.json',JSON.stringify(mapped))
