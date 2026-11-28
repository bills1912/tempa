const path=require('path');
for (const f of process.argv.slice(2)) require(path.resolve(f));
const all=[...(globalThis.TEMPA_PY||[]),...(globalThis.TEMPA_OTHER||[])];
process.stdout.write(JSON.stringify(all));
