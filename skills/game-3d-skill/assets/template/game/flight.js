// Distances in metres, angles in radians. Yaw zero points along -Z.
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
export const angle = a => Math.atan2(Math.sin(a), Math.cos(a))
export const bearing = (x, z) => Math.atan2(x, -z)
const ease = (x, goal, k, dt) => x + (goal - x) * (1 - Math.exp(-k * dt))
import {course,dropSites,gateRadius} from './config.js'
export const radius = gateRadius
const kmh = v => Math.round(v*3.6)
const approach = kmh(35)+'–'+kmh(43)+' km/h'
const redline = 87
// Lifeline carries a smaller fuel load. Cruise at 66% lasts about two minutes.
const burn = (mission,p) => mission===1 ? .27+.20*p+p*p : .1+.3*p
const strip = (x,z) => Math.abs(x) <= 27 && z <= -2700 && z >= -3550

// Exact integral of horizontal velocity following canopy deployment.
export const drift = t => Math.min(.6,t) + 1.05 * (1 - Math.exp(-Math.max(0,t-.6)/1.05))
export function parcel(c, t) {
  const a = drift(t), u = Math.min(t, c.duration) / c.duration
  return [c.x + a*c.vx, c.y + (c.floor-c.y)*u + (.48*c.vs+4)*Math.sin(Math.PI*u),
    c.z + a*c.vz]
}

export class Flight {
  constructor(height, emit) {
    this.ground = (x,z) => strip(x,z) ? 10 : Math.max(0,height(x,z))
    this.emit = emit
    this.sites = dropSites.map(([x,z]) => [x,this.ground(x,z)+1,z])
    this.gates = course.map(([x,y,z],i) => {
      const a = course[i-1] || [0,122,1700], b = course[i+1] || course[i]
      return [x,y,z,bearing(b[0]-a[0],b[2]-a[2])]
    })
    this.beaconTop = this.ground(157,1370)+56
    this.reset(0)
  }

  reset(i) {
    const [x,y,z,yaw,speed,throttle] = [
      [0,122,1700,0,60,.66],
      [-125,158,1510,bearing(-265,-910),60,.66],
      [0,100,-1800,0,48,.48]
    ][i]
    const points = [this.gates, this.sites, [[0,12,-2810],[0,12,-3410]]][i]
    Object.assign(this,{x,y,z,yaw,speed,throttle,points,mission:i, mode:'menu',
      total:points.length, progress:0, route:points.map(p=>[p[0],p[2]]),
      vx:Math.sin(yaw)*speed, vz:-Math.cos(yaw)*speed, vs:0, pitch:0, roll:0,
      stickX:0,stickY:0,rudder:0, path:0,gear:0,gearDown:false,brake:false,
      altitude:y,agl:y-this.ground(x,z),health:100,fuel:100, score:0, combo:0,
      time:0,flash:'',flashTime:0,medal:'',warning:'',result:'',details:'',
      record:false,landed:false,cushion:0,ready:false,dropLock:0,missed:false,quality:0,penalty:0,terrainAlert:false,scan:0,
      objective:['Fly through the gold gates','Aim at red smoke  •  F when cued','G  •  Lower landing gear'][i]})
  }

  get goal() { return this.points[Math.min(this.total-1,this.progress)] }

  get label() {
    return [this.missed?'RETURN':'GATE '+String(Math.min(this.total,this.progress+1)).padStart(2,'0'),
      this.ready?'DROP NOW':'SITE '+Math.min(this.total,this.progress+1),this.landed?'STOP':'RWY 36'][this.mission]
  }

  say(text, event='ping', data) {
    this.flash = text
    this.flashTime = 1.65
    this.emit(event,data)
  }

  fail(reason, advice) {
    this.mode = 'crashed'
    this.health = 0
    this.result = reason
    this.details = advice
    this.flash = this.warning = ''
    this.emit('crash')
  }

  finish() {
    const i = this.mission
    const bonus = Math.round(Math.max(0, [115,155,60][i]-this.time)*[6,5,3][i])
    this.score += bonus
    this.progress = this.total
    this.medal = this.score >= [1750,1700,1334][i] ? 'GOLD' :
      this.score >= [1330,1190,910][i] ? 'SILVER' : 'BRONZE'
    this.result = ['Course cleared','Supplies delivered','Safe landing'][i]
    this.details = [this.quality+' dead centers', this.quality+' precision drops  •  '+Math.round(this.fuel)+'% fuel left',
      'Touchdown at '+this.touchSpeed+' km/h  •  '+this.sink+' m/s sink'][i]+'  •  +'+bonus+' time bonus'
    this.mode = 'complete'
    this.flash = this.warning = ''
    this.emit('complete')
  }

