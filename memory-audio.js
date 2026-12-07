'use strict';
// Context-matched recordings; other memories intentionally remain quiet.
(() => {
 // The user selected the mother/daughter clip for age 11; unresolved provenance is recorded in Help.
 const clips={
  '11':{file:'notebook-mother-daughter.m4a',volume:.25},
  '17':{file:'radio-shanghai-opera.m4a',volume:.28,lowpass:3600},
  '24':{file:'sewing-machine-later.m4a',volume:.40,mechanical:true},
  '36':{file:'television-news.m4a',volume:.20,lowpass:4800},
  '52':{file:'toy-car-memory.m4a',volume:.25},
  '68':{file:'family-play.m4a',volume:.23}
 };
 let context,output,current=null,visit=null,desired=null,generation=0,confusion=0;
 const buffers=new Map(),failed=new Set(),voices=new Set();
 function fadeOut(voice){
  if(!voice||voice.retiring)return;voice.retiring=true;
  const t=context.currentTime;voice.envelope.gain.cancelScheduledValues(t);
  voice.envelope.gain.setTargetAtTime(0,t,.16);
  voice.source.stop(t+.9);
 }
 function loadFile(file){
  if(!buffers.has(file))buffers.set(file,fetch('assets/audio/'+file)
   .then(response=>{if(!response.ok)throw Error('Audio unavailable');return response.arrayBuffer();})
   .then(bytes=>context.decodeAudioData(bytes))
   .catch(()=>{failed.add(file);return null;}));
  return buffers.get(file);
 }
 // A brief mechanical hesitation follows confusion; no wedding music is attached to this memory.
 function updateTreadle(){
  if(!current?.mechanical||current.retiring)return;
  const elapsed=context.currentTime-current.started,period=4.8-1.2*confusion;
  const silent=confusion>.2&&elapsed>3&&(elapsed%period)>period-(.18+.9*confusion);
  const target=silent?0:1;
  if(current.gateTarget!==target){current.gateTarget=target;current.gate.gain.setTargetAtTime(target,context.currentTime,.012);}
 }
 async function start(age,token){
  const buffer=await loadFile(clips[age].file);
  if(!buffer||token!==generation||desired!==age)return;
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),envelope=context.createGain();
  const gate=context.createGain();gate.gain.value=1;
  source.buffer=buffer;filter.type='lowpass';filter.frequency.value=clips[age].lowpass||7200;
  envelope.gain.value=0;source.connect(filter);filter.connect(gate);gate.connect(envelope);envelope.connect(output);
  const voice={source,filter,gate,envelope,retiring:false,mechanical:!!clips[age].mechanical,started:context.currentTime,gateTarget:1};voices.add(voice);current=voice;
  source.onended=()=>{source.disconnect();filter.disconnect();gate.disconnect();envelope.disconnect();voices.delete(voice);if(current===voice)current=null;};
  source.start(voice.started);envelope.gain.setTargetAtTime(clips[age].volume,context.currentTime,.5);
 }
 window.MemoryAudio={
  init(ctx,destination){context=ctx;output=destination;},
  update({enabled,memory,age,quiet,visible,confusion:level=0}){
   if(!context)return;confusion=Math.max(0,Math.min(1,Number(level)||0));updateTreadle();
   // A selected memory plays once per visit; finished clips never restart per frame.
   if(memory!==visit){visit=memory;desired=null;generation++;fadeOut(current);current=null;}
   const next=enabled&&!quiet&&visible&&clips[age]?age:null;
   if(next===desired)return;
   desired=next;const token=++generation;fadeOut(current);current=null;
   if(next)void start(next,token);
  },
  stop(){desired=null;generation++;for(const voice of voices)fadeOut(voice);current=null;},
  status(){return{age:desired,playing:!!current,loaded:buffers.size,failed:[...failed],treadlePaused:!!current?.mechanical&&current.gateTarget===0};}
 };
 addEventListener('pagehide',()=>window.MemoryAudio.stop());
})();
