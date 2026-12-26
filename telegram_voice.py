import os,requests,subprocess,threading,time,secrets,json,re
from pathlib import Path
folder=Path(__file__).resolve().parent/'private'
pair=folder/'paired.json'
lock=threading.Lock()
pending={}
def token():
 return (folder/'bot.token').read_text().strip()
def api(method,**params):
 r=requests.post('https://api.telegram.org/bot'+token()+'/'+method,json=params,timeout=12)
 if r.status_code==409:raise ValueError('conflict')
 if not r.ok:raise ValueError('connection')
 return r.json()['result']
def download(voice):
 if voice.get('duration',0)>30 or voice.get('file_size',0)>2000000:raise ValueError('long')
 info=api('getFile',file_id=voice['file_id'])
 if info.get('file_size',0)>2000000:raise ValueError('long')
 path=info['file_path']
 if not re.fullmatch(r'voice/[a-zA-Z0-9_-]+\.(oga|ogg|opus)',path):raise ValueError('format')
 with requests.get('https://api.telegram.org/file/bot'+token()+'/'+path,stream=True,timeout=15) as r:
  r.raise_for_status()
  data=r.raw.read(2000001)
 if len(data)>2000000 or not data.startswith(b'OggS'):raise ValueError('format')
 return decode(data)
def decode(data):
 return subprocess.run(['ffmpeg','-loglevel','error','-protocol_whitelist','pipe','-f','ogg','-i','pipe:0','-t','30','-ac','1','-ar','16000','-f','s16le','pipe:1'],input=data,capture_output=True,timeout=12,check=True,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0)).stdout
def action(req,recognize):
 global pending
 with lock:
  if req['op']=='begin':
   me=api('getMe')
   if api('getWebhookInfo')['url']:return {'error':'conflict'}
   saved=json.loads(pair.read_text()) if pair.exists() else {}
   uid=saved.get('uid') if saved.get('bot')==me['id'] else None
   last=api('getUpdates',offset=-1,limit=1,timeout=0,allowed_updates=['message'])
   pending=dict(id=secrets.token_hex(16),pin=secrets.token_hex(5),name=me['username'],uid=uid,bot=me['id'],until=time.monotonic()+180,offset=last[0]['update_id']+1 if last else 0)
  elif not pending or pending['id']!=req.get('id') or time.monotonic()>pending['until']:return {'error':'expired'}
  elif req['op']=='poll':
   p=pending
   for u in api('getUpdates',offset=p['offset'],timeout=3,allowed_updates=['message']):
    p['offset']=u['update_id']+1
    m=u.get('message',{});chat=m.get('chat',{})
    if chat.get('type')!='private' or chat.get('id')!=m.get('from',{}).get('id'):continue
    if not p['uid'] and m.get('text','').strip() in (p['pin'],'/start '+p['pin']):
     p['uid']=chat['id']
     pair.write_text(json.dumps(dict(uid=p['uid'],bot=p['bot'])))
    if chat['id']==p['uid'] and 'voice' in m:
     pending={}
     return {'text':recognize(download(m['voice']))}
  return dict(id=pending['id'],name=pending['name'],pin='' if pending['uid'] else pending['pin'])
if __name__=='__main__':
 try:print(api('getMe')['username'], 'webhook',bool(api('getWebhookInfo')['url']))
 except Exception as e:print(type(e).__name__)