  toggleGear() {
    if (this.landed) return
    this.gearDown = !this.gearDown
    this.say(this.gearDown?'GEAR DOWN':'GEAR UP','gear')
  }

  // Test the swept segment against the local gate plane, in either direction.
  gate(px,py,pz) {
    const [x,y,z,a] = this.goal, dx = Math.sin(a), dz = -Math.cos(a)
    const d0 = (px-x)*dx + (pz-z)*dz, d1 = (this.x-x)*dx + (this.z-z)*dz
    if (d0*d1 > 0 || d0 === d1) return
    const t = d0/(d0-d1)
    const error = Math.hypot(px+(this.x-px)*t-x, py+(this.y-py)*t-y, pz+(this.z-pz)*t-z)
    const scraped = Math.abs(error-radius)<4
    if (scraped) {
      this.health -= 12
      if (this.health<=0) return this.fail('Wing damage','Aim for the middle of the ring to avoid clipping the rim.')
      this.emit('scrape')
    }
    if (error > radius+1) {
      this.combo = 0
      this.missed = true
      this.say('MISSED  •  TURN BACK','miss')
      return
    }
    const perfect = error < 12
    if (perfect) this.quality++
    this.combo = error<32 ? this.combo+1 : 0
    const pts = 70 + Math.round(70*(1-error/(radius+1))) + (perfect?25:0) + 6*Math.min(5,this.combo)
    this.score += pts
    this.missed = false
    this.say('+'+pts+(scraped?'  RIM CLIP':perfect?'  DEAD CENTER':this.combo>1?'  STREAK ×'+this.combo:'  GATE CLEAR'),'gate',this.goal)
    if (++this.progress === this.total) this.finish()
  }

  prediction() {
    const [x,floor,z] = this.goal
    const height = this.y-1-floor
    const c = {x:this.x,y:this.y-1,z:this.z,vx:this.vx,vz:this.vz,vs:this.vs,
      floor,duration:Math.max(.6,height/15+.55)}
    const [a,,b] = parcel(c,c.duration)
    return {...c,error:Math.hypot(x-a,z-b),height}
  }

  drop() {
    if (this.mode!=='playing' || this.mission!==1 || this.time<this.dropLock) return
    const c = this.prediction()
    if (c.height<16 || c.height>310 || c.error>270) {
      this.say(c.height<16?'TOO LOW':c.height>310?'TOO HIGH':'WAIT FOR DROP ZONE','miss')
      return
    }
    const [x,,z] = parcel(c,c.duration)
    c.floor = Math.min(c.y-1,this.ground(x,z)+1)
    this.dropLock = this.time+.48
    this.emit('drop',c)
    if (c.error>100) {
      this.combo = 0
      this.penalty += 35
      this.say('OFF TARGET  •  TRY AGAIN','miss')
      return
    }
    const perfect = c.error<=35
    if (perfect) this.quality++
    const pts = Math.max(120,Math.round(450-2*c.error) + 35*++this.combo - this.penalty)
    this.score += pts
    this.penalty = 0
    this.ready = false
    this.warning = ''
    this.say('+'+pts+(perfect?'  PRECISION DROP':'  SUPPLIES AWAY'),'supply')
    if (++this.progress === this.total) this.finish()
  }

  contact() {
    if (!this.fuel && (this.mission!==2 || !strip(this.x,this.z)))
      return this.fail('Fuel exhausted','Cruise at 60–66% power and keep turns tight to save fuel.')
    if (this.mission!==2) {
      const water = this.ground(this.x,this.z)<.1
      return this.fail(water?'Water impact':'Terrain impact','Pull up with W or ↑. Bank early to clear the shore.')
    }
    if (this.z>-2700) return this.fail('Short of the runway','Keep 48% power and cross the stripes before touching down.')
    if (this.z< -3550) return this.fail('Overshot the runway','Lower gear earlier. Touch down near the 36 marking.')
    if (this.gear<.94) return this.fail('Gear up','Lower the wheels with G before final approach.')
    if (Math.abs(this.x)>24) return this.fail('Off centerline','Use Q and E to line up with the center stripe.')
    if (Math.abs(this.roll)>.26 || Math.abs(angle(this.yaw))>.28)
      return this.fail('Sideways touchdown','Level the wings and align with heading 000°.')
    if (this.speed>51) return this.fail('Too fast','Ease off with Ctrl. Aim for '+approach+'.')
    if (this.vs < -5.8 || this.pitch < -.105)
      return this.fail('Hard landing','Tap W just above the runway to soften your descent.')
    if (this.speed<24) return this.fail('Too slow','Use Shift to hold '+approach+' until the flare.')
    this.sink = Math.abs(this.vs).toFixed(1)
    this.touchSpeed = kmh(this.speed)
    this.score = Math.round(600 + 210*(1-Math.abs(this.x)/24) +
      Math.max(0,180-30*Math.abs(this.vs)) + Math.max(0,130-10*Math.abs(this.speed-37)) +
      Math.max(0,120-.55*Math.abs(this.z+2850)))
    this.progress = 1
    this.y = this.altitude = 11.6
    this.agl = 1.6
    this.vs = this.path = this.throttle = 0
    this.landed = true
    this.say('TOUCHDOWN  •  HOLD SPACE','touch')
  }

