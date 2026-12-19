import * as T from './vendor/three.module.min.js'
import {bank,n,ground,heightAt,random,islands,sat} from './terrain.js'
import {bridgeZ} from './sky.js'

const ivory=0xffefce,red=0xe63321,ink=0x25354a,wood=0x814533,slate=0x475269,gold=0xffb52d
const sin=Math.sin,cos=Math.cos,tau=Math.PI*2
const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// Local coordinates keep the small architecture details reusable. All parts
// of a town share one draw call; only the moving pieces get their own batch.
export function batch(){
 let pos=[],col=[],C=new T.Color(),ox=0,oy=0,oz=0,u=1,v=0
 function at(x=0,y=0,z=0,a=0){ox=x;oy=y;oz=z;u=cos(a);v=sin(a)}
 function put([x,y,z]){
  pos.push(ox+u*x-v*z,oy+y,oz+v*x+u*z)
  col.push(C.r,C.g,C.b)
 }
 function face(c,a,b,d,e){
  C.set(c);put(a);put(b);put(d)
  if(e){put(a);put(d);put(e)}
 }
 function rect(x,y,z,w,d,c){
  w/=2;d/=2
  face(c,[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d])
 }
 function box(x,y,z,w,h,d,c){
  let p=x-w/2,q=x+w/2,r=z-d/2,s=z+d/2,b=y+h
  for(let j of [p,q])face(c,[j,y,r],[j,b,r],[j,b,s],[j,y,s])
  for(let j of [r,s])face(c,[p,y,j],[p,b,j],[q,b,j],[q,y,j])
  rect(x,b,z,w,d,c)
 }
 function drum(x,y,z,r,R,h,c,k=10){
  for(let i=0;i<k;i++){
   let a=tau*i/k,b=tau*(i+1)/k
   let p=[x+cos(a)*r,y,z+sin(a)*r],q=[x+cos(b)*r,y,z+sin(b)*r]
   let m=[x+cos(a)*R,y+h,z+sin(a)*R],l=[x+cos(b)*R,y+h,z+sin(b)*R]
   face(c,p,q,l,R?m:null)
   if(R)face(c,m,l,[x,y+h,z])
  }
 }
 function finish(scene,material=lit){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  let mesh=new T.Mesh(g,material)
  scene.add(mesh);return mesh
 }
 return {at,face,rect,box,drum,finish}
}

function road(s,z){
 return (bank(s,z-38)+2*bank(s,z)+bank(s,z+38))*.25+s*(46+10*sin(z/140)+9*cos(z/91))
}
// Two channels contain ground contact shadows and a terrain-conforming road.
function print(u){
 const w=2048,h=4096,a=new Uint8Array(w*h*2)
 const tex=new T.DataTexture(a,w,h,T.RGFormat)
 tex.generateMipmaps=tex.needsUpdate=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 u.atlas={value:tex}
 for(let s of [-1,1])for(let j=150;j<3750;j++){
  let z=j*2-4095,x=road(s,z),k=Math.hypot(1,(road(s,z+3)-road(s,z-3))/6)
  for(let i=Math.floor((x-7*k)/1.5)+1024;i<(x+7*k)/1.5+1024;i++){
   let d=Math.abs((i-1023.5)*1.5-x)/k
   a[(j*w+i)*2+1]=d<.58&&j%7<3?191:d<4?125:d<5.5?225:80
  }
 }
 return (x,z,size,len,opacity=226)=>{
  let along=.52*len,r=Math.ceil(size/1.5)
  for(let j=-r;j<=r+along;j++){
   let t=sat(j/along),v=Math.round(2048+z/2)+j
   if(v<1||v>=h-1)continue
   for(let i=-r;i<=r;i++){
    let u=Math.round(1024+x/1.5+t*len*.51)+i
    if(u<1||u>=w-1)continue
    let alpha=opacity*sat((1-Math.abs(i)/r-.32*t-Math.max(0,-j,j-along)/r)*2.2)
    let p=2*(v*w+u)
    a[p]=Math.max(a[p],alpha)
   }
  }
 }
}

