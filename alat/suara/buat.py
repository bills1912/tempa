"""Memotong rekaman ElevenLabs per adegan menjadi klip per langkah, memeriksanya dengan Whisper, dan memperbarui manifes.
Cara merekam ada di docs/suara-visual.md. Pakai: python3 alat/suara/buat.py <folder rekaman>"""
import difflib, hashlib, json, os, re, subprocess, sys
import librosa, numpy as np, soundfile as sf
from faster_whisper import WhisperModel

SINI = os.path.dirname(os.path.abspath(__file__)); AKAR = os.path.abspath(f'{SINI}/../..')
KELUAR, MANIFES, FPS = f'{AKAR}/public/suara', f'{AKAR}/src/modulvisual/suara-manifes.json', 12
daftar = json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--no-warnings', f'{SINI}/daftar.ts'], text=True))
asr = WhisperModel('small', compute_type='int8', cpu_threads=2)
polos = lambda s: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', s)).strip()
kata = lambda s: re.findall(r'[a-z0-9]+', polos(s).lower())

def potong(f, langkah, b):
    """Titik potong: jeda paling sunyi di sekitar batas kata antar langkah."""
    y, sr = librosa.load(f, sr=None, mono=True); y16 = librosa.resample(y, orig_sr=sr, target_sr=16000)
    dengar = [(k, w.start, w.end) for s in asr.transcribe(y16, language=b, word_timestamps=True)[0] for w in s.words for k in kata(w.word)]
    naskah = [(k, i) for i, t in enumerate(langkah) for k in kata(t)]; huruf_n = ''.join(k for k, _ in naskah); huruf_d = ''.join(k for k, *_ in dengar)
    milik = [i for k, i in naskah for _ in k]; mulai = [(s + (e - s) * j / len(k)) for k, s, e in dengar for j in range(len(k))]
    pasang = [(milik[a + n], mulai[c + n]) for a, c, l in difflib.SequenceMatcher(None, huruf_n, huruf_d, False).get_matching_blocks() if l > 2 for n in range(l)]
    h = int(.01 * sr); rms = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y), h)]); halus = np.convolve(rms, np.ones(12) / 12, 'same'); batas = [0]
    for i in range(1, len(langkah)):
        a = max(t for n, t in pasang if n < i); c = min(t for n, t in pasang if n >= i and t > a); p, q = int((a - .1 if re.match(r'\d', polos(langkah[i])) else max(a - .1, c - .8)) * 100), int((c + .1) * 100) + 1
        batas.append(int((p + np.argmin(halus[p:q])) * h))
    cocok = difflib.SequenceMatcher(None, huruf_n, huruf_d, False).ratio()
    return [y[p:q] for p, q in zip(batas, batas[1:] + [len(y)])], sr, cocok, ' '.join(k for k, *_ in dengar)

def rapikan(y, sr):
    ada = np.where(np.abs(y) > .01)[0]; return np.concatenate([y[max(0, ada[0] - int(.05 * sr)):ada[-1] + int(.18 * sr)], np.zeros(int(.12 * sr))])

manifes = json.load(open(MANIFES))
for f in sorted(os.listdir(sys.argv[1])):
    m = re.match(r'(id|en)-(.+)\.mp3$', f)
    if not m: continue
    b, k = m.groups(); isi = [d for d in daftar if d['bahasa'] == b and (d['cek'] if k == 'cek' else d['kunci'] == k and not d['cek'])]
    klip, sr, cocok, dgr = potong(f'{sys.argv[1]}/{f}', [d['teks'] for d in isi], b)
    print(f'{cocok:.2f} {f}: ' + ' '.join(f'{len(x)/sr:.1f}' for x in klip) + (f' | {dgr}' if cocok < .93 else ''), flush=True)
    for d, y in zip(isi, klip):
        a = rapikan(y, sr); n = f"{b}/{d['kunci']}-{d['i']}"; berkas = f"{n}.{hashlib.sha1(a.tobytes()).hexdigest()[:8]}.mp3"
        sf.write('/tmp/jadi.wav', a, sr); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/jadi.wav', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '1', '-b:a', '64k', f'{KELUAR}/{berkas}'], check=True)
        g = sr // FPS; e = np.array([np.sqrt(np.mean(a[i:i + g] ** 2)) for i in range(0, len(a), g)]); e = np.clip(e / (np.percentile(e, 92) + 1e-6), 0, 1)
        if n in manifes and manifes[n]['f'] != berkas and os.path.exists(f"{KELUAR}/{manifes[n]['f']}"): os.remove(f"{KELUAR}/{manifes[n]['f']}")
        manifes[n] = {'f': berkas, 'd': round(len(a) / sr, 2), 'm': ''.join(str(int(round(x * 9))) for x in e)}
json.dump(manifes, open(MANIFES, 'w'), indent=0)
