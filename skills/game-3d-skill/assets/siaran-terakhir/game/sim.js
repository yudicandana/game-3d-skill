// Metres, seconds. North is -Z. Cell (7,10) holds the transmitter.
export const plan=[
  '###############',
  '#...##...##...#',
  '#.............#',
  '#...##...##...#',
  '##.####.####.##',
  '##.####.####.##',
  '##...........##',
  '##.####.####.##',
  '##.####.####.##',
  '##.####.####.##',
  '##...........##',
  '######...######',
  '######...######',
  '###############'
]
export const S=3, X=i=>(i-7)*S, Z=j=>(j-10)*S
export const rooms=['Studio A','Arsip','Studio B','Ruang Siar']
export const spots=[2,7,12,7].map((i,k)=>({x:X(i),z:k===3?0:Z(1)-.72}))
export const cols=['#ff7148','#ffd477','#60ead9','#ff5840']
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const floor=(i,j)=>plan[j]?.[i]==='.'
export const cell=p=>[Math.round(p.x/S)+7,Math.round(p.z/S)+10]
export const fixtures=[]
// width and depth store full sizes. These same bounds place the scenery.
function block(kind,x,z,w,d,rot=0){fixtures.push({kind,x,z,w,d,rot})}
block('desk',0,0,2.8,1.23)
for(const p of spots.slice(0,3)) block('table',p.x,p.z,2.46,1.08)
for(let [i,j,side] of [[1,3,-1],[1,1,-1],[3,1,1],[6,1,-1],[8,1,1],[6,3,-1],[8,3,1],[13,1,1],[13,3,1],[11,3,-1],[6,12,-1],[8,12,1]]){
 block('rack',X(i)+side*.96,Z(j),.84,2.35,-side*Math.PI/2)
}
for(let [i,j,side] of [[2,5,1],[2,9,-1],[12,7,-1],[7,4,-1],[12,5,1],[7,9,1]])
 block('cab',X(i)+side*1.16,Z(j)+.41,.66,1.27,-side*Math.PI/2)
