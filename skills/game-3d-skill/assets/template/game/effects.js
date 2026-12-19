import * as THREE from './vendor/three.module.min.js'
import {clamp, parcel} from './flight.js'
import {flare} from './markers.js'

const V=THREE.Vector3, rnd=()=>Math.random()-.5
// Two translucent ruled surfaces built from the actual paths of the tips.
function trail(scene,side) {
  const n=48, pos=new THREE.BufferAttribute(new Float32Array(n*6),3)
  const color=new THREE.BufferAttribute(new Float32Array(n*8),4), indices=[]
  for(let i=0;i<2*n-2;i+=2) indices.push(i,i+1,i+2,i+1,i+2,i+3)
  const geo=new THREE.BufferGeometry().setAttribute('position',pos).setAttribute('color',color)
  geo.setIndex(indices)
  const ribbon=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({transparent:true,
    vertexColors:true,side:THREE.DoubleSide,depthWrite:false}))
  ribbon.frustumCulled=false
  scene.add(ribbon)
  const width=new V(), tangent=new V(), tip=new V(), history=[]
  return {clear(){ history.length=0; ribbon.visible=false }, update(dt,plane,cam,f){
    if(!dt) return
    const q=plane.quaternion
    tip.set(5.92*side,.28,.36).applyQuaternion(q).add(plane.position)
    if(f.mode==='menu') {
      for(const h of history) {
        h.p.x-=f.vx*dt
        h.p.z-=f.vz*dt
      }
    }
    for(const h of history) h.age+=dt
    if(plane.visible && !f.landed && f.mode!=='complete') history.unshift({p:tip.clone(),age:0})
    while(history.length && (history.length>n || history.at(-1).age>.65)) history.pop()
    ribbon.visible=history.length>1
    for(let i=0;i<history.length;i++){
      const {p,age}=history[i]
      tangent.subVectors(history[Math.max(0,i-1)].p,history[Math.min(i+1,history.length-1)].p)
      width.subVectors(cam.position,p).cross(tangent).normalize().multiplyScalar(.029+age*.24)
      const alpha=(.27+.25*Math.abs(f.roll))*Math.pow(1-age/.65,2)*clamp((f.speed-28)/20,0,1)
      for(let j=0;j<2;j++){
        const sign=j?1:-1
        pos.setXYZ(2*i+j,p.x+sign*width.x,p.y+sign*width.y,p.z+sign*width.z)
        color.setXYZW(2*i+j,.8,.95,1,alpha)
      }
    }
    geo.setDrawRange(0,Math.max(0,history.length-1)*6)
    pos.needsUpdate=color.needsUpdate=true
  }}
}

function shade(scene) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.translate(128,128)
  ctx.fillStyle='#122039'
  ctx.filter='blur(4px)'
  for(const d of [-1,1]){
    ctx.beginPath()
    for(const [x,z] of [[0,-74],[13,-54],[14,-31],[112,-16],[112,1],
      [11,10],[5,63],[36,74],[36,85],[0,87]])ctx.lineTo(d*x,z)
    ctx.fill()
  }
  const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  const s=new THREE.Mesh(new THREE.PlaneGeometry(14,14),mat)
  scene.add(s)
  return (f,light)=>{
    const h=f.agl
    s.visible=h<75 && f.mode!=='crashed'
    if(!s.visible) return
    const dx=-light.x/light.y, dz=-light.z/light.y
    let depth=h,x,z
    for(let i=0;i<3;i++){
      x=f.x+depth*dx; z=f.z+depth*dz
      depth=f.y-f.ground(x,z)
    }
    s.position.set(x,f.y-depth+.12,z)
    s.rotation.set(-Math.PI/2,-f.yaw,0,'YXZ')
    s.scale.x=1-.52*Math.abs(f.roll)
    mat.opacity=.48*(1-h/75)
  }
}

function parachute() {
  const root=new THREE.Group(), silk=new THREE.Group()
  const box=new THREE.BoxGeometry(), rope=[]
  function mesh(geometry,c,parent=root) {
    const m=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}))
    parent.add(m)
    return m
  }
  mesh(box,0xda4614).scale.set(1.85,1.75,1.85)
  for(const s of [-1,1]){
    const belt=mesh(box,0xfff5cb)
    belt.scale.set(.22,1.8,1.9)
    belt.position.x=.54*s
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    const lobe=mesh(new THREE.SphereGeometry(4,4,7,a,Math.PI/6,0,1.51),i%2?0xff5728:0xfff6dc,silk)
    lobe.scale.y=.58
    lobe.position.y=5
    rope.push(0,.75,0,-4*Math.cos(a),5.2,4*Math.sin(a))
  }
  const lines=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(rope,3))
  silk.add(new THREE.LineSegments(lines,new THREE.LineBasicMaterial({color:0xffecd5})))
  root.add(silk)
  return {root,silk}
}

