const defaults={theme:'dark',size:17,shade:63,height:34,delay:3,tracks:true,motion:true,source:'mic',zoom:'precise',automatic:true,speed:'1×'}
let prefs={...defaults},timer,pausedBook=false
function applyPrefs(){
 let root=document.documentElement
 root.classList.toggle('light',prefs.theme==='light'||prefs.theme==='system'&&matchMedia('(prefers-color-scheme: light)').matches)
 $('speak').textContent=prefs.source==='telegram'?'ارسال با تلگرام':'🎙 تکرار کن'
 root.classList.toggle('still',!prefs.motion)
 root.classList.toggle('noMic',prefs.source==='off')
 root.style.setProperty('--size',prefs.size+'px')
 root.style.setProperty('--shade',prefs.shade/100)
 root.style.setProperty('--height',prefs.height+'svh');if(l)camera()
 automatic=prefs.automatic;
 $('speed').value=prefs.speed
 $('speed').onchangeRate?.()
 for(let el of document.querySelectorAll('[data-pref]')){
  let k=el.dataset.pref
  if(el.type==='checkbox')el.checked=prefs[k];else el.value=prefs[k]
 }
 $('delayLabel').textContent=prefs.delay+' ثانیه'
 $('sizeLabel').textContent=prefs.size+' px'
}
function storePrefs(){s.preferences={...prefs};save()}
function initPrefs(){
 prefs={...defaults,...s.preferences};delete prefs.spoken;if(!unit.telegramReady&&prefs.source==='telegram')prefs.source='mic';applyPrefs()
 for(let el of document.querySelectorAll('[data-pref]')){
  el.oninput=()=>{prefs[el.dataset.pref]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;applyPrefs()}
  el.onchange=storePrefs
 }
}
click('settings',()=>{pause();book.pause();cancelSpeech();$('prefs').showModal()})
click('resetPrefs',()=>{prefs={...defaults};applyPrefs();storePrefs()})
click('closePrefs',()=>$('prefs').close())
function stopTimer(){clearInterval(timer);timer=null;$('pending').hidden=true}
function playBook(){
 pause();cancelSpeech();pausedBook=false;book.currentTime=0
 book.play().catch(e=>{if(e.name!=='AbortError')$('msg').textContent='برای شنیدن، دکمهٔ صدای کتاب را بزن.'})
}
function waitBook(){
 let remaining=prefs.delay
 const render=()=>{$('remaining').textContent='صدای کتاب تا '+remaining+' ثانیه'}
 if(!remaining)return playBook()
 $('pending').hidden=false;render()
 timer=setInterval(()=>{if(--remaining<=0)playBook();else render()},1000)
}
click('now',playBook);click('cancel',stopTimer)
function hasRecording(){return guide?!!guide.track:!!l[3]}
let readingTimer,readingUntil,remainingRead=0
function stopReading(){
 clearTimeout(readingTimer)
 if(running)remainingRead=Math.max(0,readingUntil-performance.now())
}
function start(reset=false){
 stopTimer();pausedBook=false;cancelSpeech();book.pause()
 if(hasRecording()){
  if(prefs.tracks)waitBook()
  else if(!reset)playBook()
  return
 }
 if(guide&&!$('help').hidden)return
 if(!guide&&l.length>7){$('msg').textContent='حالا پاسخ را انتخاب کن.';return}
 if(!automatic){if(!reset)onward(false);return}
 clearTimeout(readingTimer)
 const ms=(!reset&&remainingRead)||Math.max(6000,($('caption').textContent.trim().split(/\s+/).length*450+2000)/parseFloat(prefs.speed))
 remainingRead=0;running=true;readingUntil=performance.now()+ms;$('play').textContent='Ⅱ'
 readingTimer=setTimeout(()=>{running=false;remainingRead=0;onward(true)},ms)
}
book.onplay=()=>{pause();pausedBook=false;$('play').textContent='Ⅱ';book.playbackRate=parseFloat(prefs.speed)}
book.onpause=()=>{if(!running)$('play').textContent='▶'}
book.onended=()=>{pausedBook=false;if(guide)return;$('msg').textContent=l.length>7?'حالا پاسخ را انتخاب کن.':'تمرین را انجام بده و بعد «بعدی» را بزن.'}
click('listen',playBook)
click('play',()=>{
 if(timer)return stopTimer()
 if(!book.paused){pausedBook=true;book.pause();return}
 if(pausedBook){book.play();return}
 running?pause():start()
})
$('speed').onchangeRate=()=>{book.playbackRate=parseFloat($('speed').value)}
$('speed').onchange=()=>{prefs.speed=$('speed').value;$('speed').onchangeRate();storePrefs()}
new ResizeObserver(()=>{if(l)camera()}).observe(stage)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})