// A masonry railway carried on thirteen vaults. Keep the train roof below 54 m.
function rail(scene,B){
 const {at,face,box}=B,A=Math.atan(.18)
 at(0,0,bridgeZ,A)
 for(let i=-6;i<=6;i++){
  let x=i*82
  box(x-41,-5,0,11,18,15,0xa6967e)
  box(x-41,1,0,13,3,17,0x7c7167)
  box(x-41,12,0,13,1.4,16,ivory)
  for(let j=0;j<16;j++){
   let a=j*Math.PI/16,b=(j+1)*Math.PI/16
   let p=x-36*cos(a),q=x-36*cos(b),y=12+29*sin(a),u=12+29*sin(b)
   face(0x75695e,[p,y,7],[q,u,7],[q,u,-7],[p,y,-7])
   for(let z of [-7,7]){
    face(0xc4b598,[p,y,z],[q,u,z],[q,46,z],[p,46,z])
    let d=1.01*z
    face(j%3?0xf3dcb4:0xe4cba6,[p,y,d],[q,u,d],[x-39*cos(b),12+32*sin(b),d],[x-39*cos(a),12+32*sin(a),d])
   }
  }
  for(let s of [-1,1]){
   box(x+s*38.5,12,0,5,34,14,0xc4b598)
   box(x+s*41,12,0,3,35,15,0xd9c7a9)
  }
 }
 box(0,45,0,1068,1.5,15,0x857467)
 box(0,46.5,0,1068,1.4,16,0xf4dfbc)
 for(let s of [-1,1]){
  box(0,47.9,1.15*s,1068,.23,.22,ink)
  box(0,47.9,7*s,1068,.91,.58,0xb1957c)
  for(let x=-522;x<532;x+=18)box(x,47.8,7*s,1.5,1.36,1.2,ivory)
 }
 const train=batch()
 for(let i=-3;i<=3;i++){
  let x=i*22
  train.box(x,0,0,20.6,1,3.6,ink)
  train.box(x,.93,0,21.5,3.8,4,red)
  train.box(x,4.7,0,21,.38,3.9,0xcfd5cd)
  for(let z of [-2.02,2.02]){
   train.box(x,2,z,21.4,.53,.06,ivory)
   for(let j=-3;j<=3;j++)train.box(x+2.84*j,2.62,z,2.4,1.42,.08,ink)
  }
 }
 const car=train.finish(scene)
 car.rotation.y=-A
 return t=>{
  let x=(t*16+807)%1290-645
  car.position.set(x,48.08,bridgeZ+x*.18)
 }
}

function lighthouse(B,L,shadow){
 let x=157,z=1370,y=heightAt(x,z)
 let {at,box,drum,face}=B
 at(x,y,z);L.at(x,y,z)
 shadow(x,z,13,55)
 drum(0,-14,0,17,14,14,0x968574,12)
 drum(0,0,0,13,13,1,ivory,16)
 drum(0,1,0,9,8,3,slate,16)
 for(let i=0;i<5;i++)drum(0,4+i*7,0,8-.59*i,8-.59*(i+1),7,i%2?red:ivory,16)
 for(let i=0;i<3;i++){
  let r=7.7-i*1.18
  box(-.4,5+14*i,r-.36,1.8,i?2.75:5,.57,ink)
  if(i)box(-.4,5.4+14*i,r+.03,1.15,1.81,.23,0x6b9ead)
 }
 drum(0,39,0,5.16,7.34,2.1,red,16)
 drum(0,41,0,7.4,7.4,.84,ink,16)
 drum(0,41.8,0,4.38,4.38,1.4,ivory,12)
 drum(0,43.2,0,4.26,4.26,5,0x245769,12)
 for(let i=0;i<16;i++){
  let a=i*tau/16,b=(i+1)*tau/16
  box(7*cos(a),41.7,7*sin(a),.22,2.1,.22,ink)
  face(ink,[7*cos(a),43.44,7*sin(a)],[7*cos(b),43.44,7*sin(b)],[7*cos(b),43.79,7*sin(b)],[7*cos(a),43.79,7*sin(a)])
  if(i%2===0)box(4.2*cos(a),43,4.2*sin(a),.42,5.35,.42,ink)
 }
 L.drum(0,44.56,0,4.29,4.29,2.42,0xffe59b,12)
 drum(0,48,0,5.37,5.37,.96,ink,16)
 drum(0,48.93,0,5.38,.85,3.98,red,16)
 drum(0,52.9,0,.4,.16,3,ink,6)
 L.drum(0,55.8,0,.5,.45,.65,red,6)
}

