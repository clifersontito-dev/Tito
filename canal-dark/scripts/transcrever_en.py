import json, sys, subprocess
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
audio = np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","f32le","-"]), np.float32)
segs, _ = m.transcribe(audio, language="en", word_timestamps=True, vad_filter=False)
words = [{"w": w.word.strip(), "start": round(w.start,3), "end": round(w.end,3)} for s in segs for w in s.words]
json.dump(words, open(sys.argv[2],"w"), ensure_ascii=False)
print(len(words), "palavras")
