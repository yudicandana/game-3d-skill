import {T,group,wire,cyl,ball,mat,lit,glow,rand,pack} from './art.js'
import {dist} from './sim.js'
export function listener(scene){
 const root=group(scene),body=group(root),torso=group(body),neck=group(body,0,1.99,.18),head=group(neck)
 const shadow=lit(0x030403),rib=mat(0x110e0d,25,0x080808),bone=mat(0x968571,21),cut=0x33100d
 ball(torso,shadow,0,1.55,.01,.278,.54,.23);ball(torso,shadow,0,1.81,0,.47,.225,.19)
 ball(torso,shadow,0,1.15,0,.17,.39,.16)
 for(let i=0;i<12;i++)for(let s of [-1,1]){
  wire(torso,rib,[[0,1.65,.175],[s*.21,1.81-i*.045,.16],[s*.31,1.8-i*.033,-.03],[0,1.9-i*.04,-.19]],.017,9)
 }
 for(let i=0;i<33;i++){
  let a=rand()*6.28,x=Math.sin(a),z=Math.cos(a)
  wire(torso,i%4?shadow:rib,[[x*.32,1.88,z*.162],[x*.29,1.46,z*.22],[x*.18,1.07,z*.15],[x*(.11+rand()*.29),rand()*.82,z*.22-.23]],rand()*.034+.012,8)
 }
 for(let i=0;i<18;i++){
  let x=rand()-.5
  wire(torso,shadow,[[x*.3,1.91,0],[x*1.2,2.14+rand()*.2,-.08],[x*1.83,1.61+rand()*.84,-.26],[x*2.12,1+rand()*1.53,-.49]],.008+rand()*.01,13)
 }
 const arms=[],legs=[]
 for(let s of [-1,1]){
  let arm=group(body,.407*s,1.815,0),leg=group(body,.113*s,.98,0)
  wire(arm,shadow,[[0,0,0],[s*.148,-.36,-.05],[s*.20,-.703,.038],[s*.135,-1.17,.33]],.066)
  ball(arm,shadow,s*.052,-.108,0,.129,.201,.123)
  ball(arm,rib,s*.15,-1.27,.34,.079,.149,.077)
  for(let j=0;j<5;j++)wire(arm,rib,[[s*.15,-1.31,.34],[s*(.05+j*.048),-1.47,.36],[s*(.049+j*.043),-1.61+Math.abs(j-2)*.05,.436]],.017,6)
  wire(leg,shadow,[[0,.07,0],[s*.091,-.51,.103],[s*.02,-.934,.013],[s*.023,-.96,.209]],.077)
  arms.push(arm);legs.push(leg);pack(arm);pack(leg)
 }
 ball(head,shadow,0,.118,.03,.2,.31,.175)
 // A cracked ceramic face with a vertical speaker grille for a mouth.
 ball(head,bone,0,.118,.124,.165,.256,.107)
 ball(head,shadow,0,.038,.204,.067,.154,.044)
 for(let j=0;j<6;j++)ball(head,cut,0,-.035+j*.029,.247,.059,.005,.005)
 const coal=lit(0xff3719),hot=lit(0xffd893)
 for(let s of [-1,1]){
  ball(head,shadow,s*.079,.21,.212,.068,.055,.024)
  ball(head,coal,s*.079,.205,.237,.019,.019,.011)
  ball(head,hot,s*.079,.205,.245,.008,.012,.007)
  cyl(head,rib,s*.19,.161,.039,.112,.064,'x')
  wire(head,cut,[[s*.075,.171,.221],[s*.12,.101,.199],[s*.092,.022,.195],[s*.079,-.063,.163]],.007)
 }
 wire(head,shadow,[[.016,.365,.145],[.04,.307,.189],[-.021,.283,.211],[.016,.227,.225]],.006)
 wire(head,rib,[[-.21,.173,.017],[-.175,.438,0],[0,.494,.031],[.175,.438,0],[.21,.173,.016]],.021)
 pack(head);pack(torso)
 for(let s of [-1,1])glow(neck,0xff3411,s*.079,.205,.261,.31,.22,.86)
 const aura=glow(root,0xd72b16,0,1.62,-.61,3.1,3.6,.27)
 const shade=glow(root,0x090101,0,1.1,-.36,1.35,1.7,.3)
 return (g,cam,t,menu,lossAge)=>{
  const lost=g.outcome==='lost'
  root.visible=(g.awake||g.glimpse>0)&&g.hidden<=0&&!menu&&g.outcome!=='win'
  if(!root.visible)return
  const q=lost?1:g.expose, d=dist(g.e,g.p)
  let stride=Math.sin(t*8),rhythm=Math.cos(t*4.1)
  root.position.set(g.e.x,0,g.e.z)
  root.rotation.y=g.sight?Math.atan2(g.p.x-g.e.x,g.p.z-g.e.z):g.e.yaw
  root.scale.setScalar(1)
  if(lost){
   const length=1.12-.36*Math.min(1,lossAge*4.2)
   cam.rotation.set(0,-g.p.yaw,0,'YXZ')
   root.position.set(Math.sin(g.p.yaw)*length+g.p.x,-.525,g.p.z-Math.cos(g.p.yaw)*length)
   root.rotation.y=-g.p.yaw
  }
  let dx=.012*Math.sin(t*4)+q*.029*Math.sin(t*79)
  body.position.set(dx,.048*Math.abs(stride)-.07+.03*q*Math.sin(t*36),0)
  neck.rotation.set(.08+.13*rhythm-.16*q,.13*Math.sin(t*3.6),.29+.19*rhythm+.18*q*stride)
  neck.position.z=.18+.035*stride
  for(let i=0;i<2;i++){
   arms[i].rotation.x=(i?1:-1)*.24*rhythm-.14-(d<2?.95:0)+.81*q
   arms[i].rotation.z=(i?1:-1)*(.08+.15*q+.073*stride)
   legs[i].rotation.x=(i?1:-1)*.53*rhythm
  }
  aura.material.opacity=.21+.32*q
  shade.material.opacity=.3+.22*q
 }
}
