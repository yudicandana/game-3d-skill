import * as THREE from './vendor/three.module.min.js'
import {heightAt,random} from './terrain.js'
import {atmosphere} from './sky.js'
import {batch,settlements} from './settlements.js'

export {heightAt}
const white=0xfff5d7,navy=0x1f3b50,red=0xee4624
const sin=Math.sin,cos=Math.cos

// Local bows point north. A pale, broken double ribbon follows each stern.
function boat(scene,sail,accent,X,Z,w,d,phase,speed){
 const b=batch(),{face,box,drum}=b
 const W=sail?3:4.1
 for(let s of [-1,1]){
  let A=[0,2.8,-11],B=[W*s,2,-3],C=[W*.85*s,1.86,9],D=[0,2,9]
  face(white,A,B,C,D)
  face(accent,A,B,[.78*W*s,-.4,-3],[0,-.4,-11])
  face(white,B,C,[W*.72*s,-.5,9],[.78*W*s,-.4,-3])
  face(navy,B,C,[W*.88*s,1,9],[W*1.01*s,1,-3])
  for(let i=0;i<2;i++){
   let len=(sail?28:79)-i*14
   for(let j=0;j<10;j++){
    let p=(t,o)=>[s*(2+t*(i?9:16)+o*(1.1-t)*2.45+sin(t*23)*.54),.15,len*t+5]
    let u=j*.1,v=u+.098
    face((j+i)%3?0xbdeee7:0x85dad7,p(u,0),p(v,0),p(v,1),p(u,1))
   }
  }
 }
 box(0,.02,8.94,W*1.7,1.78,.17,accent)
 box(0,2,1,W*1.49,1.62,9,white)
 box(0,3,1,W*1.53,.78,7,navy)
 if(sail){
  drum(0,3,0,.24,.13,23,navy,5)
  face(white,[.2,25,0],[2,7,9],[.2,6.4,0])
  face(accent,[.1,24,-.8],[1,5,-9],[1.6,5,-.74])
  face(accent,[.21,20,2.3],[.21,24,.54],[1.95,7,8.5])
  face(accent,[0,26,0],[0,24.4,0],[0,25.5,4])
 }else{
  box(0,3.73,.64,W*1.58,.5,9.7,white)
  box(0,4.1,-.6,4.2,1.29,4,navy)
  box(0,5.32,-.6,4.7,.36,4.4,accent)
  drum(0,5.6,-.28,.25,.1,3,white,5)
 }
 const mesh=b.finish(scene)
 return time=>{
  let a=time*speed+phase
  mesh.position.set(X+w*cos(a),.064*sin(time*1.53+phase),Z+d*sin(a))
  mesh.rotation.y=Math.atan2(w*sin(a),-d*cos(a))
 }
}

function birds(scene){
 const r=random(29),p=[],c=[],flock=[]
 for(let [x,y,z] of [[-168,116,1130],[27,141,380],[385,198,-1261],[-248,91,-2280],[255,185,2310]]){
  for(let i=0;i<11;i++){
   flock.push([x,y,z,(i%2?1:-1)*i*4+r()*5,i*3,r()*6])
   for(let j=0;j<12;j++){
    p.push(0,0,0)
    if(j%6<3)c.push(.9,.92,.83);else c.push(.1,.17,.23)
   }
  }
 }
 let g=new THREE.BufferGeometry(),a=new THREE.Float32BufferAttribute(p,3)
 g.setAttribute('position',a);a.setUsage(THREE.DynamicDrawUsage)
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
 let m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}))
 m.frustumCulled=false;scene.add(m)
 return t=>{
  let i=0
  for(let [x,y,z,u,v,q] of flock){
   let h=t*.091+z,flap=sin(5.3*t+q)*Math.max(0,sin(t+q))*.84
   x+=104*cos(h)+u;y+=sin(t*.63+q)*2+6*sin(h*2);z+=94*sin(h)+v
   let set=(l,b,d)=>a.setXYZ(i++,x+cos(h)*l-sin(h)*d,y+b,z+sin(h)*l+cos(h)*d)
   for(let s of [-1,1]){
    set(0,0,.49);set(0,0,-.28);set(s,.37+flap*.25,0)
    set(0,0,-.28);set(s,.37+flap*.25,0);set(1.94*s,.08+flap,-.5)
   }
  }
  a.needsUpdate=true
 }
}

export function createLandscape(scene){
 const air=atmosphere(scene)
 const moves=[air.update,settlements(scene,air.uniforms),birds(scene),
  boat(scene,true,0xfa9328,-126,1295,46,94,2.55,.029),
  boat(scene,false,red,-40,1118,76,142,4.2,.071),
  boat(scene,true,0x287db5,214,1064,66,81,.5,.036),
  boat(scene,false,0xf09b23,-181,344,87,212,.32,.061),
  boat(scene,true,red,208,-691,93,152,3.7,.024),
  boat(scene,false,0x229dba,116,-1647,78,263,5,.038),
  boat(scene,true,red,-161,-2105,119,213,.23,.022),
  boat(scene,true,0xf99726,135,2345,61,152,2,.024)]
 function update(timeSeconds,camera,planePositionVector3){
  let p=planePositionVector3
  if(p)air.uniforms.glide.value=(p.y-10)/Math.max(1,p.z+2820)
  for(let move of moves)move(timeSeconds)
 }
 update(0)
 return {update,setLight:air.setLight}
}
