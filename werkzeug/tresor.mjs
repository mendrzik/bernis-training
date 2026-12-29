// Verschlüsseln und Entschlüsseln von inhalt.json. Das Passwort steht nur in der Umgebungsvariable BERNIS_PASSWORT.
// node werkzeug/tresor.mjs zu <klartext.json>            Inhalt verschlüsseln
// node werkzeug/tresor.mjs auf <klartext.json>           Inhalt entschlüsseln (nicht einchecken!)
// node werkzeug/tresor.mjs zahlen <datum> <kinder> <trainer> <betreuer> "<Hinweis>"
// node werkzeug/tresor.mjs plan                          Training und Materialliste ausgeben
import {readFileSync as rd,writeFileSync as wr,existsSync} from 'node:fs'; import {gzipSync,gunzipSync} from 'node:zlib'; import {webcrypto as c} from 'node:crypto'; import vm from 'node:vm';
const F=new URL('../inhalt.json',import.meta.url), b=x=>Buffer.from(x).toString('base64'), u=x=>new Uint8Array(Buffer.from(x,'base64')), pw=process.env.BERNIS_PASSWORT;
if(!pw){console.error('BERNIS_PASSWORT fehlt');process.exit(1)}
const key=async(salt,iter)=>c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},await c.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function auf(){const f=JSON.parse(rd(F));try{return JSON.parse(gunzipSync(Buffer.from(await c.subtle.decrypt({name:'AES-GCM',iv:u(f.iv)},await key(u(f.salt),f.iter),u(f.daten)))))}catch{console.error('Falsches Passwort oder beschädigte Datei');process.exit(2)}}
async function zu(o){const alt=existsSync(F)?JSON.parse(rd(F)):null,salt=alt&&process.argv[2]!='zu'?u(alt.salt):c.getRandomValues(new Uint8Array(16)),iter=alt?.iter||600000,iv=c.getRandomValues(new Uint8Array(12));
  wr(F,JSON.stringify({salt:b(salt),iter,iv:b(iv),daten:b(new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},await key(salt,iter),gzipSync(JSON.stringify(o)))))}))}
function plan(o){ // dieselbe Rechnung wie auf der Seite, ohne Anzeige
  const el=t=>({textContent:t,hidden:true,innerHTML:'',addEventListener(){}}),els={state:el(JSON.stringify(o.state)),next:el(JSON.stringify(o.next)),root:el(''),save:el('')};
  const ctx={document:{getElementById:i=>els[i],querySelector:s=>els[s.slice(1)],addEventListener(){}},location:{hash:''},addEventListener(){},scrollTo(){},scrollY:0,console,URL,Blob,navigator:{}};ctx.self=ctx;vm.createContext(ctx);vm.runInContext(o.app,ctx);
  const p=ctx.__t.plan(o.next.date,{...ctx.__t.live}),n=o.next.players;
  return `Training am ${o.next.date}: ${p.t.name}\nKinder ${n}, Erwachsene ${o.next.coaches+o.next.helpers}, Gruppen ${p.sizes.join(' + ')}\nÜbungen: ${[p.arrive,...p.stations,p.games].map(x=>x.e.name).join(', ')}\n\nMaterial:\n`+ctx.__t.material(p,n).map(x=>'- '+x).join('\n')}
const [,,was,...a]=process.argv;
if(was=='zu')await zu(JSON.parse(rd(a[0]))); else if(was=='auf')wr(a[0],JSON.stringify(await auf())); else if(was=='plan')console.log(plan(await auf()));
else if(was=='zahlen'){const o=await auf(),[d,k,t,e,h]=a;if(!/^\d{4}-\d\d-\d\d$/.test(d)||![k,t,e].every(x=>/^\d+$/.test(x))||+k<1||!h){console.error('Angaben prüfen');process.exit(3)}if(o.next.date!=d)o.next.swaps={};Object.assign(o.next,{date:d,players:+k,coaches:+t,helpers:+e,note:h});await zu(o);console.log(plan(o))}
else{console.error('Unbekannter Befehl');process.exit(1)}