function towns(B,r,shadow,occupied){
 const {at,face,box,drum}=B
 function house(x,z,a,style=0){
  let y=heightAt(x,z)
  if(y<3)return
  let w=style?10:6+r()*4,d=style?14:5+r()*4,h=style?13:6+Math.floor(r()*3)*3,H=h+w*.57
  let c=style?ivory:[0xf5d6a4,0xf6eed4,0xefab76,0xb88160,0xffeca8][Math.floor(5*r())]
  let top=style?0xc64327:[0xbc482f,0x9d3522,0xde6a34,0x673629,slate][Math.floor(r()*5)]
  let A=w+1.2,D=d+1.4
  at(x,y,z,a)
  shadow(x,z,w*1.6,h+4)
  occupied.push([x,z,Math.max(w,d)+5])
  box(0,-15,0,w*2,16,d*2,0x968774)
  box(0,1,0,w*2,h-1,d*2,c)
  for(let s of [-1,1]){
   face(top,[0,H,-D],[s*A,h-.6,-D],[s*A,h-.6,D],[0,H,D])
   face(wood,[s*A,h-.6,-D],[s*A,h-1.2,-D],[s*A,h-1.2,D],[s*A,h-.6,D])
   face(c,[-w,h,s*d],[0,H,s*d],[w,h,s*d])
   for(let j of [-1,0,1]){
    let m=w*j*.57,p=d*j*.59
    face(ink,[m-1,h-4,s*(d+.08)],[m+1,h-4,s*(d+.08)],[m+1,h-1.6,s*(d+.08)],[m-1,h-1.6,s*(d+.08)])
    face(ink,[s*(w+.08),h-4,p-1],[s*(w+.08),h-4,p+1],[s*(w+.08),h-1.6,p+1],[s*(w+.08),h-1.6,p-1])
   }
  }
  box(-.43*w,h,d*.45,1.55,H-h+1.2,1.6,c)
  if(!style){
   box(0,.7,d,2.4,4,.3,wood)
   if(h>8)box(0,h-5,d+.72,w*1.75,1.37,1.69,wood)
  }else if(style===1){
   box(0,-7,d,11,36,11,ivory)
   box(0,29,d,12,1,12,wood)
   for(let s of [-1,1]){
    box(0,22,d+s*5.54,3,4,.25,ink)
    box(s*5.54,22,d,.2,4,3,ink)
   }
   drum(0,30,d,8.9,2,6,0x255059,4)
   drum(0,35,d,3.2,0,16,0x327778,6)
   box(0,49,d,.48,5,.48,gold);box(0,52,d,3,.48,.48,gold)
  }else{
   box(0,0,d+1,.34,26,.34,ink)
   box(4,20,d+1,8,6,.28,red)
   box(4,21,d+1,1.4,4,.38,ivory);box(4,22.35,d+1,4,1.3,.39,ivory)
  }
 }
 house(-390,600,-.43,1);house(439,-680,.55,2)
 house(187,1370,.22,2)
 for(let [s,cz,count] of [[-1,1280,28],[-1,598,39],[1,-680,32],[1,237,20],
  [1,1105,16],[-1,-1817,17],[1,-2344,15],[-1,2400,19],[1,2750,14]]){
  for(let i=0;i<count*4&&count;i++){
   let z=cz+(r()-.5)*327,d=road(s,z),x=d+s*(r()<.27?-20:20+r()*107)
   if(heightAt(x,z)<4||Math.abs(z-bridgeZ-.18*x)<26||occupied.some(([a,b,R])=>(a-x)**2+(b-z)**2<(R+12)**2))continue
   house(x,z,(r()-.5)*.61+s*.25)
   count--
  }
  let x=bank(s,cz)
  at(x,0,cz)
  box(-s*16,1,0,54,1.5,6,wood)
  for(let i=-1;i<2;i++){
   box(-s*39,1,i*8,5,1.5,16,0xb89161)
   box(-s*38,-.5,i*13,.87,4,.87,ivory)
  }
 }
}

