import * as THREE from './vendor/three.module.min.js'
import {heightAt,createLandscape} from './landscape.js'
import {createAircraft} from './aircraft.js'
import {createHUD} from './hud.js'
import {Flight,clamp} from './flight.js'
import {chase} from './chase.js'
import {createMarkers} from './markers.js'
import {createEffects} from './effects.js'
import {createSound} from './sound.js'

import {title,series,saveId} from './config.js'
document.title=title+' — '+series
const scene=new THREE.Scene()
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
renderer.outputColorSpace=THREE.SRGBColorSpace
renderer.toneMapping=THREE.NoToneMapping
const canvas=renderer.domElement
canvas.id='world'
document.body.prepend(canvas)
const camera=new THREE.PerspectiveCamera(55,1,.38,30000)
function resize() {
  const w=Math.max(1,innerWidth), h=Math.max(1,innerHeight)
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(3400000/(w*h))))
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize',resize)

const sky=new THREE.HemisphereLight(), sun=new THREE.DirectionalLight()
scene.add(sky,sun)
const landscape=createLandscape(scene), aircraft=createAircraft(), plane=aircraft.root
scene.add(plane)
const markers=createMarkers(scene), fx=createEffects(scene), view=chase(camera), sound=createSound()
function light(i) {
  const [mode,high,low,ambient,tint,key,x,y,z]=[
    ['day',0xfff6e9,0xb3caec,1.76,0xfff1cc,2.05,-.48,.51,-.72],
    ['dawn',0xffdeeb,0xa3addc,1.59,0xffc4a1,2.19,.37,.27,-.92],
    ['dusk',0xffdab6,0xa197cd,1.46,0xffb164,2.49,-.31,.31,-.92]
  ][i]
  sky.color.setHex(high)
  sky.groundColor.setHex(low)
  sky.intensity=ambient
  sun.color.setHex(tint)
  sun.intensity=key
  sun.position.set(x,y,z).normalize()
  landscape.setLight(mode)
}
light(0)

const storageKey=saveId, best=[0,0,0]
try {
  const saved=JSON.parse(localStorage.getItem(storageKey))
  best.forEach((_,i)=>{if(Number.isSafeInteger(saved?.[i]) && saved[i]>0) best[i]=saved[i]})
} catch {} // Storage is optional, including in restricted embedded players.

let muted=false, help=false, wide=false, clock=0, remainder=0, after=0
const f=new Flight(heightAt,(event,data)=>{
  if(event==='complete' && f.score>best[f.mission]){
    best[f.mission]=f.score
    f.record=true
    try { localStorage.setItem(storageKey,JSON.stringify(best)) } catch {}
  }
  if(event==='drop') view.delivery(data,f.time)
  sound.cue(event,f)
  fx.event(event,f,data)
})

const held=new Set()
let drag=null
function clearInput() {
  held.clear()
  drag=null
  remainder=0
}
function active() {return f.mode==='playing' && !help}
function reset(i,launch) {
  sound.unlock(muted)
  const change=i!==f.mission
  view.reset(change || f.mode!=='menu')
  if(change)light(i)
  if(change || !launch)wide=false
  clearInput()
  help=false
  after=0
  fx.clear()
  f.reset(i)
  if(launch) f.mode='playing'
  sound.cue(launch?'start':'select',f)
}
const actions={
  start:(i=f.mission)=>reset(i,true),
  select(i){ if(f.mode==='menu')reset(i,false) },
  menu:()=>reset(f.mission,false),
  pause(){
    clearInput()
    if(f.mode==='playing')f.mode='paused'
  },
  resume(){
    clearInput()
    sound.unlock(muted)
    help=false
    if(f.mode==='paused')f.mode='playing'
  },
  retry:()=>reset(f.mission,true),
  sound(){
    muted=!muted
    sound.unlock(muted)
    if(!muted)sound.cue('select',f)
    sound.update(f,muted,help)
  },
  help(){clearInput();help=!help}
}
const hud=createHUD(actions)
const keys='ArrowUp ArrowDown ArrowLeft ArrowRight KeyA KeyD KeyS KeyW KeyQ KeyE ShiftLeft ShiftRight ControlLeft ControlRight Space KeyG KeyF KeyC KeyR Escape KeyP KeyM Enter NumpadEnter Digit1 Digit2 Digit3 KeyH'.split(' ')
window.addEventListener('keydown',e=>{
  const k=e.code
  if(e.metaKey || e.altKey || !keys.includes(k)) return
  e.preventDefault()
  if(e.repeat)return
  if(k==='KeyM')return actions.sound()
  if(k==='KeyH' || (help && k==='Escape'))return actions.help()
  if(help)return
  if(k==='Escape'||k==='KeyP') {
    if(active())actions.pause()
    else if(f.mode==='paused')actions.resume()
    return
  }
  if(k==='Enter'||k==='NumpadEnter'){
    if(f.mode==='paused')actions.resume()
    else if(!active())actions.start(f.mode==='complete'?(f.mission+1)%3:f.mission)
    return
  }
  if(k.startsWith('Digit'))actions.select(+k.at(-1)-1)
  if(k==='KeyR')actions.retry()
  if(!active())return
  held.add(k)
  if(k==='KeyG')f.toggleGear()
  if(k==='KeyF')f.drop()
  if(k==='KeyC')wide=!wide
})
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',actions.pause)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)actions.pause()
  sound.update(f,muted,help)
})
canvas.addEventListener('pointerdown',e=>{
  if(!active()||e.button!==0)return
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
})
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const r=clamp(innerHeight*.145,70,154)
  drag.dx=(e.clientX-drag.x)/r
  drag.dy=(drag.y-e.clientY)/r
})
for(const name of ['pointerup','pointercancel','lostpointercapture'])
  canvas.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null})
