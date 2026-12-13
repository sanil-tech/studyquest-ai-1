"""Validate and wire complete prepared Leda audio to the isolated audit draft."""
import array, concurrent.futures, io, json, pathlib, re, sys, urllib.request, wave
source=pathlib.Path(__file__).resolve().parent
plan=json.loads((source/"plan-audio-leda25.json").read_text())["slots"]
incoming=json.load(sys.stdin)
assert set(incoming)==set(plan) and len(plan)==103
files=set()
for k,text in plan.items():
    a=incoming[k]
    assert a["text"]==text and a["model"]=="gemini_2_5_flash_tts" and a["voice"]=="Leda", k
    assert re.fullmatch(r"https://media\.base44\.com/files/public/6a3f271e41dc4ee0d0d5abdf/[0-9a-f]{32}_speech_[0-9a-f]{8}\.audio",a["url"]), k
    files.add(a["url"])
def scan(url):
    with urllib.request.urlopen(url,timeout=15) as h: raw=h.read()
    with wave.open(io.BytesIO(raw),"rb") as f:
        assert (f.getnchannels(),f.getsampwidth(),f.getframerate())==(1,2,24000)
        a=array.array("h",f.readframes(f.getnframes()))
    assert a and max(map(abs,a))>330
    d=len(a)/24000
    assert .2<d<50
    return d
with concurrent.futures.ThreadPoolExecutor(6) as pool:
    ds=dict(zip(files,pool.map(scan,files)))
target=pathlib.Path("src/data/kssr/sukatanLedaClips.json")
draft=json.loads(target.read_text())
draft["kenali-jisim"]=incoming
target.write_text(json.dumps(draft,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"matched":len(plan),"files":len(files),"longer_than_18s":{k:round(ds[a["url"]],2) for k,a in incoming.items() if ds[a["url"]]>18}},ensure_ascii=False))