export function blocked(x,z,r=.27){
 let i=Math.round(x/S)+7,j=Math.round(z/S)+10
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)
  if(!floor(a,b)&& Math.abs(x-X(a))<S*.5+r && Math.abs(z-Z(b))<S*.5+r)return true
 return fixtures.some(o=>Math.abs(o.x-x)<o.w*.5+r && Math.abs(o.z-z)<o.d*.5+r)
}
function clear(a,b,r=.05){
 let n=Math.ceil(dist(a,b)/.15)
 for(let i=1;i<n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r))return false
 return true
}
function move(p,dx,dz,r=.27){
 if(!blocked(p.x+dx,p.z,r))p.x+=dx
 if(!blocked(p.x,p.z+dz,r))p.z+=dz
}
const rad=.24, stride=.75
const node=(i,j)=>({x:i*stride,z:j*stride})
const dirs=[[1,0],[-1,0],[0,1],[0,-1]]
function path(a,b){
 const endX=Math.round(b.x/stride),endZ=Math.round(b.z/stride)
 let sx=Math.round(a.x/stride),sz=Math.round(a.z/stride)
 const queue=[{i:sx,j:sz}],seen=new Set([sx+sz*256])
 let best=Infinity,goal
 for(let n=0;n<queue.length;n++){
  let p=queue[n],cost=(p.i-endX)**2+(p.j-endZ)**2
  if(cost<best){best=cost;goal=p}
  if(!cost)break
  for(const [di,dj] of dirs){
   const i=p.i+di,j=p.j+dj,key=i+j*256
   if(seen.has(key))continue
   seen.add(key)
   if(!blocked(i*stride,j*stride,rad+.04))queue.push({i,j,prev:p})
  }
 }
 let result=[]
 while(goal){result.push(node(goal.i,goal.j));goal=goal.prev}
 return result
}
const patrol=[[2,6],[2,2],[7,2],[12,2],[12,6],[7,6],[7,10],[2,10],[2,6],[12,6],[12,10],[7,10]]
export class Game {
 constructor(emit=()=>{}){
  this.emit=emit
  this.p={x:0,z:2.23,yaw:0,pitch:-.12}
  this.e={x:0,z:Z(6),yaw:0}
  this.time=0;this.glimpse=0;this.seen=false;this.got=[false,false,false];this.n=0;this.lamp=true
  this.energy=1;this.cool=0;this.fear=0;this.expose=0;this.noise=0
  this.grace=0;this.awake=false;this.sight=false;this.chase=0;this.lock=0
  this.way=0;this.route=[];this.memory=null;this.patrol=0
  this.step=0;this.steps=0;this.motion=0;this.outcome='';this.hidden=0
  this.tuning=false;this.atDesk=false;this.note=0;this.flicker=0;this.used=0;this.exhausted=false
 }
 get near(){
  const p=this.p
  return spots.findIndex((o,k)=>{
   let d=dist(p,o)
   return !this.got[k] && d<(k===3?2.75:2.55) &&
     ((o.x-p.x)*Math.sin(p.yaw)-(o.z-p.z)*Math.cos(p.yaw))/d>.43
  })
 }
 get room(){
  const [i,j]=cell(this.p)
  if(j<=3 && (i<4||i>10||i>=6&&i<=8))return rooms[i<4?0:i>10?2:1]
  if(j>=10&&i>=6&&i<=8)return rooms[3]
  return j===6?'Lorong Tengah':i<7?'Sayap Barat':i>7?'Sayap Timur':'Lorong Utama'
 }
 use(){
  if(this.outcome||this.tuning)return
  const k=this.near
  if(k===-1){this.emit('empty');return}
  if(k===3){
   if(this.n===3)this.tune()
   else this.emit('hint')
   return
  }
  this.n++
  this.got[k]=true
  this.energy=Math.max(this.energy,.75);this.cool=0
  this.emit('tape',k)
  this.note=4;this.flicker=.45
  if(!this.awake){this.awake=true;this.spawn(2.6)}
  else { this.listen(6);this.grace=Math.max(this.grace,1.25) }
 }
 tune(){
  this.atDesk=true;this.tuning=true;this.outcome='';this.awake=true
  this.expose=0;this.lit=false;this.hidden=0;this.fear=0;this.motion=0
  this.p={x:0,yaw:0,pitch:-.154,z:2.24}
  this.e={x:0,z:-15,yaw:0};this.lamp=false;this.sight=true
  this.frequency=918;this.stable=0;this.remaining=18;this.repeat=0;this.flicker=.4
  this.emit('tune')
 }
 dial(dir){
  if(!this.tuning)return
  this.frequency=clamp(this.frequency+dir,910,961)
  this.emit('dial',this.frequency)
 }
 transmit(dt,dir){
  this.remaining-=dt
  const q=1-this.remaining/18
  this.e.z=-15+q*13.9
  this.fear=.05+.78*q*q
  this.repeat-=dt
  if(dir&&this.repeat<=0){
   this.dial(dir)
   this.repeat=this.frequency===937?.63:Math.abs(this.frequency-937)<4?.23:.084
  }
  if(!dir&&this.frequency===937)this.stable+=dt
  else this.stable=0
  if(this.stable>=1.45||this.remaining<=0){
   this.tuning=false
   this.outcome=this.stable>=1.45?'win':'lost'
   this.emit(this.outcome)
  }
 }
 toggle(){
  if(this.cool>0||this.outcome||this.tuning)return
  this.lamp=!this.lamp;this.emit('switch')
 }
 listen(t){
  this.chase=t;this.memory={x:this.p.x,z:this.p.z}
 }
 spawn(delay){
  // Start around a corner, never materialize in grabbing distance.
  const p=this.p
  const candidates=patrol.map(([i,j])=>({x:X(i),z:Z(j)})).filter(o=>!blocked(o.x,o.z,.3)&&dist(o,p)>9)
  const goal=this.n===1?14:18
  const cost=o=>Math.abs(dist(p,o)-goal)+(clear(p,o)?8:0)
  candidates.sort((a,b)=>cost(a)-cost(b))
  const at=candidates[0]
  this.e={...at,yaw:Math.atan2(p.x-at.x,p.z-at.z)}
  this.pathTime=0;this.grace=delay;this.route=[];this.expose=0
  this.sight=false;this.listen(delay+6)
 }
 tick(dt,input){
  if(this.outcome)return
  let p=this.p, e=this.e
  this.time+=dt;this.note=Math.max(0,this.note-dt)
  this.flicker=Math.max(0,this.flicker-dt);this.cool=Math.max(0,this.cool-dt)
  if(this.tuning){this.transmit(dt,Math.sign(input.turn||input.x));return}
  p.yaw+=input.turn*dt*2.15
  const moving=Math.hypot(input.x,input.z)
  const sprint=moving&&input.run&&!this.exhausted
  this.used=clamp(this.used+(sprint?.155:-.22)*dt,0,1)
  if(this.used>=1)this.exhausted=true
  if(this.used<.36)this.exhausted=false
  const rate=input.sneak?1.42:sprint?5.15:2.92
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),speed=dt*rate/Math.max(moving,1)
  const a=p.x,b=p.z
  move(p,(input.x*c+input.z*s)*speed,(input.x*s-input.z*c)*speed)
  const walked=Math.hypot(p.x-a,p.z-b)
  this.motion+=(walked/dt-this.motion)*Math.min(1,dt*12)
  this.step+=walked;this.steps+=walked
  this.noise=clamp(this.noise-dt*1.3,0,1)
  if(this.step>.52+rate*.25){
   this.step=0;this.noise=input.sneak?.15:sprint?1:.48;this.emit('foot',this.noise)
   if(this.awake&&dist(p,e)<(input.sneak?2.8:sprint?23:7.5))this.listen(4)
  }
  if(!this.lamp)this.energy=Math.min(1,this.energy+.19*dt)
  else this.energy=Math.max(0,this.energy-.0065*dt)
  if(!this.energy&&this.lamp){this.lamp=false;this.cool=1.5;this.emit('low')}
  if(!this.awake){
   // A passing silhouette at the first junction. It cannot hurt the player.
   if(!this.seen&&p.z<-.96&&p.z>-8&&c>.69&&this.motion>.5){
    for(let x of [-15,0,15])if(Math.abs(p.x-x)<1.34){
     this.glimpse=.98;this.seen=true;this.gx=x;this.emit('knock');break
    }
   }
   if(this.glimpse>0){
    this.glimpse=Math.max(0,this.glimpse-dt)
    this.e={x:this.gx+(.49-this.glimpse)*6.1,z:-12,yaw:.72}
    this.fear=this.glimpse>0?.22*Math.sin(this.glimpse*3.2):0
    if(this.glimpse<.09)this.flicker=.16
   }
   return
  }
  this.grace=Math.max(0,this.grace-dt)
  if(this.hidden>0){
   this.hidden-=dt;this.fear=Math.max(0,this.fear-2*dt)
   if(this.hidden<=0)this.spawn(1.7)
   return
  }
  let d=dist(p,e)
  this.chase=Math.max(0,this.chase-dt)
  this.sight=d<17&&clear(e,p)
  if(this.sight&&d<(this.lamp?14.2:6.4))this.listen(3.2)
  const danger=(this.sight?1:.54)*clamp(1-d/15,0,1)
  this.fear+=(danger-this.fear)*dt*6
  const face=(s*(e.x-p.x)-c*(e.z-p.z))/Math.max(.01,d)
  const hit=this.sight&&this.lamp&&face>.936&&Math.abs(p.pitch)<.48&&d<8.7
  this.lit=hit
  this.expose=clamp(this.expose+(hit?.96:-1.5)*dt,0,1)
  if(hit)this.energy=Math.max(0,this.energy-dt*.125)
  if(this.expose>=1){
   this.hidden=8.5;this.expose=0;this.sight=false;this.lit=false
   this.energy=Math.max(.01,this.energy-.11);this.emit('repel')
   this.flicker=.26;return
  }
  if(this.grace>0)return
  if(d<.94 && this.sight&&!hit){this.outcome='lost';this.emit('lost');return}
  let goal=this.memory
  if(!this.chase||!goal||(!this.sight&&dist(goal,e)<.55)){
   if(this.chase)this.chase=0
   let [i,j]=patrol[this.patrol]
   goal={x:X(i),z:Z(j)}
   if((i===7&&j===10))goal.z=1.49
   if(dist(e,goal)<.65)this.patrol=(this.patrol+1)%patrol.length
  }
  this.pathTime-=dt
  if(this.pathTime<=0){this.route=path(e,goal);this.pathTime=.31}
  let target=goal
  if(!clear(e,goal,rad)){
   target=this.route.find(point=>dist(e,point)>.13&&clear(e,point,rad))||this.route[0]||goal
  }
  e.yaw=Math.atan2(target.x-e.x,target.z-e.z)
  const pace=(this.chase?2.9+this.n*.29:1.92)*(hit?.025:1)
  const amount=Math.min(dist(target,e),dt*pace)
  move(e,Math.sin(e.yaw)*amount,Math.cos(e.yaw)*amount,rad)
 }
}
