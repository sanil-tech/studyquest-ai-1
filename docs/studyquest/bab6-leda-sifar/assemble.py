"""Report coverage or wire a complete, verified Leda 2.5 mission into this draft.

Run from the app root; no deployment or production records are touched.
"""
import argparse, json, re
from pathlib import Path

root = Path(__file__).resolve().parent
target = Path("src/data/kssr/sukatanLedaClips.json")
model = "gemini_2_5_flash_tts"
app = "6a3f271e41dc4ee0d0d5abdf"
media = re.compile(r"https://media\.base44\.com/files/public/" + app + r"/[A-Za-z0-9_.-]+\.(?:wav|audio)")
plan = json.loads((root/"plan.json").read_text())
raw = json.loads((root/"generated.json").read_text())
composites_file = root/"composites.json"
composites = json.loads(composites_file.read_text()) if composites_file.exists() else {}
special = {f"soalan-5-pilihan-{i}":letter for i,letter in enumerate("ACB")}

def cover(mid, slots):
    ready = {}
    for slot, text in slots.items():
        special_slot = mid=="ukur-panjang" and slot in special
        asset = composites.get(slot,{}) if special_slot else raw.get(text,{})
        if (asset.get("text") != text or asset.get("voice") != "Leda"
            or asset.get("model") != model or not media.fullmatch(asset.get("url",""))):
            continue
        if special_slot and (asset.get("pause_ms") != 220 or asset.get("letter") != special[slot]):
            continue
        ready[slot] = asset
    return ready

parser=argparse.ArgumentParser()
parser.add_argument("--apply", metavar="COMPLETE_MISSION", choices=list(plan))
args=parser.parse_args()
report = {}
for mid,item in plan.items():
    slots=item["slots"]
    found=cover(mid,slots)
    report[mid]={"title":item["title"],"ready":len(found),"total":len(slots)}
print(json.dumps(report,ensure_ascii=False,indent=2))
if args.apply:
    mid=args.apply
    ready=cover(mid,plan[mid]["slots"])
    if len(ready)!=len(plan[mid]["slots"]):
        raise SystemExit("Incomplete or untrusted draft; no runtime files changed.")
    live=json.loads(target.read_text())
    live[mid]=ready
    target.write_text(json.dumps(live,ensure_ascii=False,indent=2)+"\n")
