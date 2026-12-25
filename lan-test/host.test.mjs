import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {copyFile,mkdir,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import net from 'node:net';

const availablePort = () => new Promise((ok,no) => {
 const srv=net.createServer();
 srv.on('error',no);srv.listen(0,'127.0.0.1',()=>{const {port}=srv.address();srv.close(()=>ok(port));});
});
test('LAN host serves WASM and shares validated puzzle progress across two clients', {timeout:15000},async()=>{
 const root=await mkdtemp(join(tmpdir(),'locked-rooms-host-'));
 await mkdir(join(root,'lan'));await mkdir(join(root,'dist'));
 await copyFile(new URL('../lan/host.mjs',import.meta.url),join(root,'lan','host.mjs'));
 await writeFile(join(root,'dist','index.html'),'<title>Ready</title>');
 await writeFile(join(root,'dist','engine.wasm'),Buffer.from([0,97,115,109,1,0,0,0]));
 await writeFile(join(root,'outside.txt'),'not a public asset');
 const port=await availablePort();
 const child=spawn(process.execPath,[join(root,'lan','host.mjs')],{env:{...process.env,PORT:String(port),LAN_TEST_LOOPBACK:'1'},stdio:['ignore','pipe','inherit']});
 const origin='http://127.0.0.1:'+port;
 try{
 const code=await new Promise((accept,reject)=>{
  let output='';
  child.stdout.on('data',part=>{output+=part;const m=/Room invite code: ([A-Za-z0-9_-]{8})/.exec(output);if(m)accept(m[1]);});
  child.on('exit',()=>reject(Error('LAN host terminated unexpectedly')));
 });
 const start=await fetch(origin+'/'); assert.equal(start.status,200);
 const wasm=await fetch(origin+'/engine.wasm');assert.equal(wasm.headers.get('content-type'),'application/wasm');
 const part=await fetch(origin+'/',{headers:{Range:'bytes=7-11'}});assert.equal(part.status,206);
 assert.equal(part.headers.get('content-range'),'bytes 7-11/20');assert.equal(await part.text(),'Ready');
 assert.equal((await fetch(origin+'/',{headers:{Range:'bytes=20-'}})).status,416);
 assert.equal((await fetch(origin+'/%2e%2e/outside.txt')).status,404);
 const path=origin+'/lan/state/manor';
 const options={'X-Room-Code':code};
 assert.equal((await fetch(path)).status,403);
 const empty=await (await fetch(path,{headers:options})).json();assert.equal(empty.state.solved,0);
 const update=state => fetch(path,{method:'POST',headers:{...options,'Content-Type':'application/json',Origin:origin},body:JSON.stringify(state)});
 assert.equal((await update({solved:1,clues:['letter'],hints:{},items:[]})).status,200);
 assert.equal((await update({solved:4,clues:[],hints:{signal:2},items:['key']})).status,200);
 assert.equal((await update({solved:-1,clues:[],hints:{},items:[]})).status,422);
 assert.equal((await fetch(path,{method:'POST',headers:{...options,'Content-Type':'application/json',Origin:'https://other.example'},body:'{}'})).status,403);
 const other=await (await fetch(path,{headers:options})).json();assert.deepEqual(other,{revision:2,state:{solved:5,clues:['letter'],items:['key'],hints:{signal:2}}});
 const separate=await (await fetch(origin+'/lan/state/starship',{headers:options})).json();assert.equal(separate.state.solved,0);
 }finally{
 child.kill();await rm(root,{recursive:true,force:true});
 }
});
