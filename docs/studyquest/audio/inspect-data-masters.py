"""Download fixed Leda masters, record evidence; never modify a source WAV."""
import array, hashlib, io, json, sys, urllib.request, wave, importlib.util
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location("split_take",Path(__file__).with_name("split-take.py"))
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
def inspect(item):
 key,url=item
 try:
  with urllib.request.urlopen(url,timeout=25) as response: data=response.read()
  with wave.open(io.BytesIO(data),"rb") as wav:
   assert (wav.getnchannels(),wav.getsampwidth(),wav.getframerate(),wav.getcomptype())==(1,2,24000,"NONE")
   pcm=wav.readframes(wav.getnframes())
  samples=array.array("h",pcm)
  assert samples and max(map(abs,samples))>330
  if sys.byteorder!="little": samples.byteswap()
  return key,{"duration":len(samples)/24000,"pauses":[[round(a,3),round(b,3)] for a,b in module.pause_intervals(samples,24000)],"sha256":hashlib.sha256(pcm).hexdigest()}
 except Exception as e:
  return key,{"error":str(e)}
with ThreadPoolExecutor(6) as p:
 print(json.dumps(dict(p.map(inspect,json.load(sys.stdin).items()))))


