import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile, realpath, stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { resolve, sep, extname } from 'node:path';

const dist = await realpath(new URL('../dist/', import.meta.url)).catch(() => {
  console.error('Run npm run build before starting the LAN host.');
  process.exit(1);
});
const port = Number(process.env.PORT || 4174);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('PORT must be 1024–65535');
const invite = randomBytes(6).toString('base64url');
const stated = new Map();
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.wasm':'application/wasm','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const common = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY'};
const choices = new Set(['manor','starship','night-train']);
const privateV4 = /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2[0-9]|3[01])\.)/;
const interfaces = networkInterfaces();
const names = Object.keys(interfaces).sort((a,b)=>
  Number(!/^(en0|wi-fi|wlan0)$/i.test(a)) - Number(!/^(en0|wi-fi|wlan0)$/i.test(b)));
const addresses = names.flatMap(name => interfaces[name]).filter(entry =>
  entry.family === 'IPv4' && !entry.internal && privateV4.test(entry.address)).map(entry => entry.address);
const requested = process.env.LAN_HOST;
if (requested && requested!=='127.0.0.1' && !addresses.includes(requested)) {
  throw Error('LAN_HOST must match a private IPv4 address on this computer.');
}
const bind = process.env.LAN_TEST_LOOPBACK === '1' ? '127.0.0.1' : requested || addresses[0] || '127.0.0.1';
const knownHosts = new Set([bind + ':' + port]);
if (bind === '127.0.0.1') knownHosts.add('localhost:' + port);
function reply(res, status, data) { res.writeHead(status,{...common,'Content-Type':'application/json'}); res.end(JSON.stringify(data)); }
function invited(req) {
  const value = Buffer.from(typeof req.headers['x-room-code']==='string'?req.headers['x-room-code']:'');
  return value.length === invite.length && timingSafeEqual(value,Buffer.from(invite));
}
const obj = x => x && typeof x==='object' && !Array.isArray(x);
const union = (a,b) => [...new Set([...a,...b])].slice(0,96);
const strings = a => Array.isArray(a) && a.length<=96 && a.every(t=>typeof t==='string'&&/^[a-z0-9_#-]{1,46}$/i.test(t));
function clean(s) {
 if(!obj(s) || !Number.isInteger(s.solved) || s.solved<0 || s.solved>65535 ||
 !strings(s.clues) || !strings(s.items) || !obj(s.hints)) return null;
 const h=Object.entries(s.hints);
 if(h.length>32 || h.some(([k,v]) => !/^[a-z0-9_-]{1,46}$/i.test(k)||!Number.isInteger(v)||v<0||v>3)) return null;
 return {solved:s.solved,clues:s.clues,items:s.items,hints:Object.fromEntries(h)};
}
const empty = () => ({solved:0,clues:[],items:[],hints:{}});
function merge(a,b) {
 const keys = union(Object.keys(a.hints),Object.keys(b.hints)).slice(0,32);
 return {solved:a.solved|b.solved,clues:union(a.clues,b.clues),items:union(a.items,b.items),hints:Object.fromEntries(keys.map(k=>[k,Math.max(Object.hasOwn(a.hints,k)?a.hints[k]:0,Object.hasOwn(b.hints,k)?b.hints[k]:0)]))};
}
const server = http.createServer({requestTimeout:8000,headersTimeout:5000,maxHeaderSize:8192},async(req,res)=>{
 try{
  const host=String(req.headers.host??'').toLowerCase();
  if(!knownHosts.has(host))return reply(res,421,{error:'Open one of the LAN addresses printed by the host.'});
  const xFetch=req.headers['sec-fetch-site'];
  const url=new URL(req.url,'http://'+host);
  if(url.host!==host)return reply(res,400,{error:'Invalid address'});
  const parts = /^\/lan\/state\/([a-z-]+)$/.exec(url.pathname);
  if(url.pathname==='/lan/status' && req.method==='GET')return reply(res,200,{lan:true});
  if(parts && choices.has(parts[1])){
   if(xFetch && !['same-origin','none'].includes(xFetch))return reply(res,403,{error:'Same-origin play only'});
   if(!invited(req))return reply(res,403,{error:'Check the invite code shown on the host computer.'});
   const key=parts[1], old=stated.get(key)??{revision:0,state:empty()};
   if(req.method==='GET')return reply(res,200,old);
   if(req.method!=='POST' || req.headers.origin !== 'http://'+host || !/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return reply(res,403,{error:'Unaccepted request'});
   let size=0;const chunks=[];
   for await(const chunk of req){size+=chunk.length;if(size>12000){res.writeHead(413);res.end();return;}chunks.push(chunk);}
   let decoded;try{decoded=JSON.parse(Buffer.concat(chunks));}catch{return reply(res,400,{error:'Invalid state'});}
   const candidate=clean(decoded);
   if (!candidate) return reply(res,422,{error:'Invalid state'});
   const current=stated.get(key)??old, state=merge(current.state,candidate);
   if(JSON.stringify(state)===JSON.stringify(current.state))return reply(res,200,current);
   const next={state,revision:current.revision+1};
   stated.set(key,next);
   return reply(res,200,next);
  }
  if(!['GET','HEAD'].includes(req.method))return reply(res,405,{error:'Use GET or HEAD'});
  const name=decodeURIComponent(url.pathname);
  const file=resolve(dist,'.'+(name==='/'?'/index.html':name));
  if(!file.startsWith(dist+sep))return reply(res,404,{error:'Not found'});
  const actual=await realpath(file);
  if(!actual.startsWith(dist+sep) || !(await stat(actual)).isFile())return reply(res,404,{error:'Not found'});
  const type=types[extname(actual)];if(!type)return reply(res,404,{error:'Not found'});
  const bytes=await readFile(actual);
  // iPhones and iPads only play sound from a server that answers byte ranges.
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range??''), last=bytes.length-1;
  const from=range?Number(range[1]):0, to=range?.[2]?Math.min(Number(range[2]),last):last;
  if(range && from>to){res.writeHead(416,{...common,'Content-Range':'bytes */'+bytes.length});return res.end();}
  const part=bytes.subarray(from,to+1);
  res.writeHead(range?206:200,{...common,'Accept-Ranges':'bytes','Content-Type':type,'Content-Length':part.length,...(range&&{'Content-Range':'bytes '+from+'-'+to+'/'+bytes.length})});
  res.end(req.method==='HEAD'?undefined:part);
 }catch{if(!res.headersSent)reply(res,404,{error:'Not found'}); else res.end();}
});
server.maxConnections=40;
server.listen(port,bind,()=>{
 console.log('The Locked Rooms · same Wi-Fi only\nRoom invite code: '+invite);
 for(const host of knownHosts) console.log('  http://'+host+'/');
 if (bind === '127.0.0.1') console.log('Loopback only: no private Wi-Fi address selected.');
 console.log('Leave this terminal running. Use on a trusted private network; stop with Ctrl+C when done.');
});
