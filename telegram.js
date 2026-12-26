async function telegramInput(btn,out,accept){
 if(active?.btn===btn){cancelSpeech();return}
 cancelSpeech();pause();book.pause()
 const id=version,label=btn.textContent,controller=new AbortController()
 function finish(cancel){controller.abort();btn.textContent=label;if(active?.btn===btn)active=null;if(cancel)out.replaceChildren()}
 active={btn,finish}
 btn.textContent='لغو درخواست';out.textContent='اتصال به تلگرام…'
 let req={op:'begin'},last=null
 try{
  while(id===version){
   const r=await fetch('telegram',{method:'POST',signal:controller.signal,body:JSON.stringify(req)})
   const data=await r.json()
   if(id!==version)return
   if(data.error){out.textContent=({expired:'زمان تمام شد. دوباره تلاش کن.',long:'پیام باید کوتاه‌تر از ۳۰ ثانیه باشد.',conflict:'ربات در برنامهٔ دیگری فعال است. از یک ربات اختصاصی استفاده کن.'})[data.error]||'اتصال به تلگرام ممکن نشد. اینترنت و تنظیمات ربات را بررسی کن.';return}
   if('text' in data){
    finish(false)
    if(data.text)accept(data.text)
    else out.textContent='صدایی تشخیص داده نشد. دوباره تلاش کن.'
    return
   }
   if(last!==data.pin){
    last=data.pin
    let link=document.createElement('a')
    link.textContent='@'+data.name;link.dir='ltr';link.target='_blank';link.rel='noreferrer'
    link.href='https://t.me/'+data.name+(data.pin?'?start='+data.pin:'')
    out.replaceChildren(data.pin?'برای اتصال، این ربات را باز کن و Start را بزن یا کد را بفرست: ':'حالا یک پیام صوتی آلمانی حداکثر ۳۰ ثانیه‌ای به این ربات بفرست: ',link)
    if(data.pin)out.append('  '+data.pin)
   }
   req={op:'poll',id:data.id}
  }
 }catch(e){if(id===version)out.textContent='ارتباط قطع شد. دوباره تلاش کن.'}
 finally{if(id===version)finish(false)}
}