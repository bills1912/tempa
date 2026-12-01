import { parseTurtle } from '../shared/rdf/turtle.ts';
import { jalankanSparql, inferensiRDFS } from '../shared/rdf/sparql.ts';
import { tampilTerm } from '../shared/rdf/model.ts';
const ttl = `@prefix ex: <http://contoh.org/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
ex:Budi a ex:Warga ; ex:nama "Budi"@id ; ex:umur 34 ; ex:kenal ex:Sari, ex:Tono .
ex:Sari a ex:Warga ; ex:nama "Sari" ; ex:umur 28 ; ex:kenal ex:Tono .
ex:Tono a ex:Petani ; ex:nama "Tono" ; ex:umur 51 .
ex:Petani rdfs:subClassOf ex:Warga .
ex:Budi ex:alamat [ ex:desa "Sigama" ; ex:rt 3 ] .`;
const { graf } = parseTurtle(ttl);
console.log('triples', graf.ukuran);
const q = (s: string, g = graf) => { const h = jalankanSparql(s, g); if (h.jenis === 'select') console.log(h.vars.join(','), '|', h.baris.map(b => h.vars.map(v => tampilTerm(b[v], h.prefiks)).join(' ')).join(' ; '), '| jejak', h.jejak.map(j=>`${j.jenis}:${j.sebelum}->${j.sesudah}`).join(' ')); else console.log(JSON.stringify(h.jenis === 'ask' ? h.nilai : h.jenis === 'update' ? [h.ditambah.length, h.dihapus.length] : h.triples.length)); return h; };
q(`PREFIX ex: <http://contoh.org/>
SELECT ?n ?u WHERE { ?w ex:nama ?n ; ex:umur ?u . FILTER(?u > 30) } ORDER BY DESC(?u)`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?n WHERE { ?w a ex:Warga . OPTIONAL { ?w ex:kenal ?k } ?w ex:nama ?n }`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?w (COUNT(?k) AS ?jml) WHERE { ?w ex:kenal ?k } GROUP BY ?w ORDER BY DESC(?jml)`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?x WHERE { ex:Budi ex:kenal+ ?x }`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?x WHERE { ?x ex:kenal/ex:kenal ex:Tono }`);
q(`PREFIX ex: <http://contoh.org/> SELECT DISTINCT ?x WHERE { { ?x a ex:Petani } UNION { ?x ex:umur 28 } }`);
q(`PREFIX ex: <http://contoh.org/> ASK { ex:Sari ex:kenal ex:Budi }`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?d WHERE { ex:Budi ex:alamat/ex:desa ?d }`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?n WHERE { ?w ex:nama ?n FILTER(lang(?n) = "id") }`);
q(`PREFIX ex: <http://contoh.org/> SELECT (AVG(?u) AS ?r) (MAX(?u) AS ?m) WHERE { ?w ex:umur ?u }`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?n WHERE { ?w ex:nama ?n FILTER(CONTAINS(STR(?n), "a") && ?n != "Sari") }`);
const u = q(`PREFIX ex: <http://contoh.org/> INSERT DATA { ex:Dewi a ex:Warga ; ex:umur 22 . } ; DELETE DATA { ex:Tono ex:umur 51 }`);
if (u.jenis === 'update') q(`PREFIX ex: <http://contoh.org/> SELECT (COUNT(*) AS ?c) WHERE { ?s ex:umur ?u }`, u.graf);
q(`PREFIX ex: <http://contoh.org/> SELECT ?w WHERE { ?w a ex:Warga }`, inferensiRDFS(graf));
q(`PREFIX ex: <http://contoh.org/> SELECT ?w ?u WHERE { ?w ex:umur ?u . BIND(?u * 2 AS ?d) FILTER(?d > 60) } LIMIT 1`);
q(`PREFIX ex: <http://contoh.org/> SELECT * WHERE { ?w ex:umur ?u . FILTER NOT EXISTS { ?w a ex:Petani } }`);
q(`PREFIX ex: <http://contoh.org/> SELECT ?n WHERE { VALUES ?w { ex:Budi ex:Tono } ?w ex:nama ?n }`);
q(`PREFIX ex: <http://contoh.org/> CONSTRUCT { ?b ex:dikenal ?a } WHERE { ?a ex:kenal ?b }`);
q(`PREFIX ex: <http://contoh.org/> DELETE { ?w ex:umur ?u } INSERT { ?w ex:umur 99 } WHERE { ?w ex:umur ?u FILTER(?u < 30) }`);
for (const bad of ['ex:A ex:b ex:C', '@prefix ex: <http://x/> .\nex:A ex:b "x', '@prefix ex: <http://x/> .\n"lit" ex:b ex:C .', 'zz:A zz:b zz:c .']) { try { parseTurtle(bad); console.log('TIDAK GALAT?'); } catch (e: any) { console.log('galat:', e.baris, e.message); } }
for (const bad of ['SELECT ?x WHERE { ?x ?p ?o', 'PREFIX ex: <http://contoh.org/> .\nSELECT * WHERE {?s ?p ?o}', 'SELECT ?x { ?x ex:a ?y }', 'PREFIX ex: <http://contoh.org/> SELECT ?w (COUNT(?k) AS ?j) WHERE { ?w ex:kenal ?k }']) { try { const h=jalankanSparql(bad, graf); console.log('ok?', h.jenis==='select'&&h.baris.length); } catch (e: any) { console.log('galat:', e.baris, e.message); } }
