/** Shared LAN progress transport. The game connects it only after a player opts in. */
export function createLanSync({onState,onProblem,fetcher=globalThis.fetch.bind(globalThis)}){
 let code='',room='',timer=null,generation=0,revision=-1,pending=null,busy=false,controller=null;
 function stop(){
   generation++; code=''; room=''; revision=-1; pending=null; busy=false;
   clearTimeout(timer);controller?.abort();controller=null;
 }
 async function request(method,state,secret,id,signal){
   const headers={'X-Room-Code':secret};
   if(method==='POST')headers['Content-Type']='application/json';
   const response=await fetcher('/lan/state/'+encodeURIComponent(id),{
     method,headers,signal,body:state===null?undefined:JSON.stringify(state),
     credentials:'omit',cache:'no-store',redirect:'error',
   });
   if(response.status===403)throw new Error('That invite code does not match the host.');
   if(!response.ok)throw new Error('The LAN host is unavailable. Check the address and stay on the same Wi-Fi.');
   const data=await response.json();
   if(!data?.state || !Number.isInteger(data.revision))throw new Error('Bad response from LAN host.');
   return data;
 }
 function apply(packet){
   if(packet.revision<=revision)return;
   revision=packet.revision; onState(packet.state,packet.revision);
 }
 function soon(g,ms){clearTimeout(timer);timer=setTimeout(()=>tick(g),ms);}
 async function tick(g){
   if(g!==generation||!code||busy)return;
   controller=new AbortController();
   const timeout=setTimeout(()=>controller?.abort(),4000);
   busy=true;
   const sending=pending;pending=null;
   try{
    const result=await request(sending?'POST':'GET',sending,code,room,controller.signal);
    if(g!==generation)return;
    apply(result);onProblem?.(null);
   }catch{
    if(g!==generation)return;
    pending??=sending;
    onProblem?.('Host disconnected. Your shared changes will retry while this tab stays open.');
   }finally{
    clearTimeout(timeout);
    if(g===generation){busy=false;controller=null;soon(g,pending?250:1100);}
   }
 }
 return {
   get connected(){return !!code;},
   async join(raw,id){
    const secret=raw.trim();
    if(!/^[a-z0-9_-]{8}$/i.test(secret))throw new Error('Enter the eight characters shown on the host.');
    if(!/^[a-z-]+$/.test(id))throw new Error('Choose a room first.');
    stop();const g=generation;controller=new AbortController();
    const timeout=setTimeout(()=>controller?.abort(),4000);
    try{
     const first=await request('GET',null,secret,id,controller.signal);
     if(g!==generation)return false;
     code=secret;room=id;apply(first);soon(g,1100);return true;
    }finally{clearTimeout(timeout);if(g===generation)controller=null;}
   },
   publish(state){if(!code)return;pending=state;soon(generation,50);},
   disconnect:stop,
 };
}