canvas.addEventListener('wheel',e=>{
  if(!active())return
  e.preventDefault()
  if(!f.landed && f.fuel>0)
    f.throttle=clamp(f.throttle-clamp(e.deltaY*(e.deltaMode?15:1)*.00066,-.1,.1),0,1)
},{passive:false})

const key=(a,b)=>Number(held.has(a)||held.has(b))
function controls(){
  return {
    x:clamp(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+(drag?.dx||0),-1,1),
    y:clamp(key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+(drag?.dy||0),-1,1),
    yaw:key('KeyE')-key('KeyQ'),
    power:key('ShiftLeft','ShiftRight')-key('ControlLeft','ControlRight'),
    brake:held.has('Space')
  }
}

function instruments() {
  const {mode,mission,time,speed,altitude,agl,vs,roll,pitch,throttle,gear,fuel,health,
    brake,progress,total,route,score,combo,medal,warning,flash,objective,result,details,
    record,stickX,stickY}=f
  hud.draw({mode,mission,help,muted,time,best,speed,altitude,agl,vs,heading:view.heading(f),
    roll,pitch,throttle,gear,fuel,health,brake,progress,total,target:view.project(f),
    route,pos:[f.x,f.z],score,combo,medal,warning,flash,objective,result,details,record,stickX,stickY})
}

let last=performance.now()
function render(now) {
  const dt=clamp((now-last)*.001,0,.1)
  last=now
  const step=help||f.mode==='paused'?0:dt
  clock+=step
  if(active()){
    const input=controls()
    remainder+=step
    while(remainder>=1/120) {
      f.step(1/120,input)
      remainder-=1/120
    }
  }
  const delivered=f.mode==='complete'&&f.mission===1
  if(delivered)after+=step
  plane.visible=f.mode!=='crashed' && after<3
  const idle=f.mode==='menu'?1:Math.exp(-8*f.time)
  plane.position.set(f.x+after*f.vx,f.y+.24*idle*Math.sin(clock*1.4)+after*f.vs,f.z+after*f.vz)
  plane.rotation.set(f.pitch+.013*idle*Math.sin(clock),-f.yaw,
    -f.roll+idle*(.103+.051*Math.sin(clock*.81)),'YXZ')
  aircraft.update(step,{speed:f.speed,throttle:f.throttle,roll:f.roll,pitch:f.pitch,
    stickX:f.stickX,stickY:f.stickY,gear:f.gear,time:clock,health:f.health,fuel:f.fuel})
  view.update(f,plane,wide,help,clock,dt)
  landscape.update(clock,camera,plane.position)
  markers(f,clock)
  fx.update(step,plane,camera,f,sun.position)
  sound.update(f,muted,help)
  renderer.render(scene,camera)
  instruments()
  requestAnimationFrame(render)
}
requestAnimationFrame(render)
