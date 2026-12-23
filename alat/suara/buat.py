"""Merekam narasi visual modul dengan Supertonic 3 (OpenRAIL-M), lalu memeriksa kejelasannya dengan Whisper.
pip install supertonic faster-whisper soundfile jiwer librosa ; butuh ffmpeg dan node. Hanya naskah yang berubah yang direkam ulang."""
import hashlib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf, jiwer, librosa
from supertonic import TTS
from faster_whisper import WhisperModel

AKAR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KELUAR, MANIFES = f'{AKAR}/public/suara', f'{AKAR}/src/modulvisual/suara-manifes.json'
SUARA = {False: ('F1', 1.02), True: ('M5', 1.04)}
HZ, FPS = 44100, 12

daftar = json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--no-warnings', f'{AKAR}/alat/suara/daftar.ts'], text=True))
lama = json.load(open(MANIFES)) if os.path.exists(MANIFES) else {}
tts = asr = None

ANGKA = {'id': {'nol': 0, 'satu': 1, 'dua': 2, 'tiga': 3, 'empat': 4, 'lima': 5, 'enam': 6, 'tujuh': 7, 'delapan': 8, 'sembilan': 9}, 'en': {'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9}}
def rapikan(s, b):
    s = re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('-', ' '))
    return ' '.join(str(ANGKA[b].get(k, k)) for k in s.replace('apapun', 'apa pun').replace('taip', 'type').replace('tipe', 'type').replace('masukan ', 'masukkan ').split())

def rekam(d):
    global tts, asr
    tts = tts or TTS(); asr = asr or WhisperModel('small', compute_type='int8')
    nama, laju = SUARA[d['cek']]; terbaik = None
    for coba in range(3):
        np.random.seed(coba * 101 + 7)
        a = tts.synthesize(d['teks'], voice_style=tts.get_voice_style(nama), lang=d['bahasa'], total_steps=16, speed=laju, silence_duration=0.25)[0][0]
        ada = np.where(np.abs(a) > 0.012)[0]; a = a[max(0, ada[0] - 1500):ada[-1] + 5000]
        y = librosa.resample(a, orig_sr=HZ, target_sr=16000).astype(np.float32)
        dengar = ' '.join(x.text for x in asr.transcribe(y, language=d['bahasa'], beam_size=1)[0])
        w = jiwer.wer(rapikan(d['teks'], d['bahasa']), rapikan(dengar, d['bahasa']))
        if terbaik is None or w < terbaik[0]: terbaik = (w, a, dengar)
        if w < 0.2: break
    return terbaik

baru, catatan = {}, []
for d in daftar:
    k = f"{d['bahasa']}/{d['kunci']}-{d['i']}"
    h = hashlib.sha1(json.dumps([d['teks'], SUARA[d['cek']]]).encode()).hexdigest()[:8]
    berkas = f'{k}.{h}.mp3'; tujuan = f'{KELUAR}/{berkas}'
    if k in lama and lama[k]['f'] == berkas and os.path.exists(tujuan): baru[k] = lama[k]; continue
    w, a, dengar = rekam(d); os.makedirs(os.path.dirname(tujuan), exist_ok=True)
    sf.write('/tmp/jadi.wav', a, HZ)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/jadi.wav', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=9', '-ar', str(HZ), '-ac', '1', '-b:a', '64k', tujuan], check=True)
    n = HZ // FPS; e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a), n)]); e = np.clip(e / (np.percentile(e, 92) + 1e-6), 0, 1)
    baru[k] = {'f': berkas, 'd': round(len(a) / HZ, 2), 'm': ''.join(str(int(round(x * 9))) for x in e)}
    catatan.append((w, k, d['teks'], dengar)); print(f'{w:.2f} {len(a)/HZ:5.1f}s {k}', flush=True)
    json.dump({**lama, **baru}, open(MANIFES, 'w'), indent=0)
json.dump(baru, open(MANIFES, 'w'), indent=0)
pakai = {v['f'] for v in baru.values()}
for b in ('id', 'en'):
    for f in os.listdir(f'{KELUAR}/{b}'):
        if f'{b}/{f}' not in pakai: os.remove(f'{KELUAR}/{b}/{f}')
for w, k, t, x in sorted(catatan, reverse=True)[:16]: print(f'\n{w:.2f} {k}\n  naskah: {t}\n  dengar: {x}')