function woods(scene,B,r,shadow,occupied){
 let close=[],far=[]
 function pine(x,z,near){
  let y=heightAt(x,z)
  if(y<2||y>820||Math.abs(z-bridgeZ-.18*x)<15||z< -2430&&Math.abs(x)<266)return
  if(near&&(Math.abs(road(x<0?-1:1,z)-x)<8||
    occupied.some(([a,b,R])=>Math.abs(a-x)<R&&Math.abs(b-z)<R)))return
  let h=near?9+16*r():15+22*r()
  if(y>160&&Math.abs(heightAt(x+5,z)-y)>7)return
  let col=new T.Color([0x25593e,0x2c5946,0x337055,0x5a813a,0x163f34,0x47783b][Math.floor(6*r())])
  if(r()<.036)col.set(0xd3a337)
  ;(near?close:far).push([x,y-1.5,z,h,col])
  shadow(x,z,h*.25,h*.75)
 }
 for(let i=0;i<26700;i++){
  let s=r()<.5?-1:1,z=r()*7280-3970,d=7+1150*r()**1.65,x=bank(s,z)+s*d
  if(n(x/127,z/167)+n(x/48,z/51)*.44<r()*.7-.43)continue
  pine(x,z,d<168)
 }
 for(let [a,b,w,l] of islands)for(let i=0;i<w*1.38;i++)
  pine(a+(r()-.5)*1.87*w,b+(r()-.5)*1.95*l,true)
 for(let group of [close,far]){
  let b=batch(),near=group===close
  function cone(y,w,h,k,c){
   for(let i=0;i<k;i++){
    let a=i*tau/k,beta=(i+1)*tau/k
    b.face(c,[w*cos(a),y,w*sin(a)],[w*cos(beta),y,w*sin(beta)],[0,h,0])
   }
  }
  if(near){
   cone(-.19,.044,.65,3,0xd19a7d)
   cone(.16,.244,.8,5,0xb3b7ae)
  }
  cone(near?.39:-.13,near?.191:.26,1,near?5:4,0xffffff)
  let g=b.finish(new T.Group()).geometry
  const m=new T.InstancedMesh(g,lit,group.length),M=new T.Object3D()
  group.forEach(([x,y,z,h,C],i)=>{
   M.position.set(x,y,z);M.scale.setScalar(h)
   M.rotation.y=r()*tau;M.updateMatrix()
   m.setMatrixAt(i,M.matrix);m.setColorAt(i,C)
  })
  scene.add(m)
 }
 // Wave-cut boulders: scatter clumps at the feet of the cliffs and islets.
 for(let i=0;i<920;i++){
  let s=i%2?1:-1,z=r()*6980-3710,x=bank(s,z)+r()*15-9
  if(i<315){
   let [a,b,w,d]=islands[i%islands.length],t=tau*r()
   x=a+w*cos(t);z=b+d*sin(t)
  }
  let y=Math.min(heightAt(x,z),ground(x,z)),w=1.8+6*r()
  if(y< -6||Math.abs(x)<110&&z< -2230)continue
  B.at(x,y,z,r()*tau)
  B.drum(0,-w,0,w*1.35,w*.65,w*(1.18+r()*.58),[0xbba387,0x918575,0x6f6860,0xc4b7a0][i%4],5)
 }
}