  rollout(dt) {
    this.speed = Math.max(0,this.speed-dt*(this.brake?9.6:.62))
    this.roll = ease(this.roll,0,5,dt)
    this.pitch = ease(this.pitch,0,3,dt)
    this.yaw = ease(angle(this.yaw), .2*(this.rudder+this.stickX)-.006*this.x, 1.9,dt)
    this.move(dt)
    if (!strip(this.x,this.z)) return this.fail('Runway excursion','Touch down earlier and hold Space until stopped.')
    if (this.speed<1) {
      this.speed = 0
      this.score += Math.round(100-3*Math.abs(this.x))
      this.finish()
    }
  }

  move(dt) {
    const h = this.speed*Math.cos(this.path)
    this.vx = Math.sin(this.yaw)*h
    this.vz = -Math.cos(this.yaw)*h
    this.vs = this.speed*Math.sin(this.path)
    this.x += this.vx*dt
    this.y += this.vs*dt
    this.z += this.vz*dt
    this.altitude = this.y
  }

  // The viaduct is open beneath its arches; don't turn it into a terrain wall.
  obstacle() {
    const {x,y,z}=this
    if (y<52 && Math.abs(z-896-.18*x)<8 && Math.abs(x)<522) {
      const u=x*1.016, gap=Math.abs(u-82*Math.round(u/82))+4
      if (gap>36 || y+1>12+29*Math.sqrt(1-(gap/36)**2)) return 'Viaduct'
    }
    if (y<this.beaconTop && Math.hypot(x-157,z-1370)<9) return 'Lighthouse'
    if (z< -2800 && y<62) {
      if (Math.hypot(x+135,z+3081)<12) return 'Control tower'
      if (Math.abs(x+162)<32 && y<32-.18*Math.abs(x+162)
        && [-3292,-3210,-2990,-2917].some(c=>Math.abs(z-c)<27)) return 'Hangar'
    }
  }

  // Coordinated turn with boosted authority for the short alpine courses.
  fly(dt) {
    const {gear,speed,stickX,stickY,rudder,x,y,z} = this
    const rollLimit = 1.08-.35*gear
    this.roll = ease(this.roll,clamp(stickX+.17*rudder,-1,1)*rollLimit,3.25,dt)
    const bank = Math.abs(this.roll)
    const stall = clamp((29-6*gear+5*bank-speed)/8,0,1)
    const turn = 18*Math.tan(this.roll)/Math.max(46,speed) + .195*rudder
    this.yaw += turn*(1-.6*stall)*dt

    // Auto flaps trim for a five-degree glide at approach power. Reduce
    // sink in ground effect but leave a light manual flare worth points.
    const power = this.throttle
    let trim = gear*clamp((power-.68)*.44,-.19,.035)
    let elevator = .41-.21*gear
    if (this.mission===2) {
      trim = gear*clamp(Math.max((power-.71)*.42,(power-.48)*.085-.095),-.145,.035)
      const low = gear>.9 && z < -2640 && y<18
      this.cushion = ease(this.cushion,low && stickY>.2 ? 1 : 0,stickY>.2?6:.42,dt)
      if (low) {
        trim *= .8-.58*this.cushion
        if (stickY>0 && power<.66) elevator=.087
      }
    }
    let aim = trim + stickY*elevator - .024*bank*bank - stall*.62
    // Engine out: no idle thrust. Trading altitude for speed still works,
    // but full back stick and gear cycling cannot sustain level flight.
    if (!this.fuel) aim = Math.min(aim,-.13-.11*gear-.42*stall)
    this.path = ease(this.path,aim,3.8,dt)
    this.pitch = ease(this.pitch,this.path+.113*gear+.045*bank+.095*stall,7,dt)
    const cruise = 14+70*this.throttle-11*gear
    const drive = this.fuel ? clamp((cruise-speed)*.32,-10,8) : -1.65-.00075*speed*speed-gear
    const accel = drive - 6.7*Math.sin(this.path)
      - 1.55*bank*bank - (this.brake?11:0)
    this.speed = clamp(speed+accel*dt,14,96)
    this.move(dt)
    this.agl = this.y-this.ground(this.x,this.z)
    if (speed>redline) this.health -= (speed-redline)*1.6*dt
    if (this.health<=0) return this.fail('Structural failure','Above '+kmh(redline)+' km/h, hold Space to slow down.')
    if (this.agl<.97+.63*gear) return this.contact()
    if (this.y<100) {
      const hit=this.obstacle()
      if (hit) return this.fail(hit+' strike','Climb earlier with W to clear the skyline.')
    }
    if (bank>.14 && this.agl<12) {
      const span = Math.sign(this.roll)*Math.cos(bank)*5.7
      if (this.y-5.7*Math.sin(bank) <= this.ground(this.x+Math.cos(this.yaw)*span,this.z+Math.sin(this.yaw)*span))
        return this.fail('Wing strike','Level the wings before flying close to the surface.')
    }
    if (this.mission===0) this.gate(x,y,z)
    if (this.mode!=='playing') return
    if (this.time>=this.scan) {
      this.scan=this.time+.12
      const lead=1.9
      this.terrainAlert=this.y+lead*this.vs < 10+this.ground(this.x+lead*this.vx,this.z+lead*this.vz)
    }
    if (!this.fuel) this.warning = 'OUT OF FUEL  •  GLIDING'
    else if (stall>0) this.warning = this.brake?'STALL  •  RELEASE BRAKE':'STALL  •  SHIFT FOR POWER'
    else if (speed>redline) this.warning = 'OVERSPEED  •  BRAKE BELOW '+kmh(redline)+' KM/H'
    else if (this.mission!==2 && (this.terrainAlert || this.agl<13)) this.warning = 'PULL UP'
    else if (this.fuel<(this.mission===1?22:12))
      this.warning = 'LOW FUEL  •  ~'+Math.ceil(this.fuel/burn(this.mission,power))+' S LEFT'
  }

