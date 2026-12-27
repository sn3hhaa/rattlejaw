/** Read-only view of a recorded Astra session. Everything shown comes from the session file. */
import { createServer } from 'node:http';
import { existsSync, openSync, readSync, closeSync, statSync } from 'node:fs';
import path from 'node:path';
import { SESSIONS, latestSession } from './log';

const HTML = `<!doctype html><meta charset=utf-8><title>Astra activity panel</title><style>
*{box-sizing:border-box}body{margin:0;height:100vh;display:flex;flex-direction:column;background:#0b0e1c;color:#dfe6ff;font:15px/1.45 Consolas,monospace}
#c{position:absolute;right:18px;top:18px;color:#8f9bd0;font-size:13px}header{padding:14px 18px;border-bottom:1px solid #2a3158;font-family:Segoe UI,sans-serif}h1{margin:0;font-size:20px;color:#ffd84a}
#m{color:#9aa7d8;font-size:13px;margin-top:3px}#u{font-size:13px;margin-top:3px;color:#5fe3e8}
#log{flex:1;overflow:hidden;padding:12px 18px;display:flex;flex-direction:column;justify-content:flex-end}
#log>div{white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 9px;flex-shrink:0}.k{color:#8f9bd0;font-size:12px}
.task{color:#ffd84a}.reasoning_summary{color:#9aa7d8;font-style:italic}.code{color:#b9f5c9}.bad{color:#ff8a8a}.ok{color:#8fd0ff}</style>
<header><h1>Activity panel</h1><div id=m>Activity panel: waiting for a session</div><div id=u></div><div id=c></div></header><div id=log></div><script>
setInterval(()=>document.getElementById('c').textContent=new Date().toLocaleTimeString('en-GB'),1000);const log=document.getElementById('log'),args={};let cur,kind;const n=x=>x.toLocaleString('en');
function add(c,label,text){const d=document.createElement('div');d.className=c;if(label){const k=document.createElement('div');k.className='k';k.textContent=label;d.append(k)}
const s=document.createElement('span');s.textContent=text;d.append(s);log.append(d);while(log.children.length>60)log.firstChild.remove();return s}
const un=s=>s.replace(/\\\\(u[0-9a-f]{4}|.)/gi,(_,c)=>c[0]=='u'&&c.length==5?String.fromCharCode(parseInt(c.slice(1),16)):({n:'\\n',t:'  ',r:''}[c]??c));
function show(e){const t=e.type;
if(t=='task'){document.querySelector('h1').textContent=/astra/i.test(e.model)?'GPT-6.3 ASTRA — GAME DEVELOPMENT':'SETUP TEST — NOT ASTRA';document.getElementById('m').textContent='Activity panel · model '+e.model+' · GMI Cloud';add('task','TASK',e.prompt.slice(0,1500));kind=''}
else if(t=='text'||t=='reasoning_summary'){if(kind!=t){cur=add(t,t=='text'?'ASTRA':'ASTRA · REASONING SUMMARY','');kind=t}cur.textContent+=e.d}
else if(t=='call_start'){args[e.item]={s:add('code',e.name.toUpperCase(),''),r:''};kind=''}
else if(t=='call_args'){const a=args[e.item];if(!a)return;a.r+=e.d;const p=/"path"\\s*:\\s*"([^"]*)"/.exec(a.r),c=/"(?:content|new_text)"\\s*:\\s*"([\\s\\S]*)$/.exec(a.r);
if(p&&c)a.s.previousSibling.textContent='WRITING '+p[1];a.s.textContent=(c?un(c[1]).replace(/"\\s*}?\\s*$/,''):a.r).slice(-3500)}
else if(t=='result')add(e.ok?'ok':'bad','RESULT · '+e.name,un(e.output).slice(0,900));
else if(t=='error')add('bad','ERROR',e.message);
else if(t=='usage'){const x=e.totals;document.getElementById('u').textContent='API-reported tokens: '+n(x.input)+' in · '+n(x.output)+' out · '+n(x.total)+' total · est. $'+x.estUsd.toFixed(2)+' at list price'}}
new EventSource('/events'+location.search).onmessage=m=>show(JSON.parse(m.data))</script>`;

export function startPanel(port = 5290) {
  const server = createServer((req, res) => {
    const url = new URL(req.url!, 'http://x');
    if (url.pathname !== '/events') { res.writeHead(url.pathname === '/' ? 200 : 404, { 'content-type': 'text/html' }); res.end(url.pathname === '/' ? HTML : ''); return; }
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    const fixed = url.searchParams.get('session');
    let file = '', pos = 0, rest = Buffer.alloc(0);
    const tick = () => {
      const name = fixed ? `${path.basename(fixed)}.jsonl` : latestSession();
      if (!name) return;
      const f = path.join(SESSIONS, name);
      if (f !== file) { file = f; pos = 0; rest = Buffer.alloc(0); }
      if (!existsSync(f)) return;
      const size = statSync(f).size;
      if (size <= pos) return;
      const buf = Buffer.alloc(size - pos), fd = openSync(f, 'r'); readSync(fd, buf, 0, buf.length, pos); closeSync(fd); pos = size;
      const all = Buffer.concat([rest, buf]), cut = all.lastIndexOf(10) + 1; rest = all.subarray(cut);
      for (const line of all.subarray(0, cut).toString('utf8').split('\n')) if (line) res.write(`data: ${line}\n\n`);
    };
    tick(); const timer = setInterval(tick, 100); req.on('close', () => clearInterval(timer));
  });
  return new Promise<typeof server>(ok => server.listen(port, '127.0.0.1', () => ok(server)));
}
if (process.argv[1]?.endsWith('panel.ts')) { await startPanel(); console.log('Panel: http://127.0.0.1:5290'); }
