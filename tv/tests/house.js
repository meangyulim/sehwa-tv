// what the tests share: a small server on this folder, and in place of textdb.dev a drop in this computer, so that nothing goes out and the real television is never touched. The key is made for the test alone
const h=require('http'),f=require('fs'),p=require('path'),{webcrypto}=require('crypto'),{chromium}=require('playwright'),R=p.join(__dirname,'../..'),M={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',woff2:'font/woff2'};
const UA='Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) 76.0.3809.146/6.0 TV Safari/537.36';
module.exports=async run=>{let bad=0;const is=(n,a,b)=>{const ok=a===b;if(!ok)bad++;console.log(ok?'ok  ':'BAD ',n,ok?'':JSON.stringify(a)+' ≠ '+JSON.stringify(b))};
const server=h.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';f.readFile(p.join(R,u),(e,d)=>{s.writeHead(e?404:200,{'content-type':M[u.split('.').pop()]||'text/plain'});s.end(e?'':d)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const U=`http://localhost:${server.address().port}/`;
const pair=async()=>{const k=await webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);return webcrypto.subtle.exportKey('jwk',k.privateKey)},key=await pair(),link=f.readFileSync(p.join(R,'themes/link.js'),'utf8').replace(/x: "[\w-]+", y: "[\w-]+"/,`x: "${key.x}", y: "${key.y}"`);
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
/* a house: a television, telephones and computers with one drop between them */
const house=()=>{const drop={letter:'',note:'',down:false},rooms=[];
 const room=async(o={})=>{const c=await b.newContext({viewport:o.size||{width:480,height:270},timezoneId:'Asia/Seoul',...(o.tv?{userAgent:UA}:{}),...(o.phone?{isMobile:true,hasTouch:true}:{})});rooms.push(c);
  for(const q of ['open-meteo.com','open.neis.go.kr'])await c.route('**/*'+q+'/**',r=>r.abort());await c.route('**/themes/link.js*',r=>r.fulfill({contentType:'text/javascript',body:link}));
  await c.route('**/textdb.dev/**',r=>{if(drop.down)return r.abort();const k=r.request().url().endsWith('-tv')?'note':'letter';if(r.request().method()==='POST'&&r.request().headers()['content-type']!=='text/plain')return r.fulfill({status:500});if(r.request().method()==='POST')drop[k]=r.request().postData()||'';return r.fulfill({body:drop[k],headers:{'access-control-allow-origin':'*'}})});
  if(o.fast)await c.route(u=>u.pathname==='/',r=>r.fulfill({contentType:'text/html',body:f.readFileSync(p.join(R,'index.html'),'utf8').replace('(look, 20000)','(look, 500)').replace('(listen, 15000)','(listen, 500)')}));      // no waiting for the next time it listens
  c.open=async(day,path='')=>{const q=await c.newPage();q.on('pageerror',e=>is('no error',e.message,''));if(day){await q.clock.install({time:new Date(day+'+09:00')});await q.clock.resume()}await q.goto(U+path);return q};return c};
 return {drop,room,close:()=>Promise.all(rooms.map(c=>c.close()))}};
try{await run({is,U,b,house,key,pair,webcrypto,wait:ms=>new Promise(r=>setTimeout(r,ms))})}catch(e){is('the test runs',e.stack.slice(0,400),'')}
console.log(bad?bad+' BAD':'all well');await b.close();server.close()};
/* the frame of the television: what is in it */
module.exports.inside=q=>q.frames().find(w=>w!==q.mainFrame()&&w.parentFrame()===q.mainFrame());module.exports.where=q=>q.evaluate(()=>document.querySelector('iframe').contentWindow.location.pathname.replace(/^.*?(themes|preview)\//,(m,a)=>a==='themes'?'':'preview/'));
module.exports.until=async(f,want,ms=9000)=>{let v;for(const t=Date.now();Date.now()-t<ms;){v=await f().catch(()=>undefined);if(v===want)return v;await new Promise(r=>setTimeout(r,150))}return v};
