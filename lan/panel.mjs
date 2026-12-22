import {createLanSync} from './sync.mjs';
export function installLanPanel({mount,gameRoom,applyState,captureState,announce,onDisconnect}){
 let inRoom=null;
 const button=document.createElement('button');
 button.type='button'; button.textContent='Play together'; button.className='lan-launch'; button.id='lan-launch';
 const panel=document.createElement('dialog');
 panel.className='lan-dialog'; panel.setAttribute('aria-labelledby','lan-title');
 panel.innerHTML='<div class="lan-card"><h2 id="lan-title">Play together</h2><p class="lan-intro">Join the same escape room on another browser over your Wi-Fi. Clues and solved puzzles are shared.</p><form id="lan-join" novalidate><label for="lan-code">Host invite code</label><input id="lan-code" name="code" type="text" minlength="8" maxlength="8" autocapitalize="off" autocomplete="off" spellcheck="false" required><div class="lan-actions"><button type="submit">Join room</button><button type="button" data-close>Close</button></div></form><p id="lan-feedback" role="status" aria-live="polite"></p><div class="lan-actions"><button type="button" data-leave hidden>Leave co-op</button><button type="button" data-close hidden>Keep playing</button></div></div>';
 let goodStatus='';
 const form=panel.querySelector('form'), input=panel.querySelector('input'), submit=form.querySelector('button[type="submit"]'),feedback=panel.querySelector('#lan-feedback'), leave=panel.querySelector('[data-leave]'), keep=leave.nextElementSibling;
 function setFeedback(value){feedback.textContent=value??goodStatus;}
 const sync=createLanSync({onState:state=>applyState(inRoom?.id,state),onProblem:message=>{
  setFeedback(message);if(message)button.textContent='Co-op · reconnecting';else if(sync.connected)button.textContent='Co-op connected';
 }});
 function disconnect(){sync.disconnect();const room=inRoom;inRoom=null;form.hidden=false;leave.hidden=true;keep.hidden=true;button.textContent='Play together';goodStatus='';setFeedback('Left co-op. Your solo progress is unchanged.');if(room)onDisconnect?.(room.id);}
 panel.querySelectorAll('[data-close]').forEach(x=>x.addEventListener('click',()=>panel.close()));
 leave.addEventListener('click',disconnect);
 button.addEventListener('click',()=>{if(!panel.open)panel.showModal();if(sync.connected)return;const target=gameRoom();setFeedback(target?'':'Open the scenario you want to play before joining.');if(target)input.focus();});
 form.addEventListener('submit',async event=>{
  event.preventDefault();const current=gameRoom();
  if(!current){setFeedback('Open a scenario first, then choose Play together.');return;}
  submit.disabled=true;inRoom=current;
  try{
    if(await sync.join(input.value,current.id)){
      form.hidden=true;leave.hidden=false;keep.hidden=false;input.value='';
      goodStatus='Connected to '+current.title+'. Your solo save is separate.';
      setFeedback(goodStatus);button.textContent='Co-op connected';announce?.(goodStatus);keep.focus();
    }
  }catch(error){inRoom=null;setFeedback(error.name==='AbortError'?'The host did not respond. Check your Wi-Fi.':error.message);}
  finally{submit.disabled=false;}
 });
 if(mount){mount.append(button);document.body.append(panel);}
 return {
  button,
  get active(){return sync.connected&&!!inRoom;},
  get id(){return inRoom?.id;},
  get connecting(){return !!inRoom&&!sync.connected;},
  publish(){if(inRoom&&sync.connected){const snapshot=captureState(inRoom.id);if(snapshot)sync.publish(snapshot);}},
  disconnect,
  showPublicNote(){button.addEventListener('click',()=>{form.hidden=true;keep.hidden=false;setFeedback('GitHub Pages cannot host a LAN session. Run npm run lan on one computer, then open the displayed address on each device.');});},
 };
}
