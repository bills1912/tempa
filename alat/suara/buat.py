"""Merekam narasi visual modul dengan VoxCPM2 (Apache 2.0) lewat llama-server, lalu memeriksanya dengan Whisper.
Tiap kalimat direkam sendiri dengan arahan emosi, disambung dengan jeda, dan nadanya dipertegas bila datar.
Cara menyiapkan ada di docs/suara-visual.md. Hanya naskah yang berubah yang direkam ulang."""
import base64, hashlib, io, json, os, re, subprocess
import jiwer, librosa, numpy as np, parselmouth, requests, soundfile as sf
from parselmouth.praat import call
from faster_whisper import WhisperModel

SINI = os.path.dirname(os.path.abspath(__file__)); AKAR = os.path.abspath(f'{SINI}/../..')
KELUAR, MANIFES, SIMPAN, LATEN = f'{AKAR}/public/suara', f'{AKAR}/src/modulvisual/suara-manifes.json', '/tmp/suara-kalimat', '/tmp/laten.bin'
SERVER = os.environ.get('SUARA_SERVER', 'http://localhost:8099/tts')
VERSI, FPS, LANGKAH = 'vox1', 12, int(os.environ.get('SUARA_LANGKAH', 10))
GAYA = {'id': {'h': 'hangat, tersenyum, santai seperti mengobrol dengan teman', 't': 'menjelaskan dengan santai dan jelas, nada bercerita', 's': 'bersemangat, gembira', 'k': 'terkejut, geli, takjub', 'p': 'penasaran, bertanya, nada naik di akhir', 'y': 'yakin dan tegas, ramah', 'b': 'pelan, seperti berbagi rahasia', 'd': 'iba, lembut, sedikit sedih'},
        'en': {'h': 'warm, smiling, chatting with a friend', 't': 'relaxed and clear, storytelling tone', 's': 'excited, cheerful', 'k': 'surprised, amused, amazed', 'p': 'curious, asking, rising intonation', 'y': 'confident, friendly, emphatic', 'b': 'quiet, as if sharing a secret', 'd': 'sympathetic, gentle, a little sad'}}
JEDA = {'.': 0.32, '!': 0.32, '?': 0.42, ',': 0.12}
NADA = {False: (130, 460, 215), True: (70, 280, 160)}

daftar = json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--no-warnings', f'{SINI}/daftar.ts'], text=True))
lama = json.load(open(MANIFES)) if os.path.exists(MANIFES) else {}
os.makedirs(SIMPAN, exist_ok=True)
acuan = lambda cek, b: base64.b64encode(flac(f"{SINI}/acuan/{'cek' if cek else 'sisik'}-{b}.flac")).decode()
asr = None

def flac(f):
    y, sr = sf.read(f); b = io.BytesIO(); sf.write(b, y, sr, format='WAV'); return b.getvalue()

ANGKA = {'id': 'nol satu dua tiga empat lima enam tujuh delapan sembilan'.split(), 'en': 'zero one two three four five six seven eight nine'.split()}
def rapikan(s, b):
    s = re.sub(r"[^a-z0-9 ]", ' ', s.lower().replace("'", '').replace('-nya', 'nya').replace('taip', 'type').replace('bekslesh en ', 'backslash n ').replace('bekslesh te,', 'backslash t').replace('bekslesh', 'backslash').replace('nggak', 'gak').replace('lho', 'loh').replace('apapun', 'apa pun'))
    return ' '.join(str(ANGKA[b].index(k)) if k in ANGKA[b] else k for k in s.split())
def dengarkan(y, sr, b):
    global asr
    asr = asr or WhisperModel('small', compute_type='int8', cpu_threads=2)
    return ' '.join(x.text for x in asr.transcribe(librosa.resample(y, orig_sr=sr, target_sr=16000).astype(np.float32), language=b, beam_size=1)[0]).strip()

def pertegas(y, sr, cek, target=3.6, maks=1.6):
    lo, hi, _ = NADA[cek]; s = parselmouth.Sound(y, sr)
    m = call(s, 'To Manipulation', 0.01, lo * .8, hi * 1.15); p = call(m, 'Extract pitch tier'); n = call(p, 'Get number of points')
    if n < 5: return y, 0
    t = [call(p, 'Get time from index', i + 1) for i in range(n)]; f = np.array([call(p, 'Get value at index', i + 1) for i in range(n)])
    tengah = np.median(f); st = 12 * np.log2(f / tengah); k = float(np.clip(target / max(np.std(np.clip(st, -10, 10)), .5), 1, maks))
    if k < 1.06: return y, tengah
    call(p, 'Remove points between', 0, s.duration + 1)
    for a, b in zip(t, st): call(p, 'Add point', a, float(np.clip(tengah * 2 ** (b * k / 12), lo, hi)))
    call([p, m], 'Replace pitch tier'); return call(m, 'Get resynthesis (overlap-add)').values[0], tengah

