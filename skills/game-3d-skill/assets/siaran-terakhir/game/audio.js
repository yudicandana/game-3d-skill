import {clamp,dist} from './sim.js'
// All sounds come from oscillators, filtered noise and a short stereo echo.
export function audio(){
 let ctx,mix,echo,history,air,buzz,staticGain,breath,pan,tick=0,scratch=0,muted=false
 const dest=(node,bus)=>{node.connect(bus);return node}
 function volume(v,bus=mix){const o=dest(ctx.createGain(),bus);o.gain.value=v;return o}
 function osc(freq,type,bus){
  const o=dest(ctx.createOscillator(),bus);o.type=type;o.frequency.value=freq;o.start();return o
 }
 function noise(f,q,bus){
  const b=dest(ctx.createBiquadFilter(),bus);b.type='bandpass';b.frequency.value=f;b.Q.value=q
  const o=dest(ctx.createBufferSource(),b);o.buffer=history;o.loop=true;o.start(0,Math.random()*2);return {o,b}
 }
 function start(){
  if(!ctx){
   ctx=new AudioContext()
   const comp=dest(ctx.createDynamicsCompressor(),ctx.destination)
   mix=volume(muted?0:.52,comp)
   echo=dest(ctx.createDelay(),mix);echo.delayTime.value=.217
   const back=volume(.29,echo);echo.connect(back)
   history=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
   const a=history.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   air=volume(.185);noise(324,.68,air)
   staticGain=volume(.013);noise(4800,1,staticGain)
   buzz=volume(.035);osc(49.8,'triangle',buzz);osc(50.44,'sine',buzz);osc(74.8,'sine',buzz)
   pan=dest(ctx.createStereoPanner(),mix);breath=volume(0,pan)
   noise(1100,2.7,breath);osc(72,'sawtooth',volume(.17,breath))
   osc(72.94,'sawtooth',volume(.14,breath))
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function sweep(f,to,len,v,kind='sine',delay=0,wet=.22){
  if(!ctx||muted)return
  const o=ctx.currentTime+delay,gain=volume(0)
  gain.connect(volume(wet,echo))
  gain.gain.setValueAtTime(.0001,o);gain.gain.exponentialRampToValueAtTime(v,o+.017)
  gain.gain.exponentialRampToValueAtTime(.0001,o+len)
  let src,freq
  if(kind==='noise'){const n=noise(f,1.8,gain);src=n.o;freq=n.b.frequency}
  else {src=osc(f,kind,gain);freq=src.frequency}
  freq.setValueAtTime(f,o);freq.exponentialRampToValueAtTime(to,o+len)
  src.stop(o+len+.02)
 }
 function cue(name,k){
  if(!ctx||muted)return
  if(name==='foot'){
   sweep(106,38,.19,k*.29)
   sweep(740,140,.26,k*.34,'noise')
   sweep(1840,456,.18,k*.063,'noise',.064)
  }
  if(name==='switch'||name==='button'){
   sweep(2000,550,.082,.24,'noise');sweep(620,210,.074,.075,'triangle',.023)
  }
  if(name==='tape'||name==='start'){
   sweep(2900,310,.63,.36,'noise')
   sweep(320,53,1.9,.24,'triangle',.027)
   sweep(1900,936,.91,.038,'sine',.18)
   sweep(460,1240,1.16,.11,'noise',.63)
   sweep(46,40,3,.29,'sine',.14)
  }
  if(name==='knock'){
   for(let i of [0,.18,.6]){sweep(180,50,.47,.32,'sine',i,.43);sweep(2600,210,.24,.31,'noise',i)}
   sweep(277,94,1.9,.058,'triangle')
  }
  if(name==='tune'){sweep(110,37,2,.29);sweep(3711,750,.82,.45,'noise')}
  if(name==='dial'){sweep(1750,714,.066,.13,'noise');sweep(390+(k-910)*6,421,.14,k===937?.094:.015)}
  if(name==='repel'){sweep(3350,93,.86,.61,'noise');sweep(611,31,1,.13,'sawtooth');sweep(53,12,1.6,.31)}
  if(name==='low'){sweep(195,77,.33,.18,'triangle')}
  if(name==='lost'){
   for(let i of [91,205,230,760])sweep(i,i*.62,1.7,.11,'sawtooth')
   sweep(720,2351,1.43,.76,'noise');sweep(151,21,2.4,.47)
  }
  if(name==='win'){
   sweep(4700,131,.91,.5,'noise')
   for(let i=0;i<4;i++)sweep([146,220,277,329][i],[146,220,277,329][i],4,.11,'sine',i*.39)
  }
 }
 function update(g,active){
  if(!ctx)return
  const t=ctx.currentTime,q=active?g.fear:0
  function change(param,v){param.setTargetAtTime(v,t,.075)}
  change(buzz.gain,.048+q*.068)
  change(staticGain.gain,g.tuning&&active?.008+.17*Math.min(1,Math.abs(g.frequency-937)/8):(active?.014:.035)+q*.16+g.expose*.28)
  change(air.gain,.113+.034*Math.sin(t*.46))
  change(breath.gain,q*(.29+.14*Math.sin(t*3)))
  const dx=g.e.x-g.p.x,dz=g.e.z-g.p.z
  change(pan.pan,clamp((dx*Math.cos(g.p.yaw)+dz*Math.sin(g.p.yaw))/Math.max(1,dist(g.e,g.p)),-1,1))
  if(t>tick&&q>.12){
   tick=t+1.21-.77*q
   sweep(87,40,.23,q*.41);sweep(77,43,.21,q*.31,'sine',.148)
  }
  if(t>scratch&&active){
   scratch=t+6+Math.random()*9
   sweep(760,350,1.44,.16,'noise');sweep(677,659,1.25,.028,'sine',.17)
  }
 }
 function toggle(){
  muted=!muted;start()
  mix.gain.setTargetAtTime(muted?0:.52,ctx.currentTime,.034)
  return muted
 }
 function visibility(){if(ctx){if(document.hidden)ctx.suspend();else ctx.resume().catch(()=>{})}}
 return {cue,start,toggle,update,visibility}
}
