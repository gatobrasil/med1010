// This standalone preview uses checked clip indices, not device speech synthesis.
let recordedAudio=null,recordedRun=0,recordedRate=1,recordedRepeat=1;
let recordedTimer=null,recordedAbort=null;
const recordedURLs=new Map();
function recordedStatus(message){
 let node=document.getElementById('mfAudioStatus');
 if(!node){node=document.createElement('p');node.id='mfAudioStatus';node.setAttribute('role','status');document.getElementById('app').prepend(node);}
 node.textContent=message;
}
function stopRecorded(){recordedRun++;clearTimeout(recordedTimer);recordedAbort?.abort();recordedAbort=null;recordedAudio?.pause();recordedAudio=null;}
function recordedEvent(player,event,signal){
 return new Promise((resolve,reject)=>{
  function cleanup(){player.removeEventListener(event,ready);player.removeEventListener('error',failed);signal.removeEventListener('abort',failed);}
  function ready(){cleanup();resolve();}
  function failed(){cleanup();reject(Error('Recording unavailable or cancelled'));}
  player.addEventListener(event,ready,{once:true});player.addEventListener('error',failed,{once:true});signal.addEventListener('abort',failed,{once:true});
  if(signal.aborted)failed();
 });
}
function recordedURL(batch){
 if(recordedURLs.has(batch))return recordedURLs.get(batch);
 const path=window.MEDFLUENT_RECORDED_BATCHES[batch];
 if(!path)throw Error('Missing recording');
 const url=new URL(path,document.baseURI).href;
 recordedURLs.set(batch,url);return url;
}
async function playRecorded(text){
 stopRecorded();const run=recordedRun;
 const clip=window.MEDFLUENT_RECORDED_INDEX[String(text).trim()];
 if(!clip){recordedStatus('Este trecho ainda não tem gravação inglesa. Nenhuma voz do aparelho foi usada.');return;}
 try{
  const player=new Audio(recordedURL(clip.batch));recordedAudio=player;player.preload='auto';player.playbackRate=recordedRate;
  recordedAbort=new AbortController();const signal=recordedAbort.signal;
  let remaining=recordedRepeat,finished=false;
  async function begin(){
   if(run!==recordedRun)return;
   player.playbackRate=recordedRate;
   if(player.currentTime!==clip.start){const seeked=recordedEvent(player,'seeked',signal);player.currentTime=clip.start;await seeked;}
   if(run!==recordedRun)return;
   await player.play();if(run!==recordedRun){player.pause();return;}
   recordedStatus('Reproduzindo gravação · inglês americano · voz sintética.');schedule();
  }
  function schedule(){
   clearTimeout(recordedTimer);
   if(run!==recordedRun||finished||player.paused)return;
   recordedTimer=setTimeout(()=>{boundary();schedule();},Math.max(10,Math.min(100,(clip.end-player.currentTime)*1000/player.playbackRate)));
  }
  function boundary(){
   if(run!==recordedRun||player.currentTime<clip.end||finished)return;
   player.pause();clearTimeout(recordedTimer);
   if(--remaining>0){void begin().catch(()=>{if(run===recordedRun)recordedStatus('Não foi possível repetir. Toque em Ouvir novamente.');});}
   else{finished=true;recordedStatus('Áudio inglês concluído.');}
  }
  player.ontimeupdate=boundary;
  player.onratechange=schedule;
  player.onerror=()=>{if(run===recordedRun)recordedStatus('Não foi possível abrir esta gravação. Mantenha a pasta audio junto ao aplicativo.');};
  recordedStatus('Preparando gravação em inglês…');
  const loaded=recordedEvent(player,'loadedmetadata',signal);player.load();await loaded;
  await begin();
 }catch{if(run===recordedRun)recordedStatus('Áudio bloqueado. Abra o projeto completo no Chrome ou Edge; toque em Ouvir para iniciar.');}
}
speak=text=>{void playRecorded(text);};
const recordedVoice=window.MF11.voice;
window.MF11.voice=function(){
 recordedVoice();
 const select=document.getElementById('mfDevice');const label=document.querySelector('label[for="mfDevice"]');
 select?.remove();label?.remove();
 const card=document.getElementById('mfRate').closest('section');
 for(const paragraph of card.querySelectorAll('p')){
  if(paragraph.id==='mfAudioStatus')continue;
  paragraph.textContent=paragraph.textContent.includes('Sem áudio')?'Reprodução por gravações inglesas incluídas no projeto. Nunca usamos voz portuguesa.':Object.keys(window.MEDFLUENT_RECORDED_INDEX).length.toLocaleString('pt-BR')+' trechos gravados em inglês americano. Revisão pedagógica integral pendente.';
 }
 document.getElementById('mfPlay').onclick=()=>playRecorded(units[0].words[Number(document.getElementById('mfPhrase').value)][0]);
 const rate=document.getElementById('mfRate'),repeat=document.getElementById('mfRepeat');
 rate.value=String(recordedRate);repeat.value=String(recordedRepeat);
 rate.onchange=e=>{recordedRate=Number(e.target.value);if(recordedAudio)recordedAudio.playbackRate=recordedRate;};
 repeat.onchange=e=>recordedRepeat=Number(e.target.value);
 document.getElementById('mfStopSound').onclick=()=>{stopRecorded();recordedStatus('Áudio interrompido.');};
 const note=document.createElement('p');note.textContent=Object.keys(window.MEDFLUENT_RECORDED_INDEX).length.toLocaleString('pt-BR')+' trechos gravados em inglês americano; reprodução sem voz do aparelho.';
 document.getElementById('app').prepend(note);
};
pages['Voz e prática']=window.MF11.voice;
const oldRecordedRoles=window.MF11.roles;
window.MF11.roles=function(i=0){oldRecordedRoles(i);wireRecordedRoles();};
function wireRecordedRoles(){
 const listen=document.getElementById('mfRoleListen');
 if(listen)listen.onclick=()=>playRecorded(document.getElementById('mfRoleText').textContent);
 const rate=document.getElementById('mfRate'),repeat=document.getElementById('mfRepeat');
 if(rate){rate.value=String(recordedRate);rate.onchange=e=>{recordedRate=Number(e.target.value);if(recordedAudio)recordedAudio.playbackRate=recordedRate;};}
 if(repeat){repeat.value=String(recordedRepeat);repeat.onchange=e=>recordedRepeat=Number(e.target.value);}
 const stop=document.getElementById('mfStopSound');if(stop)stop.onclick=()=>{stopRecorded();recordedStatus('Áudio interrompido.');};
}
pages['Diálogos por papéis']=()=>window.MF11.roles();
new MutationObserver(()=>{
 const button=document.getElementById('mfRoleListen');
 if(button&&!button.dataset.recorded){button.dataset.recorded='true';wireRecordedRoles();}
}).observe(document.getElementById('app'),{childList:true,subtree:true});
document.querySelectorAll('#nav button').forEach(button=>{
 if(button.dataset.page==='Voz e prática')button.onclick=()=>{localOpen('Voz e prática');};
 if(button.dataset.page==='Diálogos por papéis')button.onclick=()=>{localOpen('Diálogos por papéis');};
});
document.getElementById('nav').addEventListener('click',stopRecorded,true);
document.getElementById('app').addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(button&&!/ouvir|pronúncia|🔊|repetir/i.test(button.textContent))stopRecorded();
},true);
window.addEventListener('beforeunload',()=>{stopRecorded();recordedURLs.clear();});