def kalimat(teks, gaya, b, cek):
    """Rekam satu potong; ulangi dengan benih lain bila kata meleset, terlalu panjang, atau warna suara lari."""
    h = hashlib.sha1(json.dumps([VERSI, teks, gaya, b, cek]).encode()).hexdigest()[:16]; f = f'{SIMPAN}/{h}.wav'
    if os.path.exists(f): return sf.read(f)
    pilih = None
    for benih in (5, 21, 88, 131, 7):
        r = requests.post(SERVER, json={'input': f'({GAYA[b][gaya]}){teks}', 'seed': benih, 'flow_steps': LANGKAH, 'speaker_ref_b64': acuan(cek, b)}, timeout=900); r.raise_for_status()
        y, sr = bunyi(r)
        ada = np.where(np.abs(y) > 0.012)[0]
        if len(ada) < sr // 5: continue
        y = y[max(0, ada[0] - int(.03 * sr)):ada[-1] + int(.12 * sr)]; y = y / max(1e-6, np.sqrt(np.mean(y ** 2))) * 0.08
        z, f0 = pertegas(y, sr, cek); kata = len(teks.split())
        w = jiwer.wer(rapikan(teks, b), rapikan(dengarkan(y, sr, b), b)) if kata > 1 else 0
        lari = abs(12 * np.log2(max(f0, 1) / NADA[cek][2])) if f0 else 12
        nilai = w + max(0, lari - 4.5) * 0.12 + max(0, len(y) / sr / kata - 0.75) * 0.8
        if pilih is None or nilai < pilih[0]: pilih = (nilai, z, sr)
        if nilai < 0.2: break
    sf.write(f, np.clip(pilih[1], -1, 1), pilih[2]); return pilih[1], pilih[2]

_vae = None
def bunyi(r):
    """WAV dari server, atau (jauh lebih cepat di CPU) dekode laten dengan AudioVAE PyTorch bila SUARA_VAE diisi."""
    global _vae
    if not os.environ.get('SUARA_VAE'):
        y, sr = sf.read(io.BytesIO(r.content)); return (y if y.ndim == 1 else y[:, 0]), sr
    import torch
    if _vae is None:
        import importlib.util, sys
        from huggingface_hub import hf_hub_download as unduh
        sp = importlib.util.spec_from_file_location('vae2', os.environ['SUARA_VAE']); v = importlib.util.module_from_spec(sp); sys.modules['vae2'] = v; sp.loader.exec_module(v)
        _vae = v.AudioVAE(config=v.AudioVAEConfig(**json.load(open(unduh('openbmb/VoxCPM2', 'config.json')))['audio_vae_config']))
        _vae.load_state_dict(torch.load(unduh('openbmb/VoxCPM2', 'audiovae.pth'), map_location='cpu', weights_only=True)['state_dict']); _vae.eval(); _vae.encoder = None
    with torch.inference_mode(): return _vae.decode(torch.from_numpy(np.fromfile(LATEN, dtype=np.float32)).reshape(-1, 64).T[None])[0, 0].double().numpy(), 48000

def turunkan(y, sr, cek):
    """Potong yang terlalu melengking diturunkan nadanya supaya tetap terdengar sebagai orang yang sama."""
    batas = 205 if cek else 265; x = parselmouth.Sound(y, sr); f = x.to_pitch(0.01, 75, 550).selected_array['frequency']; f = f[f > 0]
    if len(f) < 5 or np.median(f) <= batas * 1.03: return y
    m = call(x, 'To Manipulation', 0.01, 75, 550); p = call(m, 'Extract pitch tier'); call(p, 'Multiply frequencies', 0, x.duration, float(batas / np.median(f)))
    call([p, m], 'Replace pitch tier'); return call(m, 'Get resynthesis (overlap-add)').values[0]

def rekam(d):
    b, hasil = d['bahasa'], []
    for g, isi in re.findall(r'\{(\w)\}([^{]+)', d['teks']):
        isi = isi.strip(); y, sr = kalimat(isi, g, b, d['cek']); hasil += [turunkan(y, sr, d['cek']), np.zeros(int(JEDA.get(isi[-1], .2) * sr))]
    return np.concatenate(hasil[:-1] + [np.zeros(int(.15 * sr))]), sr

if __name__ == '__main__':
    baru, catatan = {}, []
    for d in sorted(daftar, key=lambda x: (x['kunci'] != 'nama-variable', x['kunci'], x['i'])):
        k = f"{d['bahasa']}/{d['kunci']}-{d['i']}"
        h = hashlib.sha1(json.dumps([VERSI, d['teks'], d['cek']]).encode()).hexdigest()[:8]; berkas = f'{k}.{h}.mp3'; tujuan = f'{KELUAR}/{berkas}'
        if k in lama and lama[k]['f'] == berkas and os.path.exists(tujuan): baru[k] = lama[k]; continue
        a, sr = rekam(d); os.makedirs(os.path.dirname(tujuan), exist_ok=True); sf.write('/tmp/jadi.wav', a, sr)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/jadi.wav', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '1', '-b:a', '64k', tujuan], check=True)
        n = sr // FPS; e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a), n)]); e = np.clip(e / (np.percentile(e, 92) + 1e-6), 0, 1)
        baru[k] = {'f': berkas, 'd': round(len(a) / sr, 2), 'm': ''.join(str(int(round(x * 9))) for x in e)}
        polos = re.sub(r'\{\w\}', '', d['teks']); dgr = dengarkan(a, sr, d['bahasa']); w = jiwer.wer(rapikan(polos, d['bahasa']), rapikan(dgr, d['bahasa']))
        catatan.append((w, k, polos, dgr)); print(f'{w:.2f} {len(a)/sr:5.1f}s {k} | {dgr}', flush=True)
        json.dump({**lama, **baru}, open(MANIFES, 'w'), indent=0)
    json.dump(baru, open(MANIFES, 'w'), indent=0)
    pakai = {v['f'] for v in baru.values()}
    for b in ('id', 'en'):
        for f in os.listdir(f'{KELUAR}/{b}'):
            if f'{b}/{f}' not in pakai: os.remove(f'{KELUAR}/{b}/{f}')
    print('SELESAI', len(baru))
