// Local preview with the same service-feed handler used by Vercel.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { GET } from '../api/sermons.mjs';
const root = resolve(import.meta.dirname, '../dist');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml', '.json':'application/json', '.xml':'application/xml' };
createServer(async (req,res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405);res.end();return; }
    const path = new URL(req.url,'http://localhost').pathname;
    if (/^\/api\/sermons\/?$/.test(path)) {
      const response = await GET();
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(req.method==='HEAD'?undefined:Buffer.from(await response.arrayBuffer()));return;
    }
    if (/^\/leadership\/?$/.test(path)) {res.writeHead(308,{Location:'/about/#leadership'});res.end();return;}
    if (/^\/visit\/?$/.test(path)) {res.writeHead(308,{Location:'/contact/'});res.end();return;}
    let file = resolve(root,'.'+decodeURIComponent(path));
    if(file !== root && !file.startsWith(root+sep)) {res.writeHead(403);res.end();return;}
    if((await stat(file)).isDirectory()) file=resolve(file,'index.html');
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});
    res.end(req.method==='HEAD'?undefined:data);
  } catch {res.writeHead(404);res.end('Not found');}
}).listen(Number(process.env.PORT)||4173,'127.0.0.1',()=>console.log(`Preview: http://127.0.0.1:${process.env.PORT||4173}`));