function airport(B,L,shadow){
 const {at,box,rect,drum,face}=B,paint=0xfffae3
 at(0,10,0);L.at(0,10,0)
 rect(0,.07,-3125,61,876,0xbda889)
 rect(0,.11,-3125,54,850,0x424951)
 rect(-125,.09,-3100,148,504,0x999485)
 rect(-75,.13,-3125,21,754,0x686963)
 for(let z of [-3490,-3130,-2760]){
  rect(-49,.15,z,58,22,0x666763)
  rect(-48,.2,z,54,.53,gold)
 }
 rect(-75,.22,-3125,.6,730,gold)
 for(let s of [-1,1]){
  rect(s*25.7,.17,-3125,.76,842,paint)
  rect(0,.18,-3125+s*423,52,2.2,paint)
  rect(s*12,.18,-2850,6,38,paint)
  rect(s*12,.18,-3400,6,38,paint)
  for(let i=0;i<5;i++)for(let end of [-1,1])
   rect(s*(4.1+i*4.45),.18,-3125+end*406,2.45,25,paint)
  for(let i=0;i<=34;i++){
   let z=-2700-i*25,x=s*28
   L.box(x,.23,z,1.25,.55,1.46,i>27?gold:paint)
   if(s<0&&i%2===0)L.box(-87,.26,z,.69,.39,1.21,0x59caff)
  }
 }
 for(let z=-2805;z>=-3450;z-=42)rect(0,.18,z,1.46,23,paint)
 for(let i=-6;i<=6;i++){
  L.box(i*4,.12,-2699,1.91,.09,1.17,0x74ff5a)
  L.box(i*4,.12,-3551,1.91,.09,1.17,red)
 }
 // Seven-stroke threshold numerals, laid out facing each approach.
 function digit(x,code){
  const bars=[[0,-15,11,3],[4,-7,3,15],[4,7,3,15],[0,15,11,3],[-4,7,3,15],[-4,-7,3,15],[0,0,11,3]]
  for(let i of code){
   let [a,b,w,h]=bars[i];rect(x+a,.2,b,w,h,paint)
  }
 }
 at(0,10,-2760);digit(-8,'01236');digit(8,'023456')
 at(0,10,-3490,Math.PI);digit(-8,'12');digit(8,'0123456')
 at(0,10,0)
 for(let i=0;i<13;i++){
  let z=-2685+i*19,w=i===5?4:1,y=10.35
  B.box(0,-10,z,1.05,y,1.05,ink)
  B.box(0,.29,z,w*6+.5,.29,.68,red)
  for(let j=-w;j<=w;j++)L.box(j*3,.56,z,1.47,.28,1.07,paint)
 }
 for(let i=0;i<4;i++){
  box(-37-4*i,0,-2820,2.45,1.28,2,slate)
  L.box(-37-4*i,1.24,-2819,2.33,1.08,1.47,0x31262a)
 }
 // Hangars with ribbed folded roofs and stacked sliding door panels.
 for(let z of [-3292,-3210,-2990,-2917]){
  let rescue=z===-2917
  at(-162,10,z,-Math.PI/2)
  shadow(-162,z,36,21)
  box(0,0,0,62,16,52,rescue?0xe9dfcc:0xbdbeb4)
  for(let s of [-1,1]){
   face(rescue?red:0x637b83,[0,22,-28],[s*33,16,-28],[s*33,16,28],[0,22,28])
   face(ivory,[-31,16,s*26],[0,22,s*26],[31,16,s*26])
  }
  box(0,0,26,54,13,.4,ink)
  for(let i=0;i<6;i++){
   box(i*8.9-22.25,0,26.44,8.63,11,.67,slate)
   box(i*8.9-22.25,8.4,26.86,8,2,.13,0x90bec8)
  }
  box(0,13,26,64,2,2,rescue?red:ivory)
  if(rescue){
   box(0,11.2,27.3,11,10,.56,red)
   box(0,15.1,27.64,7,2.3,.29,paint)
   box(0,12.8,27.64,2.35,7,.3,paint)
   rect(0,.27,51,32,32,0xaa352a)
   rect(0,.29,51,21,7,paint);rect(0,.29,51,7,21,paint)
  }
 }
 at(-135,10,-3081)
 shadow(-135,-3081,16,48)
 box(-18,0,0,51,13,35,ivory)
 box(-18,12,0,53,2,37,red)
 drum(0,0,0,9,7,32,ivory,8)
 drum(0,28,0,8,12,4,ink,8)
 drum(0,32,0,10,12,7,0x284d61,8)
 drum(0,39,0,13,13,1.5,red,8)
 for(let i=0;i<8;i++)box(10.5*sin(i*tau/8),32,10.5*cos(i*tau/8),.57,7,.57,ivory)
 drum(0,40,0,.62,.32,11,ink,5)
 L.box(-135,51,-3081,1.2,1.42,1.2,red)
 // Orange windsock, and a pair of striped navigation masts.
 for(let z of [-3500,-2778]){
  at(67,10,z)
  for(let i=0;i<8;i++)drum(0,2*i,0,.61,.61,2,i%2?ivory:red,6)
  for(let i=0;i<5;i++){
   let x=i*2,y=15-i*.46,w=1.65-i*.18
   for(let j=0;j<8;j++){
    let p=(a,b)=>[x+2*b,y+cos(a)*(w-.18*b)-.46*b,sin(a)*(w-.18*b)]
    let a=j*tau/8,b=(j+1)*tau/8
    face(i%2?ivory:0xff5723,p(a,0),p(b,0),p(b,1),p(a,1))
   }
  }
 }
}

