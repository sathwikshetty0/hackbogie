from pathlib import Path
import subprocess,sys
sys.path.insert(0,str(Path('.voice-temp').resolve()))
import numpy as np, lameenc, json,onnxruntime as rt
from kokoro_onnx import Kokoro
root=Path('.voice-temp')
opt=rt.SessionOptions()
opt.intra_op_num_threads=3
engine=Kokoro.from_session(rt.InferenceSession(str(root/'m.onnx'),opt,providers=['CPUExecutionProvider']),str(root/'v.bin'))
out=Path('public/narration')
out.mkdir(exist_ok=True)
stories=subprocess.check_output(["node","--experimental-strip-types","--input-type=module","-e","import {stories} from './src/lib/definitions.ts';process.stdout.write(JSON.stringify(stories))"])
for id,case in json.loads(stories).items():
 for i,k in enumerate(['opening','turn','challenge']):
  path=out/f"{id}-{i}.mp3"
  if path.exists() and '--replace' not in sys.argv: continue
  line=case[k].replace('06:00.',"Six in the morning.").replace('03:00.',"Three A M.").replace('120','a hundred and twenty').replace('S2','coach S two').replace('SIM','sim').replace('‘','').replace('’',"'")
  a,rate=engine.create(line,voice='af_heart',speed=.99,lang='en-us')
  a=np.concatenate([a,np.zeros(int(rate*.38))])
  enc=lameenc.Encoder()
  enc.set_bit_rate(80)
  enc.set_in_sample_rate(rate)
  enc.set_channels(1)
  enc.set_quality(2)
  samples=np.array(a*28000/max(.4,np.max(abs(a))),dtype=np.int16)
  path.write_bytes(enc.encode(samples.tobytes())+enc.flush())
  print(path,round(len(a)/rate,1),flush=True)

