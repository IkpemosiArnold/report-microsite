const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const axe=fs.readFileSync('/Users/mac/Documents/DevProjects/mynextspace/node_modules/axe-core/axe.min.js','utf8');
const root=path.join(__dirname,'..','dist');const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.csv':'text/csv','.pdf':'application/pdf'};
const s=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});r.end(b);}})}).listen(8922);
(async()=>{const b=await chromium.launch({headless:true});let bad=0;
for(const js of [true,false])for(const l of ['','fr/','ar/'])for(const w of [320,390,1280]){if(!js&&w!==390)continue;const c=await b.newContext({viewport:{width:w,height:844},javaScriptEnabled:js});const p=await c.newPage();const errs=[],out=[];let bytes=0;p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('request',r=>{if(!r.url().startsWith('http://localhost:8922')&&!r.url().startsWith('data:'))out.push(r.url())});p.on('response',async r=>{try{bytes+=(await r.body()).length}catch(e){}});
await p.goto('http://localhost:8922/'+l);await p.waitForTimeout(300);
let v=[],over=0;if(js){over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);await p.evaluate(axe);v=(await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}))).violations.map(x=>x.id+':'+x.nodes.length+' '+x.nodes[0].html.slice(0,80));
if(w===390){await p.locator('[data-big]').first().click();const o=await p.evaluate(()=>document.getElementById('big').open);const dup=await p.evaluate(()=>{const s={};document.querySelectorAll('[id]').forEach(e=>s[e.id]=(s[e.id]||0)+1);return Object.entries(s).filter(x=>x[1]>1)});if(!o||dup.length){bad++;console.log('dialog',o,dup)}await p.keyboard.press('Escape');}}
else{const h=await p.locator('.st').count();if(h!==4)bad++;}
if(v.length||over>0||errs.length||out.length)bad++;console.log(js?'js':'nojs',l||'en/',w,'axe',v.length,'over',over,'err',errs.length,'outside',out.length,Math.round(bytes/1024)+'KB',v.join(' | '));
if(js&&w!==320&&l!=='fr/')await p.screenshot({path:path.join(__dirname,`shot-${l?'ar':'en'}-${w}.png`),fullPage:false});
await c.close();}
// dark
const c=await b.newContext({viewport:{width:390,height:844},colorScheme:'dark'});const p=await c.newPage();await p.goto('http://localhost:8922/');await p.evaluate(axe);const v=(await p.evaluate(()=>axe.run(document,{runOnly:['wcag2aa']}))).violations;console.log('dark axe',v.length,v.map(x=>x.id).join());if(v.length)bad++;await p.screenshot({path:path.join(__dirname,'shot-dark-390.png')});
// links
const links=await p.$$eval('a[href]',a=>a.map(x=>x.href).filter(h=>h.startsWith('http://localhost')));for(const u of new Set(links.map(x=>x.split('#')[0]))){const r=await p.request.get(u);if(!r.ok()){bad++;console.log('broken',u)}}
await b.close();s.close();console.log(bad?'FAIL '+bad:'PASS');process.exit(bad?1:0)})();
