import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
if(![undefined,'loss','fear','failradio'].includes(process.argv[2])) throw Error('Expected loss, fear, failradio or no argument')
const b=await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:874,height:528},offline:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,100));errors.push(m.type())}})
p.on('request',r=>{if(!/^(file:|data:|blob:)/.test(r.url()))errors.push('extra request')})
await p.addInitScript(()=>{
 const queue=[];window.requestAnimationFrame=f=>queue.push(f)
 let t
 window.advance=n=>{
  t??=performance.now()
  for(;n>0;n-=6){t+=Math.min(6,n)*1000/60;for(let f of queue.splice(0))f(t)}
 }
})
p.setDefaultTimeout(15000)
const shot=async name=>{await p.waitForTimeout(160);await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:91})}
const tap=async k=>p.keyboard.press(k)
const advance=async n=>p.evaluate(t=>window.advance(t),n)
const walk=async(k,n)=>{
 await p.keyboard.down(k);await advance(n);await p.keyboard.up(k)
 console.log(k,n,await p.locator('#sector').textContent(),await p.locator('#prompt').textContent(),await p.locator('#slots').textContent())
}
await p.goto(new URL('../Siaran-Terakhir.html',import.meta.url).href)
await p.locator('#loading').waitFor({state:'hidden'})
await advance(2)
await p.locator('#how').click()
await shot('how')
await p.locator('[data-do=back]').click()
await p.locator('#start').click()
await advance(3);await tap('m');await p.locator('#plan').waitFor();await shot('map')
await tap('m');await advance(6)
await tap('p');await p.locator('[data-do=resume]').waitFor();await tap('p');await advance(12)
await tap('v');await tap('v')
await tap('f');await advance(3);await tap('f')
await walk('a',44);await walk('w',46);await walk('a',264)
await shot('cor1');await walk('w',136);await shot('cor2')
await walk('w',394);await shot('pita')
await tap('e');await advance(1)
assert.equal(await p.locator('#slots').textContent(),'1 / 3')
if(['fear','loss'].includes(process.argv[2])){
 if(process.argv[2]==='fear'){
  await walk('ArrowLeft',88);await tap('f');await advance(470);await shot('ghost');await tap('f');await advance(20);await shot('hunt')
  assert.match(await p.locator('#alert').textContent(),/Tahan sorotan/i)
  await advance(84);await shot('ward')
  assert.match(await p.locator('#notice').textContent(),/menjauh/)
 }else{
  await advance(671);await shot('death');await advance(120);await shot('lost')
  assert.match(await p.locator('h2').textContent(),/Dia mendengar/)
  await p.locator('[data-do=play]').click();await advance(4)
  assert.equal(await p.locator('#slots').textContent(),'0 / 3')
 }
}else{
 for(let i=1;i<3;i++){
  await walk('s',37);await walk('d',308);await walk('w',37)
  await shot('pita'+i);await tap('e');await advance(1)
 }
 assert.equal(await p.locator('#slots').textContent(),'3 / 3')
 await walk('s',530);await walk('a',264);await walk('ArrowLeft',44);await shot('return')
 await tap('e');await advance(11);await shot('dial');await p.locator('#receiver').waitFor()
 if(process.argv[2]==='failradio'){
  await advance(1160);await shot('timeout')
  await p.locator('[data-do=retry]').click();await advance(10)
  assert.equal(await p.locator('#freq').textContent(),'91,8 FM')
  for(let n=0;n<19;n++)await p.locator('#plus').click()
 }else {
  await walk('ArrowRight',152)
 }
 await advance(1)
 assert.equal(await p.locator('#freq').textContent(),'93,7 FM')
 await advance(95);await shot('signal');await advance(180);await shot('end')
 assert.match(await p.locator('h2').textContent(),/mengudara/)
}
assert.deepEqual(errors,[])
console.log('OK')
}finally{await b.close()}
