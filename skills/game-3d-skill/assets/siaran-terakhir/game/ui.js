import {rooms,spots,plan,cols,X,Z} from './sim.js'
export const $=id=>document.getElementById(id)
export const icons={
 phones:'M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5q-2 0-2-2ZM21 14h-4v7h2q2 0 2-2Z',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 muted:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
 full:'M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5',
 pause:'M8 4v16m8-16v16',map:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2ZM8 3v15M16 6v15',
 lamp:'M3 4h12l-3 6H6ZM6 10v11h6V10M15 12l4 4M19 9h4M18 5l3-2',
 ear:'M4 10C4 0 20 1 20 10c0 5-6 5-6 9a4 4 0 0 1-8 0m2-9c0-5 8-5 8 0m-8 2q5-2 4 3'
}
export const icon=name=>'<svg viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'
export const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
export const clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':')
const button=(name,title,primary=false)=>'<button class="'+(primary?'primary':'secondary')+'" data-do="'+name+'">'+title+'</button>'
export function initialize(){
 for(let name of ['map','pause','sound','full'])$(name).innerHTML=icon(name)
 $('phones').innerHTML=icon('phones')+'Gunakan headphone'
 $('noise').innerHTML=icon('ear')+[.51,.86,1.18,.67,.94,.49,.84,.56].map(n=>'<span style="height:'+n+'rem"></span>').join('')
 $('battery').innerHTML=icon('lamp')+'<span><b></b></span>'
 $('helpLine').innerHTML='<kbd>F</kbd>Senter <kbd>E</kbd>Interaksi <kbd>M</kbd>Peta <kbd>P</kbd>Jeda'
}
function planView(g){
 let c=$('plan'),ctx=c.getContext('2d')
 ctx.fillStyle='#111b1a';ctx.fillRect(0,0,c.width,c.height)
 ctx.translate(400,409)
 const scale=12
 for(let [j,row] of plan.entries())for(let [i,s] of [...row].entries())if(s==='.'){
  ctx.fillStyle='#30423e';ctx.fillRect(X(i)*scale-18,Z(j)*scale-18,36,36)
 }
 ctx.textAlign='center';ctx.font='22px Mono'
 for(let i=0;i<4;i++){
  let x=spots[i].x*scale,z=spots[i].z*scale
  ctx.fillStyle=cols[i]
  ctx.fillText(rooms[i].toUpperCase()+(g.got[i]?'  ✓':''),x,i===3?125:-379)
  ctx.strokeStyle=cols[i];ctx.lineWidth=2.3
  if(!g.got[i])ctx.fillRect(x-10,z-6,20,12)
  else ctx.strokeRect(x-10,z-6,20,12)
 }
 ctx.translate(g.p.x*scale,g.p.z*scale);ctx.rotate(g.p.yaw)
 ctx.fillStyle='#fffcdf';ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(12,13);ctx.lineTo(0,7);ctx.lineTo(-12,13);ctx.closePath();ctx.fill()
}
export function show(mode,g,back){
 const live=mode==='game'
 $('overlay').hidden=live||mode==='film'
 $('overlay').classList.toggle('panel',mode!=='menu')
 $('buttons').classList.toggle('live',live)
 $('buttons').hidden=mode==='film'
 $('map').hidden=!live||g.tuning
 $('receiver').hidden=!live||!g.tuning
 $('hud').hidden=!live||g.tuning
 $('mobile').hidden=!live||!mobile||g.tuning
 for(let s of ['map','pause'])$(s).hidden=!live
 $('dialog').hidden=mode==='menu'||live||mode==='film'
 if($('dialog').hidden)return
 let type='',head='',body='',actions=''
 const resume=button('resume','Lanjutkan',true),menu=button('menu','Menu utama')
 if(mode==='pause'){
  type='Siaran ditunda';head='Jeda'
  body='<p>'+g.room+' &nbsp; · &nbsp; '+g.n+'/3 pita &nbsp; · &nbsp; '+clock(g.time)+'</p>'
  actions=resume+button('how','Cara main')+menu
 }else if(mode==='map'){
  type='Radio Malam  /  93.7 FM';head='Denah stasiun'
  body='<canvas id="plan" width="800" height="550"></canvas><small>▲ Kamu &nbsp; ■ Pita atau pemutar &nbsp; ✓ Sudah diambil</small>'
  actions=resume
 }else if(mode==='how'){
  type='Petunjuk operator';head='Cara main'
  body='<p>Ambil satu pita di Studio A, Arsip, dan Studio B. Kembali ke pemutar di Ruang Siar dan setel radio ke 93,7 FM.</p>'+
   (mobile?'<p>Gerakkan tuas kiri untuk berjalan. Usap bagian kanan untuk melihat. Tahan Lari untuk berlari. Buka denah dengan tombol peta.</p>':
   '<dl><dt>W A S D</dt><dd>Berjalan</dd><dt>Mouse / ← →</dt><dd>Menoleh. Bisa juga klik dan seret.</dd><dt>Shift / Ctrl</dt><dd>Berlari / melangkah pelan</dd><dt>F / E</dt><dd>Senter / interaksi</dd><dt>M / P</dt><dd>Denah / jeda</dd></dl>')+
   '<p><b>Dia mendengar langkahmu.</b> Saat dikejar, sorot tubuhnya selama satu detik. Matikan senter untuk mengisi dayanya.</p>'
  actions=button('back','Kembali',true)+(back==='menu'?button('play','Mulai permainan'):'')
 }else{
  const win=mode==='win'
  type=(win?'Siaran selesai':'Sinyal terputus')+' &nbsp; / &nbsp; '+clock(g.time)
  head=win?'Kau sudah mengudara.':'Dia mendengarmu.'
  body=win?'<p>Ketiga pita berputar. Di sela desis, kau mendengar suaramu sendiri meminta tolong dari balik pintu Studio A.</p><p>Rekaman itu dibuat dua puluh tahun lalu.</p>':
   '<p>Kamu membawa '+g.n+' dari 3 pita. Saat detak jantung makin cepat, cari dia dan tahan sorot senter sampai lingkaran penuh.</p>'
  if(!win&&g.atDesk){
   body='<p>Frekuensinya meleset. Tahan tombol + atau − hingga tercapai 93,7 FM. Lepaskan kedua tombol agar sinyal terkunci.</p>'
   actions=button('retry','Ulangi penyetelan',true)+menu
  }else actions=button('play',win?'Main lagi':'Coba lagi',true)+menu
 }
 $('dialog').innerHTML='<div class="eyebrow"><i></i>'+type+'</div><h2>'+head+'</h2>'+body+'<div class="actions">'+actions+'</div>'
 $('dialog').scrollTop=0
 if(mode==='map')planView(g)
}
function set(id,s){if($(id).textContent!==s)$(id).textContent=s}
let slots=''
function radio(g){
 const error=Math.abs(g.frequency-937)
 set('freq',(g.frequency/10).toFixed(1).replace('.',',')+' FM')
 set('timer',Math.ceil(g.remaining)+' dtk')
 $('progress').style.width=100*g.stable/1.45+'%'
 set('tuneInfo',error===0?'Lepaskan tombol · Mengunci sinyal…':mobile?'Tahan − atau + untuk menyetel':'Tahan ← atau → untuk menyetel · Lepas saat pas')
 $('receiver').classList.toggle('synced',!error)
 const c=$('wave').getContext('2d');c.clearRect(0,0,600,96);c.lineWidth=3
 c.strokeStyle=error?'#e3bd6a':'#82ecd1'
 c.beginPath()
 for(let x=0;x<=600;x+=2){
  const q=Math.min(1,error/12),ph=x*.053-g.time*10
  c.lineTo(x,48+Math.sin(ph)*(28-20*q)+q*32*(Math.random()*2-1))
 }
 c.stroke()
}
export function draw(g,msg){
 if(g.tuning){radio(g);return}
 const cur=g.got.join('')
 if(slots!==cur){
  slots=cur
  $('slots').innerHTML=g.got.map(v=>'<svg class="'+(v?'found':'')+'" viewBox="0 0 26 17"><rect x="1" y="1" width="24" height="15" rx="2"/><path d="M5 13h16M7 6h12" stroke="'+(v?'#352f25':'#ccc5ac')+'"/><circle cx="7" cy="6" r="2" fill="#111815"/><circle cx="19" cy="6" r="2" fill="#111815"/></svg>').join('')+'<span>'+g.n+' / 3</span>'
 }
 set('sector',g.room)
 set('goal',g.n===3?'Kembali ke pemutar':'Cari tiga pita rekaman')
 const k=g.near
 let hint=k<0?'':k===3?g.n===3?'Mulai siaran':'Periksa pemutar':'Ambil pita · '+rooms[k]
 const prompt=hint?(mobile?'':'<kbd>E</kbd> &nbsp;')+hint:''
 if($('prompt').dataset.text!==prompt){$('prompt').innerHTML=prompt;$('prompt').dataset.text=prompt}
 if(mobile)set('use',k===3?(g.n===3?'Siaran':'Periksa'):'Ambil')
 set('notice',msg)
 set('alert',g.lit?'Tahan sorotan':g.fear>.47?(g.lamp?'Sorot dia!':'Nyalakan senter!'):g.cool?'Senter mengisi daya':g.exhausted?'Kehabisan napas':'')
 $('reticle').classList.toggle('focus',g.expose>.01)
 $('reticle').style.setProperty('--pct',Math.floor(g.expose*100)+'%')
 $('battery').classList.toggle('off',!g.lamp)
 let b=$('battery').querySelector('b');b.style.width=g.energy*100+'%';b.style.background=g.energy<.2?'#fc513e':g.lamp?'#ffdb96':'#6ccbb8'
 for(let [i,a] of [...$('noise').querySelectorAll('span')].entries()){
  a.style.opacity=i<=g.noise*8?'1':'.28';a.style.background=g.noise>.57?'#ff6c47':'#f7ebd1'
 }
}
