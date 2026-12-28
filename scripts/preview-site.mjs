import {createServer} from 'node:http';
import {createReadStream,existsSync,mkdtempSync,statSync} from 'node:fs';
import {extname,join,resolve,relative,isAbsolute} from 'node:path';
import {buildPages,ROOT,SITE_PATH} from './build-pages.mjs';

const value=name=>{const index=process.argv.indexOf(name);return index<0?undefined:process.argv[index+1];};
const port=Number(value('--port')??3000);
if(!Number.isInteger(port)||port<1||port>65535) throw new Error('Invalid port');
const parent=value('--site-dir')?resolve(value('--site-dir')):mkdtempSync(join(ROOT,'.portal-preview-'));
const site=join(parent,'AI-Web-Lab');
if(!value('--site-dir')) buildPages(site);
if(!existsSync(join(site,'version.json'))) throw new Error('Expected a built AI-Web-Lab/ directory');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.md':'text/markdown; charset=utf-8'};
function send(req,res,file,status=200) {
  const size=statSync(file).size;
  res.writeHead(status,{'Content-Type':mime[extname(file)]||'application/octet-stream','Content-Length':size,'Cache-Control':'no-store'});
  if(req.method==='HEAD')res.end();
  else createReadStream(file).pipe(res);
}
const server=createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  try {
    const url=new URL(req.url,'http://127.0.0.1');
    if(url.pathname==='/'||url.pathname==='/AI-Web-Lab'){res.writeHead(302,{Location:SITE_PATH});res.end();return;}
    if(!url.pathname.startsWith(SITE_PATH)) return send(req,res,join(site,'404.html'),404);
    const local=decodeURIComponent(url.pathname.slice(SITE_PATH.length));
    let file=resolve(site,local);
    const path=relative(site,file);
    if(path.startsWith('..')||isAbsolute(path)) return send(req,res,join(site,'404.html'),404);
    if(existsSync(file)&&statSync(file).isDirectory()) {
      if(!url.pathname.endsWith('/')) {res.writeHead(301,{Location:url.pathname+'/'+url.search});res.end();return;}
      file=join(file,'index.html');
    }
    if(!existsSync(file)||!statSync(file).isFile()) return send(req,res,join(site,'404.html'),404);
    send(req,res,file);
  } catch {if(!res.headersSent)send(req,res,join(site,'404.html'),404);else res.end();}
});
server.listen(port,'127.0.0.1',()=>console.log('AI-Web-Lab:', 'http://127.0.0.1:'+port+SITE_PATH));
