import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,sep,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
const root=fileURLToPath(new URL('./out/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.txt':'text/plain'}
const server=createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  const file=resolve(root,'.'+(path==='/'?'/index.html':path))
  if(!file.startsWith(root))throw Error()
  const bytes=await readFile(file)
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'})
  res.end(bytes)
 }catch{res.writeHead(404);res.end('Not found')}
})
server.listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/'
 console.log('AirSlice is ready at '+url+'  Press Ctrl+C to stop.')
 if(process.platform==='win32')spawn('cmd.exe',['/c','start','',url])
})
