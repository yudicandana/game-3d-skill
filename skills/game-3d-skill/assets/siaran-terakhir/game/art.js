import * as T from './vendor/three.module.min.js'
export {T}
let seed=317
export function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
export const group=(parent,x=0,y=0,z=0,rot=0)=>{
 let g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);return g
}
export function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function grain(g,w,h,power,damage){
 const img=g.getImageData(0,0,w,h),a=img.data
 for(let i=0;i<a.length;i+=4){
  let b=(rand()+rand()+rand()-1.5)*power
  if(rand()<damage)b-=rand()*150
  for(let j=0;j<3;j++)a[i+j]+=b
 }
 g.putImageData(img,0,0)
}
export function rust(g,w,h,n){
 for(let k=0;k<n;k++){
  const x=rand()*w,y=rand()*h
  g.fillStyle=rand()<.5?'#180e08':'#fae5c0'
  g.globalAlpha=.06+rand()*.16
  g.fillRect(x,y,rand()*1.6+.2,rand()**6*33+1)
 }
 g.globalAlpha=1
}
const materials=new Map()
export function mat(color,shine=14,spec=0x111111){
 if(color?.isMaterial)return color
 const key=color?.uuid||color
 if(!materials.has(key))materials.set(key,new T.MeshPhongMaterial({...(color?.isTexture?{map:color}:{color}),shininess:shine,specular:spec}))
 return materials.get(key)
}
export const lit=color=>new T.MeshBasicMaterial(color?.isTexture?{map:color}:{color})
const cube=new T.BoxGeometry(),flat=new T.PlaneGeometry()
const tube=new T.CylinderGeometry(1,1,1,24), orb=new T.SphereGeometry(1,14,10)
function mesh(p,geo,m,x,y,z,w,h,d){
 let obj=new T.Mesh(geo,mat(m));obj.scale.set(w,h,d);obj.position.set(x,y,z);p.add(obj);return obj
}
export const box=(p,m,x,y,z,w,h,d)=>mesh(p,cube,m,x,y,z,w,h,d)
export const card=(p,m,x,y,z,w,h)=>mesh(p,flat,m,x,y,z,w,h,1)
export const ball=(p,m,x,y,z,w,h,d)=>mesh(p,orb,m,x,y,z,w,h,d)
export function cyl(p,m,x,y,z,r,h,axis='y'){
 let obj=mesh(p,tube,m,x,y,z,r,h,r)
 if(axis==='x')obj.rotation.z=Math.PI/2
 if(axis==='z')obj.rotation.x=Math.PI/2
 return obj
}
export function wire(p,m,pts,r=.012,n=18){
 const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
 return mesh(p,new T.TubeGeometry(path,n,r,6,false),m,0,0,0,1,1,1)
}
// Consolidate stationary triangles by material, keeping movable objects separate.
export function pack(g){
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert(),parts=new Map()
 g.traverse(o=>{
  if(!o.isMesh)return
  const key=o.material
  if(!parts.has(key))parts.set(key,[])
  const geom=o.geometry.clone()
  geom.applyMatrix4(inv.clone().multiply(o.matrixWorld))
  parts.get(key).push(geom)
 })
 g.clear()
 for(const [m,items] of parts){
  let count=0
  for(let a of items)count+=a.index?.count||a.attributes.position.count
  let geom=new T.BufferGeometry()
  for(let k of ['position','normal','uv']){
   const size=k==='uv'?2:3
   let arr=new Float32Array(count*size),ptr=0
   for(let a of items){
    const f=a.attributes[k].array,ind=a.index?.array
    if(!ind){arr.set(f,ptr);ptr+=f.length;continue}
    for(let i=0;i<ind.length;i++){
     let j=ind[i]*size
     for(let l=0;l<size;l++) arr[ptr++]=f[j+l]
    }
   }
   geom.setAttribute(k,new T.BufferAttribute(arr,size))
  }
  g.add(new T.Mesh(geom,m))
 }
}
export function text(g,s,x,y,size,color='#ede4bd',align='center',font='Sign',max){
 g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.font=size+'px '+font
 g.fillText(s,x,y,max||9999)
}
export function plaque(s,bg='#252d2a',fg='#ffeab8',size=82){
 return canvas(512,128,(g,w,h)=>{
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,w-14,h-14)
  text(g,s,256,59,size,fg,'center','Sign',460)
  g.fillStyle='#322f27';for(let x of [19,493])for(let y of [19,109])g.fillRect(x,y,5,5)
  rust(g,w,h,310);grain(g,w,h,19,.017)
 })
}
export const glowMap=canvas(128,128,g=>{
 const a=g.createRadialGradient(64,64,0,64,64,64)
 for(let [p,v] of [[0,1],[.12,.65],[.34,.24],[.68,.06],[1,0]])a.addColorStop(p,'rgba(255,255,255,'+v+')')
 g.fillStyle=a;g.fillRect(0,0,128,128)
})
export function glow(p,color,x,y,z,w,h,a){
 const o=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,opacity:a,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 o.position.set(x,y,z);o.scale.set(w,h,1);p.add(o);return o
}
export function surface(type,variant=0){
 const map=canvas(512,512,(g,w,h)=>{
 const fill=(c,...coords)=>{g.fillStyle=c;g.fillRect(...coords)}
 if(type==='wall'){
  fill(['#999681','#878774','#a39a88'][variant],0,0,w,h)
  fill(['#275050','#3c514f','#524638'][variant],0,310,w,212)
  fill('#18292a',0,301,w,8);fill('#99805e',0,298,w,3)
  fill('#282822',0,485,w,27);fill('#625d4a',0,485,w,3)
  for(let i=0;i<620;i++){
   let x=rand()*w,y=rand()*h,r=rand()**6*62+3
   const b=g.createRadialGradient(x,y,0,x,y,r)
   b.addColorStop(0,rand()>.25?'#1b181422':'#fbdabd16');b.addColorStop(1,'#2b1a1400')
   fill(b,x-r,y-r,r*2,r*2)
  }
  for(let i=0;i<440;i++)fill('#2c1b1114',rand()*w,rand()>.5?0:307,1+rand()**4*8,rand()**4*185)
  for(let i=0;i<4;i++){
   let x=rand()*w,y=rand()*350
   for(let j=0;j<36;j++){x+=rand()*5-2.5;y+=rand()*3;fill('#35261f68',x,y,1.5+rand(),2)}
  }
  rust(g,w,h,2300)
 }else if(type==='floor'||type==='roof'){
  let n=type==='floor'?6:3,b=w/n
  fill('#242824',0,0,w,h)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let v=Math.floor(rand()*24)+((x+y)%2?62:77)
   if(type==='roof')v=84+Math.floor(rand()*15)
   fill('rgb('+v+','+(v+4)+','+v+')',x*b+1,y*b+1,b-2,b-2)
   fill('#cac1ae4d',x*b+1,y*b+1,b-2,1.5)
   fill('#17161647',x*b+1,y*b+1,1.6,b-1)
   for(let i=0;i<25;i++) fill('#070b081b',x*b+rand()*b,y*b+rand()*b,rand()*10,rand()*3)
  }
  for(let i=0;i<120;i++){
   let x=rand()*w,y=rand()*h,r=rand()*63
   let a=g.createRadialGradient(x,y,0,x,y,r)
   a.addColorStop(0,'#12090340');a.addColorStop(1,'#16060400');fill(a,x-r,y-r,r*2,r*2)
  }
  rust(g,w,h,800)
 }else if(type==='wood'){
  fill('#633f29',0,0,w,h)
  for(let i=0;i<3300;i++)fill(rand()<.6?'#210e0618':'#eeba7c12',rand()*w-140,rand()*h,10+rand()*320,rand()*3)
  for(let i=0;i<6;i++)fill('#35170d99',0,85*i,w,2)
  rust(g,w,h,1500)
 }else if(type==='foam'){
  fill('#262e2a',0,0,w,h)
  for(let i=0;i<32;i++){fill('#3a413f',i*16,0,4,512);fill('#0c1110',i*16+9,0,6,512)}
 }else{
  fill(type==='iron'?'#454842':'#817967',0,0,w,h);rust(g,w,h,3800)
  for(let i=0;i<440;i++)fill('#e4dcc415',rand()*w,rand()*h,rand()*80,rand()*2)
 }
 if(type==='wall'||type==='floor'){
  const ao=g.createLinearGradient(0,0,0,h)
  for(let [k,v] of [[0,.62],[.08,.17],[.24,0],[.77,.02],[.96,.27],[1,.71]])ao.addColorStop(k,'rgba(10,8,5,'+v+')')
  fill(ao,0,0,w,h)
 }
 grain(g,w,h,type==='wall'?28:19,.018)
 })
 return type==='floor'?mat(map,29,0x47524e):mat(map)
}
export function stain(p,x,z,w,d,opacity=.86){
 const m=new T.MeshBasicMaterial({color:0x000000,transparent:true,depthWrite:false,map:glowMap,opacity})
 const o=card(p,m,x,.008,z,w,d);o.rotation.x=-Math.PI/2
}
