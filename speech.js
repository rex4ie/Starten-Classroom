const german=new Audio()
let active=null,version=0
function cancelSpeech(){
 version++
 german.pause()
 if(active)active.finish(true)
}
function listenGerman(){
 cancelSpeech();pause();book.pause()
 german.src=targets[s.i][1];german.playbackRate=parseFloat($('speed').value)
 german.play().catch(()=>{$('heard').textContent='صدای نمونه پخش نشد.'})
}
async function dictate(btn,out,accept){
 if(!unit.voskReady){out.textContent='برای تشخیص گفتار، مدل آلمانی Vosk را طبق README نصب کنید.';return}
 if(prefs.source==='telegram')return telegramInput(btn,out,accept)
 if(active?.btn===btn){active.finish(false);return}
 cancelSpeech();pause();book.pause()
 const id=version, label=btn.textContent
 let stream,ctx,timer,rec,parts=[],discard=false
 const release=()=>{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());btn.textContent=label;if(active?.btn===btn)active=null}
 function finish(cancel){
  discard=cancel
  if(rec?.state==='recording')rec.stop()
  release()
  if(cancel)out.textContent=''
 }
 try{
  out.textContent='اجازهٔ میکروفون را تأیید کن.'
  stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}})
  if(id!==version){release();return}
  ctx=new AudioContext()
  rec=new MediaRecorder(stream)
  rec.ondataavailable=e=>parts.push(e.data)
  rec.onstop=async()=>{
   release()
   try{
    if(discard||id!==version)return
    out.textContent='در حال تشخیص گفتار…'
    const decoded=await ctx.decodeAudioData(await new Blob(parts).arrayBuffer())
    const off=new OfflineAudioContext(1,Math.ceil(decoded.duration*16000),16000)
    const src=off.createBufferSource();src.buffer=decoded;src.connect(off.destination);src.start()
    const samples=(await off.startRendering()).getChannelData(0)
    const body=Int16Array.from(samples,v=>Math.round(Math.max(-1,Math.min(1,v))*32767))
    const res=await fetch('recognize',{method:'POST',body})
    if(!res.ok)throw Error()
    const {text}=await res.json()
    if(id!==version)return
    if(text)accept(text)
    else out.textContent='واژه‌ای تشخیص داده نشد. کمی بلندتر دوباره بگو.'
   }catch{if(id===version)out.textContent='صدا خوانده نشد. دوباره امتحان کن.'}
   finally{ctx.close()}
  }
  rec.start();active={btn,finish};btn.textContent='■ توقف';out.textContent='به آلمانی بگو و توقف را بزن. حداکثر ۱۲ ثانیه.'
  timer=setTimeout(()=>finish(false),12000)
 }catch{release();ctx?.close();out.textContent='میکروفون در دسترس نیست. مجوز میکروفون مرورگر را بررسی کن.'}
}
function norm(t){return t.toLowerCase().replaceAll("ß","ss").replace(/[^a-zäöü0-9 ]/g,'').replace(/\s+/g,' ').trim()}
function speaking(){
 $('example').hidden=!targets[s.i][1];const target=targets[s.i][0]
 $('sample').textContent=target
 $('heard').textContent=''
 $('speak').onclick=()=>dictate($('speak'),$('heard'),text=>{
  const ok=norm(text)===norm(target)
  $('heard').textContent='شنیدم «'+text+'» '+(ok?'✓ واژه‌ها مطابق نمونه بود.':'دوباره گوش کن و تکرار کن. تشخیص صدا ممکن است اشتباه کند.')
  s.speech??={}
  let row=s.speech[s.i]??={tries:0,matches:0}
  row.tries++;if(ok)row.matches++;save()
 })
 $('sayChoice').hidden=l.length===7
 $('sayChoice').onclick=()=>dictate($('sayChoice'),$('heard'),text=>{
  let key=norm(text),idx=['eins','zwei'].indexOf(key)
  if(idx<0)idx=l.slice(7,9).findIndex(a=>norm(a)===key)
  if(idx<0){$('heard').textContent='شنیدم «'+text+'». برای گزینهٔ اول eins و برای دومی zwei بگو.';return}
  $('heard').textContent='شنیدم «'+text+'»'
  $('answers').children[idx].click()
 })
}
function addMic(box){
 let input=box.querySelector('input'),mic=document.createElement('button'),hint=document.createElement('small')
 mic.type='button';mic.textContent='🎙 پاسخ صوتی';mic.style.margin='6px'
 mic.onclick=()=>dictate(mic,hint,text=>{
  if(input.readOnly)return
  input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}))
  hint.textContent='متن را پیش از ثبت بررسی کن.'
 })
 box.append(mic,hint)
}
$('quiz').addEventListener('close',cancelSpeech)
window.addEventListener('pagehide',cancelSpeech)
$('example').onclick=listenGerman
book.addEventListener('play',cancelSpeech)