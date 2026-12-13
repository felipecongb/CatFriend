import {createServer} from 'node:http'
import {statSync,createReadStream} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const root=fileURLToPath(new URL('../',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2','.zip':'application/zip','.ico':'image/x-icon'}
const port=Number(process.env.PORT||5173)
createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname
  const download=/^\/dist\/Aeres-Little-(macOS|Windows)\.zip$/.test(pathname)
  const name=pathname==='/'?'/index.html':pathname
  const file=path.join(root,download?'':'app',name)
  const ext=path.extname(file)
  const size=statSync(file,{throwIfNoEntry:false})?.size
  if(!size||!types[ext]||(!download&&ext==='.zip')){res.writeHead(404);res.end('Não encontrado');return}
  res.writeHead(200,{'Content-Type':types[ext],'Content-Length':size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff',...(download?{'Content-Disposition':'attachment; filename="'+path.basename(file)+'"'}:{})})
  if(req.method==='HEAD')res.end()
  else createReadStream(file).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('Aeres Little · http://127.0.0.1:'+port))
