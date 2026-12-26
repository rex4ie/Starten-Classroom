const art={settings:'M3 6h8m4 0h6M3 18h3m4 0h11M3 12h12m4 0h2 M11 4h4v4h-4z M6 16h4v4H6z M15 10h4v4h-4z',grammar:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',test:'M8 5H4v17h16V5h-4M8 3h8v4H8z M8 14l3 3 5-6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',repeat:'M4 10a8 8 0 1 1 1 7M4 4v6h6',target:'M4 9V5h4m8 0h4v4m0 6v4h-4m-8 0H4v-4 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',fit:'M5 2h10l4 4v16H5z M14 2v5h5',prev:'M15 5l-7 7 7 7'}
function svg(path){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'}
for(const [id,path] of Object.entries(art)){
 const b=$(id),txt=b.textContent.replace(/[↻⚙⛶]/g,'').trim()
 b.innerHTML=svg(path)+(txt?'<span>'+txt+'</span>':'')
}
function playIcon(){
 if($('play').querySelector('svg'))return
 $('play').innerHTML=svg($('play').textContent==='Ⅱ'?'M8 5v14M16 5v14':'M6 4l13 8-13 8z')
}
new MutationObserver(playIcon).observe($('play'),{childList:true});playIcon()