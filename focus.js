const frames=unit.steps.map(r=>r.box),parts=unit.steps.map(r=>r.parts)
const guides=(unit.guides||[]).map((g,id)=>({...g,id}))
const concepts=new Set(guides.filter(g=>g.kind==='concept').map(g=>g.id))
const methodOnly=new Set(guides.filter(g=>g.kind==='help').map(g=>g.id))
const questions=unit.steps.map(r=>r.question)
let guide=null,part=0,whole=false,pan=null,locked=false
const extras=()=>guides.filter(a=>a.step===s.i)
// Keep instruction-only views accessible from the topic selector without forcing a stop.
const route=()=>extras().filter(g=>!methodOnly.has(g.id))
function presentText(g){
 const optional=g?!concepts.has(g.id):!unit.steps[s.i].concept
 const q=!g&&l.length>7?questions[s.i]:''
 $('question').textContent=q||''
 $('question').hidden=!q
 $('help').open=false
 $('help').hidden=!optional
 $(optional?'help':'lessonText').append($('explanation'))
}
function activePage(){return guide?.page||l[0]}
function frame(){return guide?.box||parts[s.i]?.[part]||frames[s.i]}
function transform(){paper.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'}
function camera(all=whole){
 if(!photo.naturalWidth||!l)return
 whole=all
 const w=stage.clientWidth,h=stage.clientHeight,r=photo.naturalHeight/photo.naturalWidth
 let [a,b,c,d]=frame().map(n=>n/100);if(prefs.zoom==='vertical'){a=0;c=1}
 const note=$('note'),margin=w<700?10:22
 const visible=!all&&!noteOff
 note.hidden=!visible
 $('toggleNote').setAttribute('aria-pressed',String(visible))
 const side=w>=850&&(c-a)/(r*(d-b))<3.2
 const leading=side?(a+c>1):(b+d>1)
 const space=side?Math.min(432,Math.max(342,w*.32)):Math.min(730,w-2*margin)
 Object.assign(note.style,{width:space+'px',maxHeight:(side?h-2*margin:Math.min(h*.62,h*(1-prefs.height/100)))+'px',left:(side?(leading?margin:w-space-margin):(w-space)/2)+'px',top:side?'50%':leading?margin+'px':'auto',bottom:!side&&!leading?margin+'px':'auto',transform:side?'translateY(-50%)':'none'})
 const reserved=visible?(side?space:note.offsetHeight)+margin:0
 let fw=w-(side?reserved:0),fh=h-(side?0:reserved)
 let cx=fw/2+(side&&leading?reserved:0),cy=fh/2+(!side&&leading?reserved:0)
 const pad=Math.min(34,fw*.05,fh*.1)
 paper.style.width=w+'px'
 z=all?Math.min((w-12)/w,(h-12)/(w*r)):Math.min((fw-2*pad)/(w*(c-a)),(fh-2*pad)/(w*r*(d-b)))
 x=cx-w*z*(all?.5:(a+c)/2);y=cy-w*r*z*(all?.5:(b+d)/2)
 Object.assign($('focus').style,{left:a*100+'%',top:b*100+'%',width:(c-a)*100+'%',height:(d-b)*100+'%',opacity:all||prefs.zoom==='off'?0:1,outlineWidth:2/z+'px',borderRadius:9/z+'px'})
 transform()
}
function drawPage(){
 whole=false;locked=false;part=0
 $('pageLabel').textContent='صفحهٔ '+activePage()
 const src='pages/'+activePage()+(unit.demo?'.svg':'.jpg')
 stage.style.setProperty('--page','url('+src+')');if(photo.getAttribute('src')!==src)photo.src=src
 else camera(false)
 $('parts').replaceChildren()
 if(!guide&&parts[s.i])parts[s.i].forEach((_,j)=>{
  const b=document.createElement('button');b.textContent=j+1;b.ariaLabel='بخش '+(j+1)
  b.onclick=()=>{locked=true;pick(j)};$('parts').append(b)
 })
 mark()
}
function mark(){[...$('parts').children].forEach((b,i)=>b.classList.toggle('selected',i===part))}
function pick(j){part=j;mark();camera(false)}
book.addEventListener('timeupdate',()=>{
 if(!unit.steps[s.i].times||guide||locked||book.paused)return
 const j=unit.steps[s.i].times.filter(t=>book.currentTime>=t).length
 if(part!==j)pick(j)
})
photo.onload=()=>camera(false)
function zoom(k,cx=stage.clientWidth/2,cy=stage.clientHeight/2){
 if(z*k<.08||z*k>10)return
 locked=true;x+=(cx-x)*(1-k);y+=(cy-y)*(1-k);z*=k;transform()
}
click('plus',()=>zoom(1.25));click('minus',()=>zoom(.8))
click('fit',()=>{locked=true;camera(true)});click('target',()=>{locked=false;camera(false)})
const points=new Map()
function anchor(){
 let [a,b]=points.values()
 if(!a)return null
 return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,0]
}
stage.onpointerdown=e=>{if(e.target.closest('button,aside'))return;points.set(e.pointerId,[e.clientX,e.clientY]);pan=anchor();stage.setPointerCapture(e.pointerId);paper.style.transition='none'}
stage.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 points.set(e.pointerId,[e.clientX,e.clientY]);const n=anchor(),rect=stage.getBoundingClientRect()
 if(pan[2]&&n[2])zoom(n[2]/pan[2],pan[0]-rect.left,pan[1]-rect.top)
 x+=n[0]-pan[0];y+=n[1]-pan[1];pan=n;transform()
}
stage.onlostpointercapture=e=>{points.delete(e.pointerId);pan=anchor();if(!pan)paper.style.transition=''}
stage.ondblclick=e=>{if(!e.target.closest('aside'))camera(!whole)}
function panel(){
 const list=extras()
 $('chapters').hidden=!list.length
 $('chapters').replaceChildren()
 for(const [j,g] of [...list,null].entries()){
  const op=new Option(g?g.title:'تمرین اصلی',j);op.selected=g===guide;$('chapters').add(op)
 }
 $('chapters').onchange=e=>scene(list[+e.target.value]||null,true)
}
function scene(g,run){
 pause();book.pause();cancelSpeech();pausedBook=false;const changed=s.guide!==(g?.id??null)
 guide=g;s.guide=g?.id??null
 if(changed&&run)save()
 $('listenAgain').hidden=!g?.track
 if(g?.track)book.src='track/'+g.track+'.mp3'
 else if(!g&&l[3]&&book.getAttribute('src')!=='track/'+l[3]+'.mp3')book.src='track/'+l[3]+'.mp3'
 $('title').textContent=g?.title||l[4];$('caption').textContent=g?.text||l[6];$('phrase').textContent=g?.phrase||l[5]
 $('meta').textContent='گام '+(s.i+1)+' از '+L.length+'   /   '+(g?'راهنمای صفحه':l.length>7?'تمرین':l[3]?'شنیدن':'آموزش')
 presentText(g)
 $('practice').open=false
 $('activities').hidden=!!g
 $('prev').disabled=!s.i&&g===route()[0]
 $('next').textContent=g?'ادامه':s.i===L.length-1?'پایان':'بعدی'
 remainingRead=0
 $('skip').hidden=!g
 $('returnGuide').hidden=!!g||!extras().length
 document.querySelector('aside').scrollTop=0
 panel();drawPage()
 if(run){if(matchMedia('(max-width:960px)').matches)window.scrollTo(0,0);start(true)}
}
function onward(run){
 if(guide){scene(route().find(g=>g.id>guide.id)||null,run);return}
 advance(run)
}
click('listenAgain',()=>playBook())
click('skip',()=>{scene(null,true);save()})
click('returnGuide',()=>scene(route()[0]||extras()[0],running))
click('prev',()=>{
 let list=route().filter(g=>!guide||g.id<guide.id),j=list.length
 if(j>0)scene(list[j-1],true)
 else if(s.i){show(s.i-1,false,false);start(true);save()}
})
click('next',()=>onward(true))
let noteOff=false
click('toggleNote',()=>{noteOff=whole?false:!noteOff;camera(false)})
new ResizeObserver(()=>{if(l&&!whole&&!noteOff)camera(false)}).observe($('note'))
