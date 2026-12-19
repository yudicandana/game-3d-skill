import * as THREE from './vendor/three.module.min.js'
import { radius, clamp } from './flight.js'

const tau = 2*Math.PI
function hazeMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d'), g = ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [r,a] of [[0,1],[.12,.83],[.34,.42],[.6,.14],[1,0]])
    g.addColorStop(r,'rgba(255,255,255,'+a+')')
  ctx.fillStyle = g
  ctx.fillRect(0,0,128,128)
  return new THREE.CanvasTexture(canvas)
}
const glowMap = hazeMap()
export function flare(color, add=true) {
  return new THREE.SpriteMaterial({color,map:glowMap,depthWrite:false,
    blending:add?THREE.AdditiveBlending:THREE.NormalBlending, fog:!add})
}
function lamp(parent,m,x,y,z,w) {
  const s = new THREE.Sprite(m)
  s.position.set(x,y,z)
  s.scale.set(w,w,1)
  parent.add(s)
  return s
}

// Batch all the faceted metal, enamel inlays and luminous strips per rotor.
function paint(parent, draw, opacity=1) {
  const pos=[], rgb=[], col=new THREE.Color()
  function tri(color,a,b,c) {
    pos.push(...a,...b,...c)
    col.set(color)
    for(let i=0;i<3;i++) rgb.push(col.r,col.g,col.b)
  }
  function quad(color,a,b,c,d) {
    tri(color,a,b,c)
    tri(color,c,d,a)
  }
  function polar(a,r,z) { return [r*Math.cos(a),r*Math.sin(a),z] }
  function arc(color,r1,r2,z1,z2,from=0,to=tau) {
    const n = Math.ceil(28*(to-from))
    let a=from
    for(let i=1;i<=n;i++) {
      const b = from+(to-from)*i/n
      quad(color,polar(a,r1,z1),polar(a,r2,z2),polar(b,r2,z2),polar(b,r1,z1))
      a=b
    }
  }
  draw(arc,quad,polar)
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb,3))
  const mesh = new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,
    vertexColors:true,transparent:opacity<1,opacity,depthWrite:opacity===1}))
  parent.add(mesh)
  return mesh
}

function makeGate(active) {
  const root = new THREE.Group(), r=radius
  const shell=active?0xe65a09:0x199bac, strip=active?0xffb20a:0x73ebff
  const hot=active?0xffec78:0xd4ffff
  paint(root,arc=>{
    arc(shell,r-1,r-1,-1.3,1.3)
    arc(shell,r+4,r+4,-1.3,1.3)
    for (const d of [-1,1]) {
      arc(hot,r-1,r,d*1.3,d*2.1)
      arc(strip,r,r+3,d*2.1,d*2.1)
      arc(shell,r+3,r+4,d*2.1,d*1.3)
      arc(0xfffcee,r-.55,r+.22,1.85*d,2.18*d)
      for(let i=0;i<24;i++) {
        const a=tau*i/24
        arc(shell,r+.4,r+3,2.15*d,2.15*d,a-.009,a+.009)
        arc(0xffffff,r+.06,r+2.88,2.21*d,2.21*d,a+.022,a+.082)
        arc(hot,r+2.12,r+2.62,2.18*d,2.18*d,a+.09,a+.238)
      }
    }
  },active?1:.77)
  if(!active) return {root}

  const rotor=paint(root,(arc,quad,p)=>{
    for(let i=0;i<8;i++) {
      const a=tau*i/8
      arc(0xffab0b,r+5,r+5.84,0,0,a+.12,a+.6)
      arc(0xfff9cd,r+5,r+6.3,0,0,a+.12,a+.24)
      for(let j=0;j<3;j++)
        arc(0xffcd40,r+5,r+6.3,0,0,a+.63+j*.04,a+.65+j*.04)
    }
  })
  paint(root,(arc,quad,p)=>{
    for(let i=0;i<4;i++) {
      const a=tau*i/4
      for(const s of [-1,1]) {
        for (const [h,c] of [[0,0xdf5200],[-.75,0xffac00],[-3.1,0xfffce2]]) {
          const z=-h*.04
          quad(c,p(a,r-6+h,z),p(a+s*.093,r-2+h,z),
            p(a+s*.093,r-4+h,z),p(a,r-8+h,z))
        }
      }
    }
  })
  const bloom=flare(0xff970d), white=flare(0xfff6a2)
  for(let i=0;i<24;i++) {
    const a=tau*i/24, x=50*Math.cos(a), y=50*Math.sin(a)
    lamp(root,bloom,x,y,0,i%3?18:29)
    if(i%3===0) lamp(root,white,x,y,2.4,9)
  }
  return {root,rotor,bloom,white}
}