export function settlements(scene,uniforms){
 const B=batch(),L=batch(),r=random(739)
 let shadow=print(uniforms),occupied=[[157,1370,18]]
 const train=rail(scene,B)
 lighthouse(B,L,shadow)
 towns(B,r,shadow,occupied)
 airport(B,L,shadow)
 woods(scene,B,r,shadow,occupied)
 B.finish(scene);L.finish(scene,bright)
 signals(scene,uniforms)
 train(0)
 return train
}

// One point pass for the revolving lighthouse optic, runway lamps and glide bar.
function signals(scene,u){
 let p=[],c=[]
 function bulb(x,y,z,color){
  p.push(x,y,z);c.push(...new T.Color(color).toArray())
 }
 bulb(157,heightAt(157,1370)+45.7,1370,0xffe5a0)
 bulb(-135,61.8,-3081,red)
 for(let i=0;i<=34;i++)for(let s of [-28,28])bulb(s,10.9,-2700-i*25,i>27?gold:ivory)
 for(let i=0;i<13;i++)bulb(0,10.95,-2685+i*19,ivory)
 for(let i=0;i<4;i++)bulb(-37-i*4,11.9,-2818,red)
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 u.glide={value:.088}
 let m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:u,vertexColors:true,vertexShader:`
  uniform float t,glide;
  varying vec4 lamp;
  void main(){
   vec4 q=viewMatrix*vec4(position,1.);
   float d=length(q.xyz);
   bool beacon=position.y>65.;
   float k=beacon?pow(.5+.5*cos(t*1.82+atan(cameraPosition.x-157.,cameraPosition.z-1370.)),19.):1.;
   lamp=vec4(color,(1.-smoothstep(850.,2300.,d))*(beacon?k:.95));
   if(position.z==-2818.){
    lamp.rgb=glide>.088+.002*(43.+position.x)?vec3(1.):vec3(1.,.012,.003);
   }
   if(beacon)q.xyz*=1.-min(.45,6./d);
   gl_PointSize=beacon?clamp(13400./d,5.,63.):clamp(3700./d,3.,18.);
   gl_Position=projectionMatrix*q;
  }`,fragmentShader:`
  varying vec4 lamp;
  void main(){
   float r=length(gl_PointCoord-.5);
   gl_FragColor=vec4(lamp.rgb,lamp.a*(1.-smoothstep(.01,.19,r)+.48*(1.-smoothstep(.0,.49,r))));
   #include <colorspace_fragment>
  }`})
 scene.add(new T.Points(g,m))
}
