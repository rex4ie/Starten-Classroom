import tempfile,threading,json,shutil
from pathlib import Path
import classroom as c
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as t,sync_playwright() as pw:
    c.LIB=Path(t)
    for level in ['A1','A2','B1']:
        shutil.copytree(c.ROOT/'demo',c.LIB/level/'1')
    server=c.ThreadingHTTPServer(('127.0.0.1',0),c.Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(channel='msedge' if __import__('os').name=='nt' else None)
    p=b.new_page()
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    url='http://127.0.0.1:'+str(server.server_port)
    for level in ['demo','A1','A2','B1']:
        p.goto(url+'/'+level+'/1/')
        print(level,errors)
        p.wait_for_function('photo.naturalWidth>0')
        assert p.evaluate("prefs.source==='mic'")
        p.click('#settings')
        p.select_option('[data-pref=zoom]','vertical')
        assert p.evaluate("$('focus').style.width==='100%'")
        p.select_option('[data-pref=zoom]','off')
        assert p.evaluate("$('focus').style.opacity==='0'")
        p.click('#skipPage')
        p.fill('#confirmation','wrong')
        assert p.is_disabled('#confirmAction')
        p.fill('#confirmation','SKIP PAGE 1')
        p.click('#confirmAction')
        p.wait_for_function('s.i===2')
        p.click('#settings');p.click('#skipLesson')
        p.fill('#confirmation','SKIP LESSON 1')
        p.click('#confirmAction')
        p.wait_for_url(url+'/')
        s=c.read(c.LIB/level/'1')
        assert s['skippedPages']==[1] and s['skippedLesson'] and not s['done']
    assert not errors,errors
    b.close();server.shutdown()
    print('PASS')