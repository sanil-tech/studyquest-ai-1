"""Match reviewed Leda WAVs to the live-version option bank with fail-closed cues."""
import json, collections
from pathlib import Path
tmp=Path('/tmp/sq-number-voice')
plans=json.loads((tmp/'plan.json').read_text())
pcm=json.loads((tmp/'pcm.json').read_text())
fixed=json.loads((tmp/'generated.json').read_text()) if (tmp/'generated.json').exists() else {}
out, omitted, thresholds={},[],collections.Counter()
for q in plans:
    if q['excluded']:continue
    m,k=q['m'],q['k']; name=m+':'+k
    replacement=fixed.get(name,{})
    data=replacement.get('pcm') or pcm.get(name,{})
    d=data.get('duration',0); pauses=data.get('pauses',[])
    n=len(q['choices'])
    trailing=next((a for a,b in reversed(pauses) if b>=d-.025 and d-a>=.12),d)
    last=min(trailing+.065,d)
    limits=[max(2.75,.18*len(s)) for s in q['spokenOptions']]
    for threshold in (.42,.36,.30,.24,.19):
        gaps=[(a,b) for a,b in pauses if a>.16 and b<d-.025 and b-a>=threshold][-n:]
        if len(gaps)!=n:continue
        lens=[(gaps[i+1][0] if i+1<n else trailing)-b for i,(_,b) in enumerate(gaps)]
        if not all(.19<=length<=limits[i] for i,length in enumerate(lens)):continue
        times=[[round(b-.032,3),round((gaps[i+1][0]+.055 if i+1<n else last),3)] for i,(a,b) in enumerate(gaps)]
        out.setdefault(m,{})[k]={**{c:q[c] for c in ('stem','choices','version')},'url':replacement.get('url') or q['url'],'baseUrl':q['sourceUrl'],'anchor':q['anchor'],'duration':round(d,3),'times':times,'sha':data['sha256'],'replacement':bool(replacement)}
        thresholds[threshold]+=1
        break
    else: omitted.append({**q,'pcm':data})
Path('src/data/kssr/bab1ChoiceCues.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
(tmp/'omitted.json').write_text(json.dumps(omitted))
print('covered',sum(len(v) for v in out.values()),thresholds)
for q in omitted:print(q['m'],q['k'],q['choices'],q['pcm'])
