"""Read only: validate a mission's exact planned Leda 2.5 clips."""
import argparse, array, concurrent.futures, io, json, urllib.request, wave
from pathlib import Path

p=argparse.ArgumentParser()
p.add_argument("mission")
p.add_argument("--partial",action="store_true")
args=p.parse_args()
root=Path(__file__).resolve().parent
read=lambda f:json.loads((root/f).read_text())
plan=read("plan.json")[args.mission]["slots"]
source=read("generated.json")
comb=read("composites.json") if args.mission=="ukur-panjang" else {}
assets={}
for slot,text in plan.items():
    a=comb.get(slot) if args.mission=="ukur-panjang" and slot.startswith("soalan-5-pilihan-") else source.get(text)
    if not a: continue
    assert a["text"]==text and a["voice"]=="Leda" and a["model"]=="gemini_2_5_flash_tts",slot
    assert a["url"].startswith("https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/"),slot
    assets[slot]=a
if len(assets)!=len(plan) and not args.partial:
    raise SystemExit(f"Incomplete: {len(assets)}/{len(plan)}")
def verify(url):
    with urllib.request.urlopen(url,timeout=18) as h: data=h.read()
    with wave.open(io.BytesIO(data),"rb") as w:
        assert (w.getnchannels(),w.getsampwidth(),w.getframerate())==(1,2,24000)
        x=array.array("h",w.readframes(w.getnframes()))
    bins=[i for i in range(0,len(x),240) if max(map(abs,x[i:i+240]),default=0)>330]
    assert bins and 0.25 < len(x)/24000 < 50
    jumps=[(b-a)/24000 for a,b in zip(bins,bins[1:])]
    return round(len(x)/24000,3),max(jumps,default=0)
urls=sorted(set(x["url"] for x in assets.values()))
with concurrent.futures.ThreadPoolExecutor(6) as pool: metrics=dict(zip(urls,pool.map(verify,urls)))
for slot,a in comb.items():
    if slot in assets:
        assert 0.19 <= metrics[a["url"]][1] <= 0.4,slot
print(json.dumps({"verified_slots":len(assets),"total_slots":len(plan),
                  "distinct_files":len(urls),"longer_than_18s":[s for s,a in assets.items() if metrics[a["url"]][0]>18]},
                 ensure_ascii=False))
