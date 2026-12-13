"""Install a full prepared mission manifest only after exact text and audio validation."""
import argparse, array, hashlib, io, json, pathlib, re, sys, urllib.request, wave
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
p=argparse.ArgumentParser()
p.add_argument("mission")
p.add_argument("plan",type=pathlib.Path,help="JSON of all missions or {title,slots} for one")
p.add_argument("--apply",action="store_true")
args=p.parse_args()
all_plans=json.loads(args.plan.read_text())
plan=(all_plans if "slots" in all_plans else all_plans[args.mission])["slots"]
m=json.load(sys.stdin)
assert set(m)==set(plan),f'{len(m)} provided vs {len(plan)} planned'
groups=defaultdict(list)
for key,t in plan.items():
    d=m[key]; u=d["url"]
    assert d["text"]==t and d["voice"]=="Leda" and d["model"]=="gemini_2_5_flash_tts",key
    assert re.fullmatch(r"https://media\.base44\.com/files/public/6a3f271e41dc4ee0d0d5abdf/[A-Za-z0-9_.-]+\.(?:wav|audio)",u),key
    if d.get("recording_group"):
        assert d.get("master_pcm_sha256") and len(d.get("range_seconds",[]))==2,key
        groups[d["recording_group"]].append((key,d))
files=sorted({d["url"] for d in m.values()})
def fetch(url):
    with urllib.request.urlopen(url,timeout=18) as r:b=r.read()
    with wave.open(io.BytesIO(b),"rb") as f:
        assert (f.getnchannels(),f.getsampwidth(),f.getframerate())==(1,2,24000)
        data=f.readframes(f.getnframes())
    s=array.array("h",data)
    assert s and max(map(abs,s))>300, url
    return data
with ThreadPoolExecutor(6) as exe: audio=dict(zip(files,exe.map(fetch,files)))
for name,a in groups.items():
    a.sort(key=lambda row:row[1]["range_seconds"][0])
    right=0
    assert len(a)>=2
    for k,v in a:
        x,y=v["range_seconds"]
        assert abs(x-right)<.0001 and y>x and abs(len(audio[v["url"]])-(y-x)*48000)<2.01,k
        right=y
    assert len({v["master_pcm_sha256"] for _,v in a})==1,name
    assert hashlib.sha256(b"".join(audio[v["url"]] for _,v in a)).hexdigest()==a[0][1]["master_pcm_sha256"],name
if args.apply:
    path=pathlib.Path("src/data/kssr/sukatanLedaClips.json")
    old=json.loads(path.read_text());old[args.mission]=m
    path.write_text(json.dumps(old,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"mission":args.mission,"slots":len(m),"files":len(files),"verified_groups":len(groups),"groups_hold_exact_pcm":True,"installed_in_current_branch":args.apply},ensure_ascii=False))