  guide() {
    if (this.mission===0) {
      this.objective = this.missed?'Circle back through the gold gate':'Fly through the gold gates'
    } else if (this.mission===1) {
      const c = this.prediction()
      const can = this.time>=this.dropLock && c.height>=16 && c.height<=310 && c.error<=100
      if (can && !this.ready) this.emit('ready')
      if (!can && this.ready) this.say('DROP MISSED  •  CIRCLE BACK','miss')
      this.ready = can
      this.objective = can?'F  •  Release supplies now':c.height<16?'Climb above the drop site':
        c.height>310?'Descend below 310 m over the site':'Aim at red smoke  •  F when cued'
      if (can && (!this.warning || this.warning.startsWith('LOW FUEL'))) this.warning = 'F  •  DROP NOW'
      else if (!can && this.fuel && c.error>300 && (this.time<4 || this.throttle>.82))
        this.objective = 'Cruise at 60–66% to save fuel'
    } else {
      this.objective = this.landed?'Hold Space to brake to a stop':
        !this.gearDown?'G  •  Lower landing gear':this.speed>45 && this.gear>.99 && this.throttle>.49?'Ctrl  •  Slow to '+kmh(43)+' km/h':
        this.speed<31 && this.fuel?'Shift  •  Add power':Math.abs(this.x)>20?'Q / E  •  Align with runway 36':
        this.y<16?'Tap W to flare  •  Wings level':'Glide path  •  '+approach
      if (!this.landed && this.fuel && this.z<-3360 && this.vz<0 && this.y>19) {
        this.objective = 'Climb and circle back to runway 36'
        this.warning = 'GO AROUND  •  W + SHIFT'
      } else if (!this.landed && this.y<25) {
        if (!this.gearDown) this.warning = 'GEAR UP  •  PRESS G'
        else if (this.vs < -5) this.warning = 'SINK RATE  •  PULL UP'
        else if (this.z>-2650) this.warning = 'TOO LOW  •  PULL UP'
      }
    }
  }

  step(dt,input) {
    if (this.mode!=='playing') return
    this.time += dt
    if ((this.flashTime-=dt)<=0) this.flash = ''
    this.warning = ''
    this.stickX = ease(this.stickX,input.x,11,dt)
    this.stickY = ease(this.stickY,input.y,11,dt)
    this.rudder = ease(this.rudder,input.yaw,8,dt)
    this.brake = input.brake
    this.gear = clamp(this.gear + (this.gearDown?1:-1)*dt*.75,0,1)
    this.fuel = Math.max(0,this.fuel-dt*burn(this.mission,this.throttle))
    this.throttle = this.fuel && !this.landed ? clamp(this.throttle+dt*.4*input.power,0,1) : 0
    if (this.landed) this.rollout(dt)
    else this.fly(dt)
    if (this.mode==='playing') this.guide()
  }
}
