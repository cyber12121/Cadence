from pathlib import Path
import sys,os,subprocess,shutil
root=Path(__file__).resolve().parent.parent
out=root/'build'/'screens'
out.mkdir(parents=True,exist_ok=True)
for p in (root/'app/src/main/assets').glob('*'):
    if p.is_file():shutil.copyfile(p,out/p.name)
for p in ['device.js','screens.js']:shutil.copyfile(root/'tests'/p,out/p)
index=out/'index.html'
index.write_text(index.read_text(encoding='utf8').replace('<script src="course','<script src="device.js" defer></script><script src="course').replace('</body>','<script src="screens.js" defer></script></body>'),encoding='utf8')
if '--fixtures' in sys.argv:
    frames='plus31Studio plus31Picture plus31Sounds plus31Dictate plus31Memory plus31Profile plus31Stats plus31Library plus31Size plus31Reminder pipIntro pipGame pipStress pipGap pipChart pipWords focus22 words22 empty22 details22 vocabBank22 retry22 captionPicker savedPicker captionSetup captionConsent savedConsent lab21 choose21 sound21 video21 shadow21 bundle21 caption20 journal20 daily20 consent20 take20 packs10 quiz10 score10 brain10 recall10 bench10 report10 story10 think10 health10 models10 start8 month8 recover8 caps8 privacy8 setD8 network8 evidence8 flag8 partial8 clip8 examiner8 hour7 plan7 studio7 drill7 advanced7 map7 month7 setC7 resume7 repair7 labs liveListen hiddenPassage weekPlan weekSheet examGap examTimed examDialog route targeted targetReview examRead examUsage examWrite examWritten examHub examPaper examScore examTalk voiceSetup challenges listening quiz skillMap weekly longPlan deepGrammar usage checkReport home returning practice live noKey adaptive setup monthly record report progress progressOverview progressHistory tutor settings auto providers models voiceTest catalog modelReply call recap draft finished consent recall sharing plain monthReport sounds word book lesson5 ex5 ownTopic summaryTopic ownDebate liveSmall callSmall shadow retell review vocab upgrade debate switch check placement soloReport levels geminiReport geminiConsent feedbackForm feedbackPreview feedbackSaved feedbackNote coachPreview roundPreview36 coachReport coachPlan coachRewrites coachWords coachSounds coachPatterns'.split()
    gallery='<body style="background:#deded9;margin:0;display:flex;gap:10px;flex-wrap:wrap">'
    for f in frames:
        w=336 if f.endswith('Small') else 380
        gallery+=f'<iframe src="index.html#{f}" style="width:{w}px;height:760px;border:0"></iframe>'
    (out/'gallery.html').write_text(gallery+'</body>',encoding='utf8')
    sys.exit()
path=Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
for v in sys.argv[1:] or ['home','levels','practice','setup','record','report','progress','settings','returning','small']:
    fixture=out/(v+'.html')
    w=336 if v.lower().endswith('small') else 400
    fixture.write_text(f'<body style="background:#ddd;margin:0"><iframe src="index.html#{v}" style="width:{w}px;height:866px;border:0"></iframe></body>',encoding='utf8')
    args=[str(path),'--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--hide-scrollbars','--virtual-time-budget=1800','--user-data-dir='+str(Path(os.environ['TEMP'])/'CadencePreview'),'--window-size='+'520,900','--screenshot='+str(out/(v+'.png')),fixture.as_uri()]
    try:
        p=subprocess.run(args,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=24,creationflags=subprocess.CREATE_NO_WINDOW)
        print(v,p.returncode,flush=True)
        if not (out/(v+'.png')).exists():sys.exit('Edge produced no image. Use --fixtures to generate the gallery instead.')
    except Exception as ex:
        print(ex);break
