import {Game,clamp} from './sim.js'
import {createView} from './view.js'
import {title} from './title.js'
import {audio} from './audio.js'
import {initialize,show,draw,clock,mobile,$,icon} from './ui.js'
async function boot(){
 await Promise.all(['Tall','Sign','Mono'].map(f=>document.fonts.load('40px '+f)))
 title();initialize()
 const view=createView(),sound=audio(),keys=new Set()
 let game=new Game(event),mode='menu',back='menu',t=0,last=performance.now(),rem=0
 let msg='',until=0,film=0,lockPreviously=false,drag=null,stick=null,ax=0,az=0
 const tell=(s,seconds=3.3)=>{msg=s;until=game.time+seconds}
 function event(name,k){
  sound.cue(name,k)
  if(name==='tune'){change('game');return}
  if(name==='tape'){
   const lines=['“Sejak malam itu, mikrofon kami tak pernah mati.”','“Ada suara keempat di rekaman tiga orang ini.”','“Kalau kau dengar namamu, jangan menjawab.”']
   tell('PITA 0'+(k+1)+'   /   '+lines[k]+'\n'+(game.n===1?'Dia bangun. Sorot dia untuk mengusirnya.':game.n===3?'Kembali ke pemutar di Ruang Siar.':''),4.8)
  }
  if(name==='empty')tell('Dekati dan hadap benda yang ingin kamu periksa.',1.65)
  if(name==='hint')tell('Ada pita di Studio A, Arsip, dan Studio B.\n'+(mobile?'Ketuk ikon peta untuk membuka denah.':'Tekan M untuk membuka denah.'))
  if(name==='repel')tell('Dia menjauh. Terus bergerak.',2.15)
  if(name==='switch'&&!game.lamp)tell('Senter mati. Daya terisi kembali.',1.53)
  if(name==='lost'||name==='win'){film=0;change('film')}
 }
 function clear(){
  keys.clear();rem=0;drag=null;stick=null;ax=az=0
  $('stick').firstChild.style.transform=''
 }
 function change(next){
  clear()
  if(next==='how')back=mode
  mode=next
  if(mode!=='game'){
   if(document.pointerLockElement)document.exitPointerLock()
  }else if(game.tuning){
   lockPreviously=false
   if(document.pointerLockElement)document.exitPointerLock()
  }else if(!mobile&&view.canvas.requestPointerLock){
   try {view.canvas.requestPointerLock()?.catch(()=>{})}catch{}
  }
  show(mode,game,back)
 }
 function act(s){
  try{sound.start()}catch{}
  if(s==='play'){
   game=new Game(event)
   tell(mobile?'Gunakan tuas kiri. Usap kanan untuk menoleh.':'WASD untuk berjalan. Mouse atau ← → untuk menoleh.\nLewati sisi meja untuk menuju lorong.',5.7)
   change('game');sound.cue('start')
  }else if(s==='retry'){game.tune()
  }else if(s==='sound'){
   let muted=sound.toggle();$('sound').innerHTML=icon(muted?'muted':'sound');$('sound').setAttribute('aria-pressed',String(muted))
  }else if(s==='full'){
   if(document.fullscreenElement)document.exitFullscreen()
   else document.documentElement.requestFullscreen?.().catch(()=>{})
  }else if(s==='resume'||s==='back')change(s==='resume'?'game':back)
  else if(s==='flash')game.toggle()
  else if(s==='use')game.use()
  else if(['pause','how','menu','map'].includes(s)){sound.cue('button');change(s)}
 }
 for(const id of ['sound','full','map','pause','how','flash','use','start'])$(id).onclick=()=>act(id==='start'?'play':id)
 $('dialog').onclick=e=>{let b=e.target.closest('[data-do]');if(b)act(b.dataset.do)}
 if(!document.fullscreenEnabled)$('full').hidden=true
 const pointer=(x,y)=>{
  if(game.tuning)return
  game.p.yaw+=clamp(x,-250,250)*.00265
  game.p.pitch=clamp(game.p.pitch-clamp(y,-250,250)*.0025,-1.29,1.17)
 }
 document.addEventListener('pointerlockchange',()=>{
  const locked=!!document.pointerLockElement
  if(!locked&&lockPreviously&&mode==='game'&&!game.tuning)change('pause')
  lockPreviously=locked&&!game.tuning
 })
 document.addEventListener('mousemove',e=>{
  if(mode==='game'&&document.pointerLockElement)pointer(e.movementX,e.movementY)
 })
 view.canvas.addEventListener('pointerdown',e=>{
  if(mode!=='game'||document.pointerLockElement)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  view.canvas.setPointerCapture(e.pointerId)
 })
 view.canvas.addEventListener('pointermove',e=>{
  if(mode!=='game'||!drag||e.pointerId!==drag.id||document.pointerLockElement)return
  let gain=mobile?2.33:1.68
  pointer((e.clientX-drag.x)*gain,(e.clientY-drag.y)*gain)
  drag.x=e.clientX;drag.y=e.clientY
 })
 function nudge(dir){
  game.dial(dir);game.repeat=.29
 }
 for(const [id,dir,k] of [['minus',-1,'ArrowLeft'],['plus',1,'ArrowRight']]){
  $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);keys.add(k);nudge(dir)}
  $(id).onlostpointercapture=()=>keys.delete(k)
 }
 const steer=e=>{
  if(stick!==e.pointerId)return
  const b=$('stick').getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,z=b.top+b.height*.5-e.clientY,r=b.width*.34,d=Math.max(r,Math.hypot(x,z))
  ax=x/d;az=z/d;$('stick').firstChild.style.transform='translate('+ax*r+'px,'+(-az*r)+'px)'
 }
 $('stick').onpointerdown=e=>{stick=e.pointerId;$('stick').setPointerCapture(stick);steer(e)}
 $('stick').onpointermove=steer
 $('run').onpointerdown=e=>{$('run').setPointerCapture(e.pointerId);keys.add('Run')}
 for(let evt of ['pointerup','pointercancel','lostpointercapture']){
  $('run').addEventListener(evt,()=>keys.delete('Run'))
  window.addEventListener(evt,e=>{
   if(stick===e.pointerId){ax=az=0;stick=null;$('stick').firstChild.style.transform=''}
   if(drag?.id===e.pointerId)drag=null
  })
 }
 window.addEventListener('blur',()=>{if(mode==='game')change('pause');clear()})
 document.addEventListener('visibilitychange',()=>{sound.visibility();if(document.hidden&&mode==='game')change('pause')})
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey)return
  const k=e.code
  if(k==='KeyV'&&!e.repeat)act('sound')
  if(mode==='film')return
  if(mode!=='game'){
   if(e.repeat)return
   if(k==='Escape'||k==='KeyP'||k==='KeyM'){
    if(mode==='pause'||mode==='map')act('resume')
    else if(mode==='how')act('back')
    return
   }
   if(k==='Enter'&&document.activeElement.tagName!=='BUTTON'){
    e.preventDefault()
    act(mode==='how'?'back':mode==='pause'||mode==='map'?'resume':mode==='lost'&&game.atDesk?'retry':'play')
   }
   return
  }
  e.preventDefault();if(e.repeat)return
  if(game.tuning&&['ArrowLeft','ArrowRight','KeyD','KeyA'].includes(k)){
   nudge(k==='KeyA'||k==='ArrowLeft'?-1:1);keys.add(k)
  }else if(k==='KeyE'||k==='Space')act('use')
  else if(k==='KeyF')act('flash')
  else if(k==='Escape'||k==='KeyP')act('pause')
  else if(k==='KeyM'&&!game.tuning)act('map')
  else keys.add(k)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 const has=(...list)=>list.some(k=>keys.has(k))?1:0
 function frame(now){
  const dt=clamp((now-last)*.001,0,.105);last=now
  if(mode==='game'||mode==='menu'||mode==='film')t+=dt
  if(mode==='game'){
   const input={x:ax+has('KeyD')-has('KeyA'),z:az+has('KeyW','ArrowUp')-has('KeyS','ArrowDown'),
    run:has('Run','ShiftLeft','ShiftRight'),sneak:has('ControlLeft','ControlRight','KeyC'),
    turn:has('ArrowRight')-has('ArrowLeft')}
   rem+=dt
   while(rem>=1/60&&mode==='game'){rem-=1/60;game.tick(1/60,input)}
   draw(game,game.time<until?msg:'')
  }else if(mode==='film'){
   film+=dt
   if(film>(game.outcome==='win'?2.52:1.22))change(game.outcome)
  }else if(mode==='menu')$('time').lastElementChild.textContent='03:'+clock(17*60+t%2460)
  sound.update(game,mode==='game')
  const home=mode==='menu'||(mode==='how'&&back==='menu')
  view.render(game,home,t,!home&&game.outcome==='win',film)
  requestAnimationFrame(frame)
 }
 change('menu')
 frame(performance.now())
 $('loading').hidden=true
}
boot().catch(e=>{console.error(e);$('loading').textContent='Gagal membuka studio. Jalankan di Chrome dengan WebGL 2 aktif.'})
