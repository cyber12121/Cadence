"""Generate inert offline chapters from the numbered HTML files in the supplied directory."""
import sys,json,re
from pathlib import Path
from bs4 import BeautifulSoup,Comment
source=Path(sys.argv[1])
units=[]
total=0
allowed=set('section h2 h3 h4 h5 ul ol li p span div em strong b br table thead tbody tr td th select option input details summary small del strike u code i'.split())
for n in range(1,146):
    html=(source/f'unit-{n:03d}.html').read_text(encoding='utf-8-sig')
    doc=BeautifulSoup(html,'html.parser')
    assert int(doc.body['data-unit'])==n
    title=doc.body['data-unit-title'].strip()
    root=doc.main
    for node in root.find_all(string=lambda t:isinstance(t,Comment)):node.extract()
    for node in root.select('script,style,button,.unit-nav,.completion-banner,.feedback,.btn-row,.reveal-arrow'):node.decompose()
    for node in root.select('div.reveal'):
        head=node.select_one('.reveal-head')
        if head:
            node.name='details'
            head.name='summary'
    for node in root.select('a'):
        m=re.search(r'unit-(\d+)\.html',node.get('href',''))
        if m and 1<=int(m[1])<=145:
            node.name='button'
            node.attrs={'data-a':'unit','data-v':str(int(m[1])),'class':['cross']}
        else:node.unwrap()
    for node in root.find_all(True):
        if node.name=='button':continue
        if node.name not in allowed:node.unwrap();continue
        attrs={k:v for k,v in node.attrs.items() if k in ('value','placeholder','readonly','colspan','rowspan','start','data-answer','selected','disabled')}
        if node.get('class'):attrs['class']=['mu-'+x for x in node.get('class') if re.fullmatch(r'[\w-]+',x)]
        if node.get('id') in ('theory','exercises','answers','summary'):attrs['id']=node['id']
        if node.name=='input' and 'value' not in attrs and node.get('data-locked'):attrs['value']=node['data-locked']
        node.attrs=attrs
    sections=[root.find('section',id=x) for x in ('theory','exercises','answers','summary')]
    assert all(sections),n
    first=root.find('section')
    assert first is not sections[0]
    blocks=[str(first)+str(sections[0])]+[str(x) for x in sections[1:]]
    inputs=sections[1].select('[data-answer]:not([readonly]):not([disabled])')
    assert len(inputs)>0,n
    assert sum(x.count('data-answer=') for x in blocks)==html.count('data-answer='),n
    for field in inputs:
        assert field.find_parent(class_='mu-exercise'),(n,field)
    total+=len(inputs)
    units.append(dict(title=title,parts=blocks,count=len(inputs)))
data=json.dumps(units,ensure_ascii=False,separators=(',',':'))
out=Path(__file__).resolve().parent/'app/src/main/assets/murphy.js'
out.write_text("'use strict';\nconst Murphy="+data+";\n",encoding='utf8')
print(len(units),'units',total,'graded fields',out.stat().st_size,'bytes')
