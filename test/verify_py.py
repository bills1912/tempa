import json, re, sys, subprocess
src = open('public/js/workers/py-worker.js').read()
harness = re.search(r"const HARNESS = String\.raw`(.*?)`;", src, re.S).group(1)
ns = {}
exec(harness, ns)
data = json.loads(subprocess.check_output(['node', 'test/dump.cjs', 'public/js/data-py.js']))
bad = 0
for c in data:
    if c['lang'] != 'python': continue
    r = json.loads(ns['tempa_run'](c['ref'], c['tests'], json.dumps(c['forbid'])))
    fails = [t for t in r['tests'] if not t['ok']]
    st = json.loads(ns['tempa_run'](c['starter'], c['tests'], json.dumps(c['forbid'])))
    stpass = sum(t['ok'] for t in st['tests'])
    flag = 'OK ' if not r['error'] and not fails else 'XX '
    if flag == 'XX ': bad += 1
    print(flag, c['id'], f"{len(r['tests'])-len(fails)}/{len(r['tests'])}", 'lint', len(r['lint']), r['error'] or '', [ (t['name'], t['msg']) for t in fails], '| starter pass', stpass, (st['error'] or '')[:60])
    for l in r['lint'][:5]: print('     lint', l)
print('BAD', bad)
