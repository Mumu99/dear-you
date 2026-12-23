const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'dist'),files=new Set(['index.html','gift.html','tree.html','LICENSE','THIRD_PARTY_NOTICES.txt']),types={'.html':'text/html;charset=utf-8','.txt':'text/plain;charset=utf-8','.mp3':'audio/mpeg','.json':'application/json;charset=utf-8','.ttf':'font/ttf'};
http.createServer((req,res)=>{
  let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')||'index.html';}catch{res.writeHead(400);res.end('Bad request');return;}
  if(!files.has(name)&&!/^(?:audio\/[\w-]+\.mp3|gift-art\/[\w-]+\.json|fonts\/[\w-]+\.ttf)$/.test(name)){res.writeHead(404);res.end('Not found');return;}
  const file=path.join(root,name);if(!fs.existsSync(file)){res.writeHead(503);res.end('Run npm run build first.');return;}
  res.setHeader('Content-Type',types[path.extname(name)]||'application/octet-stream');res.end(fs.readFileSync(file));
}).listen(8789,'127.0.0.1',()=>console.log('Local preview: http://127.0.0.1:8789/'));
