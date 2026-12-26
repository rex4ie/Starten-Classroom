"""Loopback classroom. Unit assets are opt-in, never serve the source library."""
import json, mimetypes, os, re, threading, webbrowser, sys
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from html import escape
ROOT=Path(__file__).resolve().parent
LIB=ROOT/'private'
lock=threading.Lock()
model=None
def speech(audio):
    global model
    import vosk
    with lock:
        if model is None:model=vosk.Model(str(ROOT/'models/vosk-model-small-de-0.15'))
    d=vosk.KaldiRecognizer(model,16000)
    words=[]
    for i in range(0,len(audio),8000):
        if d.AcceptWaveform(audio[i:i+8000]):words.append(json.loads(d.Result())['text'])
    return ' '.join(words+[json.loads(d.FinalResult())['text']]).strip()
def load(path,default=None):
    return json.loads(path.read_text('utf-8-sig')) if path.exists() else default
def read(folder):
    p=folder/'PROGRESS.md'
    if not p.exists():return dict(i=0,done=[],wrong=[],correct=[])
    return json.loads(p.read_text('utf8').split('<!-- state ')[1].split(' -->')[0])
def save(folder,state,unit):
    folder.mkdir(parents=True,exist_ok=True)
    row=unit['steps'][state['i']]
    lines=['# '+unit['title'],f"Page {row['page']} · Step {state['i']+1} · {row['title']}"]
    for k in ['done','wrong','correct','skippedPages','skippedLesson','tests','grammar','workbook','passed','speech']:
        if k in state:lines.append('- '+k+' '+json.dumps(state[k],ensure_ascii=False))
    lines.append('<!-- state '+json.dumps(state)+' -->')
    tmp=folder/'progress.tmp'
    tmp.write_text('\n'.join(lines),'utf8')
    tmp.replace(folder/'PROGRESS.md')
def library():
    cards=[]
    for level in ('A1','A2','B1'):
        links=[]
        for p in sorted((LIB/level).glob('*/unit.json'),key=lambda p:p.parent.name.zfill(5)):
            if not re.fullmatch('[1-9][0-9]*',p.parent.name):continue
            try:
                u=load(p);state=read(p.parent)
                label='رد شده' if state.get('skippedLesson') else 'قبول' if state.get('passed') else 'گام '+str(state['i']+1)
                links.append(f'<a href="/{level}/{p.parent.name}/">{escape(u["title"])} · {label}</a>')
            except Exception:links.append('Check '+escape(str(p.relative_to(ROOT))))
        cards.append('<article><h2>'+level+'</h2>'+(''.join(links) or 'درس آماده نیست · راهنمای README را به عامل خود بدهید.')+'</article>')
    return (ROOT/'library.html').read_text('utf8').replace('<!--levels-->',''.join(cards))
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def reply(self,data,mime='application/json'):
        if isinstance(data,(dict,list)):data=json.dumps(data)
        if isinstance(data,str):data=data.encode()
        self.send_response(200);self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers()
        self.wfile.write(data)
    def route(self,post=False):
        origin='127.0.0.1:'+str(self.server.server_port)
        if self.headers.get('Host')!=origin or post and self.headers.get('Origin')!='http://'+origin:return self.send_error(403)
        if self.path=='/' and not post:return self.reply(library(),'text/html; charset=utf-8')
        match=re.fullmatch(r'/(A1|A2|B1|demo)/([1-9][0-9]*)/([A-Za-z0-9./_-]*)',self.path)
        if not match:return self.send_error(404)
        level,num,file=match.groups()
        folder=LIB/level/num
        base=ROOT/'demo' if level=='demo' else folder
        u=load(base/'unit.json')
        if not u:return self.send_error(404)
        if post:
            n=int(self.headers.get('Content-Length','0'))
            if n<0 or n>1000000:return self.send_error(413)
            data=self.rfile.read(n)
            if file=='recognize':return self.reply(dict(text=speech(data)))
            if file=='telegram':
                import telegram_voice
                return self.reply(telegram_voice.action(json.loads(data),speech))
            if file!='save':return self.send_error(404)
            state=json.loads(data)
            with lock:
                save(folder,state,u)
                if 'preferences' in state:
                    LIB.mkdir(exist_ok=True)
                    (LIB/'preferences.json').write_text(json.dumps(state['preferences']),'utf8')
            return self.reply({})
        if file=='unit.js':
            import shutil
            u['telegramReady']=bool(shutil.which('ffmpeg') and (LIB/'bot.token').is_file())
            u['voskReady']=(ROOT/'models/vosk-model-small-de-0.15/am/final.mdl').is_file()
            return self.reply('const unit='+json.dumps(u),'application/javascript')
        if file=='data':
            state=read(folder);state['preferences']=load(LIB/'preferences.json',{})
            steps=[];targets=[]
            for r in u['steps']:
                a=[r['page'],0,100,r.get('track',0),r['title'],r['phrase'],r['help']]
                if 'choices' in r:a.extend([*r['choices'],str(r['answer'])])
                steps.append(a);targets.append([r.get('target',r['phrase']),r.get('sample','')])
            return self.reply([steps,state,targets])
        if not file:file='index.html'
        if file in ('index.html','studio.css','classroom.css','player.js','focus.js','icons.js','speech.js','telegram.js','controls.js','Vazirmatn.woff2'):p=ROOT/file
        elif re.fullmatch(r'(pages|voice|track)/[\w-]+\.(jpg|mp3|svg)',file):
            p=(base/file).resolve()
            if not p.is_relative_to(base.resolve()):return self.send_error(403)
        else:return self.send_error(404)
        if not p.is_file():return self.send_error(404)
        self.reply(p.read_bytes(),mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
    def do_GET(self):
        try:self.route()
        except (BrokenPipeError,ConnectionResetError):pass
        except Exception:self.send_error(500,'Check unit.json and progress')
    def do_POST(self):
        try:self.route(True)
        except Exception:self.reply({'error':'connection'})
if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    url='http://127.0.0.1:'+str(server.server_port)
    print(url,flush=True)
    if '--no-browser' not in sys.argv:webbrowser.open(url)
    server.serve_forever()
