"""Build a private unit from local copies of learner-owned PDFs and MP3s."""
import argparse,json,re,shutil
from pathlib import Path
import pymupdf
from classroom import LIB

def prepare(level,number):
    folder=LIB/level/str(number)
    recipe=json.loads((folder/'build.json').read_text('utf-8-sig'))
    unit=recipe['unit']
    def source(name):
        p=(LIB/level/'sources'/name).resolve()
        if not p.is_relative_to((LIB/level/'sources').resolve()) or not p.is_file():
            raise ValueError('Missing or unsafe source: '+name)
        return p
    def output(name):
        if not re.fullmatch(r'(pages|track|voice)/[a-zA-Z0-9_-]+\.(jpg|mp3)',name):raise ValueError(name)
        p=folder/name
        p.parent.mkdir(exist_ok=True)
        return p
    def box(b):
        a,y,c,d=b
        if not(0<=a<c<=100 and 0<=y<d<=100):raise ValueError(b)
    if not unit['steps'] or not unit['title']:raise ValueError('Missing lesson')
    for row in unit['steps']+unit.get('guides',[]):
        box(row['box'])
        for b in row.get('parts',[]):box(b)
        if 'times' in row and len(row['times'])+1!=len(row['parts']):raise ValueError('Check speaker times')
        if 'choices' in row and (len(row['choices'])!=2 or not row['question'] or row['answer'] not in (1,2)):raise ValueError('Check choices')
        if row.get('page') and str(row['page']) not in recipe['pages']:raise ValueError('Missing page mapping')
        if row.get('track') and 'track/'+str(row['track'])+'.mp3' not in recipe.get('audio',{}):raise ValueError('Missing track mapping')
    for row in unit.get('workbook',[]):
        if 'ab'+str(row[0]) not in recipe['pages']:raise ValueError('Missing workbook page')
    for key,(pdf,n) in recipe['pages'].items():
        if not re.fullmatch(r'(ab)?[0-9]+',key) or n<1:raise ValueError(key)
        with pymupdf.open(source(pdf)) as doc:
            page=doc[n-1]
            scale=1700/page.rect.width
            page.get_pixmap(matrix=pymupdf.Matrix(scale,scale)).save(str(output('pages/'+key+'.jpg')),jpg_quality=90)
    for dest,name in recipe.get('audio',{}).items():
        if not dest.endswith('.mp3') or not name.lower().endswith('.mp3'):raise ValueError('Use MP3 files')
        shutil.copyfile(source(name),output(dest))
    dest=folder/'unit.json'
    dest.write_text(json.dumps(unit,ensure_ascii=False,indent=2),'utf8')
    print('Prepared',dest)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('level',choices=['A1','A2','B1'])
    parser.add_argument('lesson',type=int)
    args=parser.parse_args()
    if args.lesson<1:parser.error('Use a positive lesson number')
    prepare(args.level,args.lesson)