export function createEffects(scene) {
  const trails=[trail(scene,-1),trail(scene,1)], shadow=shade(scene)
  const supply=parachute(), drops=[], specks=[]
  const foam=new THREE.Mesh(new THREE.RingGeometry(.91,1,56),
    new THREE.MeshBasicMaterial({color:0xe1ffff,transparent:true,depthWrite:false}))
  foam.rotation.x=-Math.PI/2
  foam.visible=false
  scene.add(foam)
  let slot=0, wave=0
  function particle(x,y,z,vx,vy,vz,color,size,life,smoke=false) {
    if(!specks[slot]){
      const sprite=new THREE.Sprite(flare(color))
      scene.add(sprite)
      specks.push({sprite})
    }
    const p=specks[slot]
    slot=(slot+1)%96
    Object.assign(p,{vx,vy,vz,life,size,smoke,t:0})
    const s=p.sprite
    s.visible=true
    s.position.set(x,y,z)
    s.material.color.setHex(color)
    s.material.blending=smoke?THREE.NormalBlending:THREE.AdditiveBlending
  }
  function event(name,f,c) {
    const {x,y,z,yaw}=f
    if(name==='gate'){
      for(let i=0;i<50;i++){
        const side=(i%2?1:-1), l=side*(5+10*Math.random()), d=Math.random()*24+3
        particle(x+l*Math.cos(yaw)+d*Math.sin(yaw), y+rnd()*17,
          z+l*Math.sin(yaw)-d*Math.cos(yaw),l,rnd()*24,rnd()*14,
          i%3?0xffb728:0xfffddd,.7+Math.random()*1.35,.35+Math.random()*.44)
      }
    } else if(name==='scrape'){
      for(let i=0;i<20;i++)
        particle(x+rnd()*9,y+rnd()*1.5,z,rnd()*13,rnd()*12,rnd()*10,0xff892b,1,.35)
    } else if(name==='drop'){
      const item=drops.find(d=>!d.root.visible) || (drops.length>=5 && drops.reduce((a,b)=>a.age>b.age?a:b))
      const d=item || {root:supply.root.clone()}
      if(!item) { drops.push(d); scene.add(d.root) }
      d.root.visible=true
      d.c=c
      d.age=0
      d.root.position.set(c.x,c.y,c.z)
    } else if(name==='touch'||name==='crash'){
      const wet=y<3 && f.ground(x,z)<.1, touch=name==='touch'
      if(wet){
        wave=0
        foam.visible=true
        foam.position.set(x,.23,z)
      }
      for(let i=0;i<(touch?12:76);i++){
        const fog=i%3===0 || touch
        const scale=touch?3:14
        particle(x+rnd()*4,y-.85,z+rnd()*2,rnd()*scale*2,Math.random()*scale*1.7,rnd()*scale,
          wet?0xd7faff:touch?0xffedd4:fog?0x463d40:i%2?0xff5b00:0xffb833,
          fog?scale*.76:1+Math.random()*6,.44+Math.random()*(fog?1.7:.72),fog)
      }
    }
  }
  return {event,clear(){
    foam.visible=false
    trails.forEach(t=>t.clear())
    for(const p of specks) p.sprite.visible=false
    for(const d of drops) d.root.visible=false
  },update(dt,plane,cam,f,light){
    shadow(f,light)
    if(foam.visible) {
      wave+=dt
      foam.scale.setScalar(1+Math.sqrt(wave)*14)
      foam.material.opacity=Math.max(0,.7-wave*.32)
      if(wave>2.2)foam.visible=false
    }
    for(const tr of trails)tr.update(dt,plane,cam,f)
    for(const d of drops) {
      if(!d.root.visible)continue
      const {root,c}=d, t=d.age+=dt
      root.position.set(...parcel(c,Math.min(t,c.duration)))
      root.children.at(-1).scale.setScalar(clamp((t-.34)*3,0,1)*clamp(1+c.duration-t,0,1))
      root.rotation.z=.13*Math.sin(2.8*t)*clamp(c.duration-t,0,1)
      if(t>c.duration+12 && f.mode!=='complete') root.visible=false
    }
    for(const p of specks) {
      const s=p.sprite
      if(!s.visible)continue
      p.t+=dt
      const a=p.t/p.life
      if(a>=1) {s.visible=false;continue}
      s.position.x+=p.vx*dt
      s.position.y+=p.vy*dt
      s.position.z+=p.vz*dt
      p.vy-=(p.smoke?2:18)*dt
      s.material.opacity=p.smoke ? .69*(1-a) : 1-a*a
      s.scale.setScalar(p.size*(p.smoke ? .5+1.6*a : 1-.55*a))
    }
  }}
}