function makeSite() {
  const root = new THREE.Group()
  const rings = paint(root,arc=>{
    arc(0xff3c28,22,36,0,0)
    arc(0xfff5d2,16,22,0,0)
    arc(0xff5442,1,16,0,0)
    for(let i=0;i<8;i++) arc(0xffe1a0,40,44,0,0,i*.785,i*.785+.57)
  })
  rings.rotation.x=-Math.PI/2
  const smoke=[]
  for(let i=0;i<35;i++)
    smoke.push(lamp(root,flare(i%3?0xff231f:0xff634b,false),0,0,0,1))
  const flash=flare(0xff873e)
  lamp(root,flash,0,6,0,55)
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.65,2,150,10),
    new THREE.MeshBasicMaterial({color:0xff573c,transparent:true,opacity:.58,depthWrite:false}))
  root.add(beam)
  beam.position.y=75
  return {root,update(t,ready) {
    flash.opacity=ready?1:.55+.25*Math.sin(t*6)
    rings.rotation.z=t*.4
    rings.position.y=2+Math.sin(3*t)
    smoke.forEach((p,i)=>{
      const a=(t*.122+i/35)%1, k=t*2+22*i, r=3+a*8, size=15+54*a
      p.position.set(a*a*36+r*Math.sin(k),a*172,Math.cos(k)*r)
      p.material.opacity=.84*(1-a*a)
      p.scale.set(size,size*1.15,1)
    })
  }}
}

// Broken pairs of light bars leave the runway and its centerline unobstructed.
function makeApproach() {
  const root = new THREE.Group(), pairs=[]
  for(let i=0;i<6;i++) {
    const pair = new THREE.Group(), z=-2040-i*137
    pair.position.set(0,13+(-z<2700? (2810+z)*.088:6),z)
    const light=flare(0x5cffff)
    paint(pair,(arc,quad)=>{
      for(const side of [-1,1]) {
        const a=side*20,b=side*31
        quad(0x4ff6ed,[a,-.7,0],[b,2,0],[b,3,0],[a,.3,0])
        quad(0xffffff,[a,-.7,.1],[a+side*5,-.7,.1],[a+side*5,.3,.1],[a,.3,.1])
        lamp(pair,light,a,0,0,17)
      }
    })
    root.add(pair)
    pairs.push({pair,light})
  }
  const amber=flare(0xffac39)
  for(const x of [-27,27]) for(let i=0;i<9;i++)
    lamp(root,amber,x,11,-2700-i*80,11)
  return {root,update(f,t) {
    pairs.forEach(({pair,light},i)=>{
      pair.visible = f.z>pair.position.z-8 && !f.landed
      light.opacity = .72+.28*Math.cos(t*6-i*1.55)
    })
    amber.opacity=.85+.15*Math.sin(6*t)
  }}
}

export function createMarkers(scene) {
  const gates=[makeGate(true),makeGate(false),makeGate(false)]
  const site=makeSite(), approach=makeApproach()
  scene.add(...gates.map(g=>g.root),site.root,approach.root)
  return (f,t)=>{
    gates.forEach(({root,rotor,bloom,white},i)=>{
      const p=f.gates[f.progress+i]
      root.visible = f.mission===0 && !!p
      if(!root.visible) return
      root.position.set(p[0],p[1],p[2])
      root.rotation.y=-p[3]
      if(rotor) {
        rotor.rotation.z=t*.37
        bloom.opacity=.51+.09*Math.sin(t*4)
        white.opacity=.72+.25*Math.cos(t*5)
      } else {
        root.children[0].material.opacity=clamp(1.22-root.position.distanceToSquared(
          gates[0].root.position)*.000001,.36,.78)
      }
    })
    site.root.visible=f.mission===1 && f.progress<f.total
    if(site.root.visible) {
      site.root.position.set(...f.goal)
      site.update(t,f.ready)
    }
    approach.root.visible=f.mission===2
    if(approach.root.visible) approach.update(f,t)
  }
}
