"""Verifikasi Modul Belajar Python dengan HARNESS asli py-worker: ref lulus semua tes & nol lint, starter tidak lulus."""
import json, sys, time
src = open('public/runner/py-worker.js').read()
harness = src.split('const HARNESS = String.raw`', 1)[1].split('`;', 1)[0]
ns = {}
exec(harness, ns)
K = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/modul.json'))
gagal = 0
for c in K:
    t0 = time.time()
    r = json.loads(ns['tempa_run'](c['ref'], c['tests'], json.dumps(c.get('forbid', []))))
    s = json.loads(ns['tempa_run'](c['starter'], c['tests'], json.dumps(c.get('forbid', []))))
    ok = not r['error'] and r['tests'] and all(t['ok'] for t in r['tests'])
    st = (not s['error']) and s['tests'] and all(t['ok'] for t in s['tests'])
    bagus = ok and not r['lint'] and not st
    gagal += not bagus
    print('OK ' if bagus else 'XX ', c['id'], f"{sum(t['ok'] for t in r['tests'])}/{len(r['tests'])}", f"{time.time()-t0:.1f}s")
    if not ok:
        print('   ERR', r['error'], [(t['name'], t.get('msg')) for t in r['tests'] if not t['ok']][:3])
    if r['lint']:
        print('   LINT', r['lint'][:4])
    if st:
        print('   STARTER LULUS SEMUA')
print('GAGAL', gagal)
sys.exit(1 if gagal else 0)
