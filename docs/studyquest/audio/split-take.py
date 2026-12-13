"""Inspect pauses or split a reviewed mono 24 kHz PCM16 recording losslessly."""
import argparse
import array
import hashlib
import json
import pathlib
import sys
import wave

def pause_intervals(samples, rate, db=-43, minimum=.12):
    step = rate // 100
    threshold = (32768 * 10**(db / 20))**2
    start = None
    pauses = []
    for i in range(0, len(samples), step):
        chunk = samples[i:i+step]
        speaking = bool(chunk) and sum(x*x for x in chunk) / len(chunk) > threshold
        if not speaking and start is None:
            start = i
        if speaking and start is not None:
            if (i-start)/rate >= minimum:
                pauses.append((start/rate, i/rate))
            start = None
    if start is not None and (len(samples)-start)/rate >= minimum:
        pauses.append((start/rate, len(samples)/rate))
    return pauses

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=("inspect","split"))
    parser.add_argument("file", type=pathlib.Path)
    parser.add_argument("--cuts", nargs="+", type=float)
    parser.add_argument("--outdir", type=pathlib.Path)
    args = parser.parse_args()
    with wave.open(str(args.file), "rb") as f:
        if (f.getnchannels(), f.getsampwidth(), f.getframerate(), f.getcomptype()) != (1,2,24000,"NONE"):
            raise ValueError("Expected mono PCM16 at 24000 Hz.")
        params, pcm = f.getparams(), f.readframes(f.getnframes())
    samples = array.array("h", pcm)
    if sys.byteorder != "little":
        samples.byteswap()
    if not samples or max(map(abs,samples)) <= 330:
        raise ValueError("Missing speech.")
    rate = params.framerate
    pauses = pause_intervals(samples,rate)
    if args.mode=="inspect":
        print(json.dumps({"duration":len(samples)/rate,"pauses":[[round(x,3),round(y,3),round(y-x,3)] for x,y in pauses]},indent=2))
        return
    if not args.outdir or not args.cuts or args.cuts!=sorted(set(args.cuts)):
        raise ValueError("Supply ordered unique cut times and --outdir.")
    margin=.025
    for cut in args.cuts:
        if not any(a+margin<=cut<=b-margin for a,b in pauses):
            raise ValueError(f"Cut at {cut} does not fall safely inside a pause.")
    edges = [0]+[round(t*rate) for t in args.cuts]+[len(samples)]
    result=[]
    rebuilt=[]
    for i,(a,b) in enumerate(zip(edges,edges[1:])):
        part=pcm[2*a:2*b]
        sample=samples[a:b]
        if len(sample)<rate*.2 or max(map(abs,sample),default=0)<=330:
            raise ValueError(f"Slice {i} has no usable speech.")
        rebuilt.append(part)
        result.append({"index":i,"start":a/rate,"end":b/rate,"pcm_sha256":hashlib.sha256(part).hexdigest()})
    assert b"".join(rebuilt)==pcm
    args.outdir.mkdir(parents=True,exist_ok=True)
    for i,part in enumerate(rebuilt):
        with wave.open(str(args.outdir/f"{i:02d}.wav"),"wb") as f:
            f.setparams(params)
            f.writeframes(part)
    print(json.dumps({"master_pcm_sha256":hashlib.sha256(pcm).hexdigest(),"parts":result},indent=2))
if __name__=="__main__":
    main()



