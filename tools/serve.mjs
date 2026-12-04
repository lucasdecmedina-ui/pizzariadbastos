import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".json":"application/json"};
const server=http.createServer(async(req,res)=>{
 try {
 const url=new URL(req.url,"http://localhost");const pathname=decodeURIComponent(url.pathname);
 const requested=path.resolve(root,"."+pathname+(pathname.endsWith("/")?"index.html":""));
 if(requested!==root&&!requested.startsWith(root+path.sep)){res.writeHead(403);res.end("Acesso negado");return;}
 const content=await fs.readFile(requested);res.writeHead(200,{"Content-Type":mime[path.extname(requested)]??"application/octet-stream","Cache-Control":"no-cache"});res.end(content);
 }catch{res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});res.end("Página não encontrada");}
});
server.listen(4173,"127.0.0.1",()=>console.log("D’Bastos: http://127.0.0.1:4173"));
