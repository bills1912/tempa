import glob,numpy as np
from gguf import GGUFReader,GGUFWriter,GGMLQuantizationType as Q,quants,GGUFValueType as T
f=glob.glob('/root/.cache/huggingface/hub/models--ggml-org--VoxCPM2-GGUF/snapshots/*/mmproj*')[0]
r=GGUFReader(f); arch=r.fields['general.architecture'].contents(); w=GGUFWriter('mm-q8.gguf',arch)
for k,v in r.fields.items():
    if k.startswith('GGUF.') or k=='general.architecture': continue
    c=v.contents(); 
    if v.types[0]==T.ARRAY: w.add_array(k,c)
    else: w.add_key_value(k,c,v.types[0])
n=0
for t in r.tensors:
    if t.tensor_type==Q.BF16 and len(t.shape)==2 and t.shape[0]%32==0:
        d=quants.quantize(quants.dequantize(t.data,Q.BF16),Q.Q8_0); w.add_tensor(t.name,d,raw_dtype=Q.Q8_0); n+=1
    else: w.add_tensor(t.name,t.data,raw_dtype=t.tensor_type)
w.write_header_to_file(); w.write_kv_data_to_file(); w.write_tensors_to_file(); w.close(); print(n,len(r.tensors))
