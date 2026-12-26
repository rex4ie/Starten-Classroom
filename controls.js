const [,level,lesson]=location.pathname.split('/')
document.querySelector('.logo').textContent=level
document.querySelector('.brand strong').textContent=unit.title
document.title=unit.title
const tg=document.querySelector('option[value=telegram]')
tg.disabled=!unit.telegramReady
if(tg.disabled)tg.textContent+=' · configure_bot.py'
let skipKind,expected
function askSkip(kind){
 skipKind=kind
 expected=kind==='lesson'?'SKIP LESSON '+lesson:'SKIP PAGE '+activePage()
 $('prefs').close()
 $('skipTitle').textContent=kind==='lesson'?'رد کردن درس '+lesson:'رد کردن صفحهٔ '+activePage()
 $('phraseRequired').textContent=expected
 $('confirmation').value=''
 $('confirmAction').disabled=true
 $('confirmSkip').showModal()
 $('confirmation').focus()
}
click('skipPage',()=>askSkip('page'))
click('skipLesson',()=>askSkip('lesson'))
click('cancelSkip',()=>$('confirmSkip').close())
$('confirmation').oninput=e=>$('confirmAction').disabled=e.target.value!==expected
$('skipForm').onsubmit=async e=>{
 e.preventDefault()
 if($('confirmation').value!==expected)return
 $('confirmAction').disabled=true
 let leave=true
 if(skipKind==='lesson')s.skippedLesson=true
 else{
  const page=activePage()
  s.skippedPages=[...new Set([...(s.skippedPages||[]),page])]
  let next=s.i
  if(l[0]===page)while(next<L.length&&L[next][0]===page)next++
  if(next<L.length){
   show(next,false,false)
   scene(route().find(g=>(g.page||l[0])!==page)||null,false)
   leave=false
  }
 }
 save();await queue
 if($('status').textContent.includes('انجام نشد')){$('confirmAction').disabled=false;alert('ذخیره انجام نشد');return}
 $('confirmSkip').close()
 if(leave)location.href='/'
}