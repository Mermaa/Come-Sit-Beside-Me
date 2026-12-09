'use strict';
// Play the user-supplied opening audio; no browser-generated speech.
(() => {
 const text="Oh, you're here. Come in. Come sit beside me. I'm sorry, I can't quite remember the last time you visited. Was it yesterday? Or was it a long time ago? There are so many things in this room. Each one reminds me of something, though sometimes I can't quite remember what. Perhaps you could help me look. There's no hurry. It's just nice to have someone here.";
 const file='assets/audio/opening-grandma.wav';
 const available=typeof window.Audio==='function',recording=available?new window.Audio():null;
 const panel=document.querySelector('#opening-narration'),label=document.querySelector('#narration-state'),play=document.querySelector('#narration-play'),skip=document.querySelector('#narration-skip');
 let phase='idle',armed=false,entered=false,claimed=false,enabled=false,token=0,watchdog=null,ducked=false;
 if(recording){recording.preload='none';recording.src=file;recording.volume=.85;}
 function duck(value){if(ducked===value)return;ducked=value;window.dispatchEvent(new CustomEvent('opening-voice-duck',{detail:{active:value}}));}
 function clearTimer(){clearTimeout(watchdog);watchdog=null;}
 function render(){
  panel.hidden=!entered||['idle','done','skipped','muted'].includes(phase);
  play.hidden=!['blocked','paused'].includes(phase);
  play.textContent=phase==='paused'?'Continue opening voice':'Play opening voice';
  label.textContent=phase==='unavailable'?'Opening voice unavailable · Transcript in Help':phase==='blocked'?'Opening voice needs a tap':phase==='paused'?'Opening voice paused':'Opening voice';
 }
 function finish(next){token++;clearTimer();recording?.pause();phase=next;claimed=true;duck(false);render();}
 function waitForTap(next){token++;clearTimer();recording?.pause();phase=next;duck(false);render();}
 function playRecording(){
  if(!enabled||document.hidden){waitForTap('paused');return;}
  const current=++token;phase='starting';render();recording.muted=false;
  watchdog=setTimeout(()=>{if(current===token&&phase==='starting')waitForTap('blocked');},10000);
  try{Promise.resolve(recording.play()).catch(error=>{
   if(current!==token)return;
   if(error.name==='NotAllowedError'||error.name==='AbortError')waitForTap('blocked');else finish('unavailable');
  });}catch{finish('unavailable');}
 }
 if(recording){
  recording.onplaying=()=>{if(!entered||!enabled||!['starting','speaking'].includes(phase))return;clearTimer();phase='speaking';duck(true);render();};
  recording.onended=()=>{if(entered&&['speaking','starting'].includes(phase))finish('done');};
  recording.onerror=()=>{if(entered&&!['done','muted','skipped'].includes(phase))finish('unavailable');};
  const stalled=()=>{if(!entered||!['speaking','starting'].includes(phase))return;clearTimer();const current=token;watchdog=setTimeout(()=>{if(current===token)waitForTap('blocked');},15000);};
  recording.onwaiting=recording.onstalled=stalled;
 }
 window.OpeningNarration={
  arm(wantsSound){
   if(armed||claimed)return;armed=true;enabled=!!wantsSound;
   if(!enabled){claimed=true;phase='muted';return;}
   if(!available)return;
   // Prime this media element in the entry gesture; keep it silent before entry.
   recording.preload='auto';recording.muted=true;
   try{Promise.resolve(recording.play()).then(()=>{if(!entered){recording.pause();recording.currentTime=0;}}).catch(()=>{});}catch{}
  },
  enter(){
   if(entered)return;entered=true;
   if(claimed||!enabled){render();return;}claimed=true;
   if(!available){phase='unavailable';render();return;}
   recording.pause();recording.currentTime=0;playRecording();
  },
  setEnabled(value){enabled=!!value;if(!enabled&&(armed||entered))finish('muted');},
  skip(){finish('skipped');},
  resume(){if(enabled&&entered&&['paused','blocked'].includes(phase))playRecording();},
  isComplete(){return ['done','skipped','muted','unavailable'].includes(phase);},
  status(){return{phase,temporary:false,available,file,currentTime:recording?.currentTime||0,duration:recording?.duration||0,ducked};},
  text
 };
 play.addEventListener('click',()=>window.OpeningNarration.resume());
 skip.addEventListener('click',()=>window.OpeningNarration.skip());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&['speaking','starting'].includes(phase))waitForTap('paused');});
 addEventListener('pagehide',()=>finish('skipped'));
 render();
})();
