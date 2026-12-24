const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});let e=0;p.on('pageerror',x=>{e++;console.log(x.message)});await p.goto('file://'+__dirname+'/../../themes/christmas/index.html');
const st=l=>p.evaluate(l=>l+': opacity '+(+getComputedStyle($('full')).opacity).toFixed(2)+' cursor '+getComputedStyle(document.body).cursor+' fs '+!!document.fullscreenElement+' sign '+JSON.stringify($('full').textContent)+' paused '+paused,l);
await p.waitForTimeout(600);console.log(await st('start'));
await p.mouse.move(600,500);await p.mouse.move(700,520,{steps:4});await p.waitForTimeout(700);console.log(await st('moving'));await p.screenshot({path:__dirname+'/../out/b1.png'});
await p.waitForTimeout(3400);console.log(await st('still'));
const box=await p.evaluate(()=>{const r=$('full').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]});console.log('box',box.map(v=>v.toFixed(0)).join());
await p.mouse.move(box[0]-90,box[1]-60);await p.mouse.move(box[0],box[1],{steps:4});await p.waitForTimeout(600);await p.screenshot({path:__dirname+'/../out/b2.png'});await p.mouse.click(box[0],box[1]);await p.waitForTimeout(900);await p.screenshot({path:__dirname+'/../out/b3.png'});console.log(await st('clicked'));
await p.keyboard.press('Space');await p.waitForTimeout(200);console.log(await st('space'));await p.keyboard.press('Space');
await p.mouse.move(900,600,{steps:3});const b2=await p.evaluate(()=>{const r=$('full').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await p.mouse.move(b2[0],b2[1],{steps:3});await p.waitForTimeout(400);await p.mouse.click(b2[0],b2[1]);await p.waitForTimeout(900);console.log(await st('clicked again'));
await p.mouse.move(800,500,{steps:3});await p.mouse.dblclick(b2[0],b2[1]);await p.waitForTimeout(900);console.log(await st('double click on sign'));await p.mouse.dblclick(800,500);await p.waitForTimeout(900);console.log(await st('double click elsewhere'));
console.log('errors',e);await b.close()})()
