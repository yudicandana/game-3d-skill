import * as THREE from './vendor/three.module.min.js'
import {clamp, bearing, angle, parcel} from './flight.js'

const half = Math.tan(55*Math.PI/360)
const degrees = a => (a*180/Math.PI%360+360)%360

// Analytic critically damped spring. No overshoot when frame time spikes.
function spring(k) {
  let x=0, v=0
  return (target,dt,snap)=>{
    if(snap) {x=target;v=0;return x}
    const d=x-target, a=Math.exp(-k*dt), m=(v+k*d)*dt
    x=target+(d+m)*a
    v=(v-k*m)*a
    return x
  }
}

export function chase(camera) {
  const turn=spring(15), tilt=spring(12), bank=spring(9), size=spring(7), panel=spring(8)
  const arm=new THREE.Vector3(), focus=new THREE.Vector3(), point=new THREE.Vector3()
  let snap=true, yaw=0, finish=0, lastDrop=null, release=-10
  function update(f,plane,wide,help,t,dt) {
    const crash=f.mode==='crashed', win=f.mode==='complete', menu=f.mode==='menu'
    if((win || crash) && !help)finish+=dt
    const show=panel(f.mode!=='playing'||help?1:0,dt,snap)
    const reveal=THREE.MathUtils.smoothstep(finish,0,2.4)
    const delivery=win && lastDrop, impact=crash?reveal:0
    // Ease back just long enough to glimpse silk unfurl under the tail.
    const age=f.time-release
    const silk=delivery?0:1-THREE.MathUtils.smoothstep(age,.66,2.3)
    const idle=menu?1:0, drift=.048*Math.sin(.44*t)+.052
    yaw=turn(snap?f.yaw:yaw+angle(f.yaw-yaw)+idle*drift,dt,snap)
    const pitch=tilt(.81*f.path-.145+.039*f.gear-.18*impact-.054*silk-(delivery ? .23*reveal : 0),dt,snap)
    const roll=bank(-.115*f.roll*(1-impact),dt,snap)
    const zoom=size(1+.29*silk+.14*f.roll*f.roll+(wide ? .56 : 0)+.34*impact+
      .024*clamp((f.speed-60)/20,0,1),dt,snap)
    const depth=zoom*clamp(12/(2*half*.416*camera.aspect),14.2,32)
    camera.rotation.set(pitch,-yaw,roll,'YXZ')
    arm.set(0,depth*2*half*(.16-.039*silk-.032*f.roll*f.roll-.12*impact),depth).applyQuaternion(camera.quaternion)
    focus.copy(plane.position)
    if(delivery) {
      // Follow the last parachute down after the sortie, not a static end card.
      focus.set(...parcel(lastDrop,Math.min(lastDrop.duration,finish)))
      focus.y+=2.8*reveal
    }
    camera.position.copy(focus).add(arm)
    camera.position.y=Math.max(camera.position.y,f.ground(camera.position.x,camera.position.z)+1.3)
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
    camera.setViewOffset(w,h,w>h?-w*.155*show:0,0,w,h)
    camera.updateMatrixWorld()
    snap=false
  }
  function project(f) {
    const [x,y,z]=f.goal
    const a=bearing(x-f.x,z-f.z)
    point.set(x,y+(f.mission===1?81:0),z).applyMatrix4(camera.matrixWorldInverse)
    const behind=point.z>=-.01
    if(!behind) point.applyMatrix4(camera.projectionMatrix)
    return {x:behind?(angle(a-f.yaw)>0?1:0):clamp(.5+.5*point.x,0,1),
      y:behind ? .5 : clamp(.5-.5*point.y,0,1),behind,bearing:degrees(a),
      distance:Math.hypot(x-f.x,y-f.y,z-f.z),label:f.label}
  }
  return {update,project,heading:f=>degrees(f.yaw),
    reset(hard){snap=hard;finish=0;lastDrop=null;release=-10},
    delivery(c,time){lastDrop=c;release=time}}
}
