import {ground} from './terrain.js'

const ink='#041e2c', ivory='#fffbe8', mint='#8ff5d9', gold='#ffca53', red='#ff5430'
const edge='#d0fff955', dim='#baedeb63', deg=Math.PI/180
const round=Math.round, clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const pad=(v,n=2)=>String(v).padStart(n,'0')
export const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t)%60)+'.'+Math.floor(t*10)%10

// Heading-up relief chart. Survey one 1 km tile per frame, including in the menu.
function survey(){
  const cache=new Map()
  const palette=[0x11607a,0x16728b,0x8abba1,0x528673,0x467467,0x39635c,0x345857,0x2d5153,0x29474d,0x213f49]
  const offsets=[0,-1,1]
  return (c,[x,z],draw)=>{
    const X=Math.floor(x/1000), Z=Math.floor(z/1000)
    let built=false
    for(const dz of offsets)for(const dx of offsets){
      const i=X+dx, j=Z+dz
      const id=i+':'+j
      let tile=cache.get(id)
      if(!tile&&!built){
        tile=document.createElement('canvas')
        tile.width=tile.height=64
        const g=tile.getContext('2d'), image=g.createImageData(64,64)
        const bytes=new DataView(image.data.buffer)
        for(let v=0;v<64;v++)for(let u=0;u<64;u++){
          const y=ground((i+(u+.5)/64)*1000,(j+(v+.5)/64)*1000)
          const rgb=palette[y<-16?0:y<=0?1:y<6?2:Math.min(9,3+Math.floor(y/65))]
          bytes.setUint32((v*64+u)*4,(rgb<<8)|255)
        }
        g.putImageData(image,0,0)
        cache.set(id,tile)
        built=true
      }
      if(draw&&tile)c.drawImage(tile,(i*1000-x)*.08,(j*1000-z)*.08,80.5,80.5)
    }
    if(cache.size>80)cache.delete(cache.keys().next().value)
  }
}

export function instruments(canvas){
  const c=canvas.getContext('2d'), chart=survey()
  let w,h,glass
  function text(t,x,y,size,color=ivory,font='Dial',align='center',max=999){
    c.fillStyle=color
    c.font=size+'px '+font+',sans-serif'
    c.textAlign=align
    c.fillText(t,x,y,max)
  }
  function bar(x,y,W,H,fill){
    c.fillStyle=fill
    c.fillRect(x,y,W,H)
  }
  function stroke(color,width=1){
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke()
  }
  function poly(p,fill,line,width){
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath()
    if(fill){c.fillStyle=fill;c.fill()}
    if(line)stroke(line,width)
  }
  function circle(x,y,r,fill,line,width){
    c.beginPath()
    c.arc(x,y,r,0,7)
    if(fill){c.fillStyle=fill;c.fill()}
    if(line)stroke(line,width)
  }
  function push(x,y,rotation=0){
    c.save()
    c.translate(x,y)
    if(rotation)c.rotate(rotation)
  }
  function face(x,y,W,H,cut=9,fill=glass,line=edge){
    poly([x,y,x+W-cut,y,x+W,y+cut,x+W,y+H,x+cut,y+H,x,y+H-cut],fill,line)
  }
  function diamond(x,y){
    poly([x,y-8,x+7,y,x,y+8,x-7,y],gold,ink,1.5)
    poly([x,y-4,x+3,y,x,y+4,x-3,y],ink)
  }

  function race(s,name){
    const {mission:i,target:t}=s
    push(24,24)
    face(0,0,340,90,12)
    bar(0,0,4,40,red)
    // Mission insignia: chequer, parcel or runway.
    push(32,26)
    if(i==0){
      c.transform(1,0,-.23,1,0,0)
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)
        bar(-14+k*7,-11+j*7,7,7,(k+j)%2?dim:mint)
    }else if(i==1){
      poly([-13,-5,0,-12,13,-5,0,1],mint)
      poly([-13,-3,-1,3,-1,15,-13,8],mint)
      poly([13,-3,1,3,1,15,13,8],mint)
    }else{
      poly([-15,12,-6,-12,6,-12,15,12],mint)
      for(let j=-10;j<12;j+=8)bar(-1.5,j,3,5,ink)
    }
    c.restore()
    text(name.toUpperCase(),58,25,31,ivory,'Race','left')
    const dist=t.distance>999?(t.distance/1000).toFixed(1)+' KM':round(t.distance)+' M'
    text(dist,321,26,23,gold,'Dial','right')
    diamond(308-c.measureText(dist).width,26)
    const k=310/s.total
    for(let j=0;j<s.total;j++)bar(16+j*k,48,k-3,4,j<s.progress?mint:j==s.progress?gold:dim)
    const stage=i===2?t.label:(i?'SITE ':'GATE ')+pad(Math.min(s.progress+1,s.total))+'/'+pad(s.total)
    text(stage,16,70,19,mint,'Dial','left',84)
    bar(107,61,1,18,edge)
    text(s.objective,119,70,17,ivory,'Text','left',206)
    c.restore()

    push(w-342,24)
    face(0,0,262,74)
    bar(130,14,1,46,edge)
    for(let i=0;i<2;i++){
      const x=i?196:65
      text(i?'SCORE':'TIME',x+10,18,17,i?gold:mint)
      text(i?pad(s.score,5):clock(s.time),x,48,32)
    }
    circle(47,19,6,null,mint,1.7)
    bar(44,9,6,2,mint)
    bar(46,15,2,5,mint)
    poly([168,12,183,12,180,20,177,21,177,24,180,24,180,26,171,26,171,24,174,24,174,21,171,20],gold)
    if(s.combo>1){
      face(137,76,125,30,6,ink)
      text('STREAK  ×'+s.combo,199,91,20,gold,'Race')
    }
    c.restore()
  }

  function compass(s){
    const hd=s.heading, a=(s.target.bearing-hd+540)%360-180
    push(w/2,24)
    poly([-193,0,193,0,181,45,-181,45],glass,edge)
    for(let d=Math.ceil((hd-33)/2)*2;d<=hd+33;d+=2){
      const x=(d-hd)*5.35, n=(d+360)%360
      bar(x,0,1.6,n%10?7:12,n%10?dim:mint)
      if(n%10===0&&Math.abs(x)<161){
        text(n%90?n:'NESW'[n/90],x,26,18,n%90?ivory:mint)
      }
    }
    diamond(clamp(a*5.35,-178,178),1)
    poly([-60,40,-7,40,0,33,7,40,60,40,49,75,-49,75],ink,mint,1.5)
    const dir=['N','NE','E','SE','S','SW','W','NW'][round(hd/45)%8]
    text(pad(round(hd)%360,3)+'°',-13,57,28)
    text(dir,29,58,20,mint)
    c.restore()
  }

  function tape(s,alt){
    const f=alt?-1:1, v=alt?s.altitude:s.speed*3.6, step=alt&&v>300?10:5
    const limit=105, shoe=36, clearance=12 // Half an 18px label plus 3px of breathing room
    const color=alt&&s.agl<12&&s.mission!==2?gold:mint
    push(alt?w-73:73,h*.48)
    face(-49,-138,98,278,8,'#041e2ccc')
    bar(-48,-106,96,1,edge)
    bar(-48,105,96,1,edge)
    text(alt?'ALTITUDE':'AIRSPEED',0,-122,20,mint)
    c.save()
    c.beginPath()
    c.rect(-48,-limit,96,2*limit)
    c.clip()
    if(alt){
      bar(-48,s.agl*10/step,96,106,'#ff68423d')
    }else if(s.mission===2){
      bar(39,(v-154.8)*2,9,57.6,mint)
    }
    for(let n=Math.ceil(v/step)-11;n<=v/step+11;n++){
      if(n<0)continue
      const y=(v/step-n)*10, major=n%4===0
      bar(f*45,y,-f*(major?20:n%2?7:12),major?2:1.3,major?ivory:dim)
      if(major && Math.abs(y)>=shoe+clearance && Math.abs(y)<=limit-clearance)
        text(n*step,-f*9,y,18,ivory,'Code')
    }
    c.restore()
    // Fixed index shoe over a continuously translating scale.
    poly([-55*f,-shoe,46*f,-shoe,46*f,-12,60*f,0,46*f,12,46*f,shoe,-55*f,shoe],ink,color,2)
    text(round(v),-4*f,-9,46,ivory,'Dial','center',89)
    text(alt?'M':'KM/H',-4*f,21,17,color)
    const read=alt?(s.vs>0?'+':'')+s.vs.toFixed(1):s.speed.toFixed(1)
    text(read+' M/S',0,122,19,alt&&s.vs< -5?gold:ivory)
    if(alt){
      face(-49,144,98,30,6,ink)
      text(round(Math.max(0,s.agl))+' AGL',0,159,18,color)
    }
    c.restore()
  }

  function engine(s){
    push(w-287,h-166)
    face(0,0,263,142,14)
    push(65,72)
    const power=s.throttle
    // Segmented power arc and moving vernier pointer.
    for(let i=0;i<=40;i++){
      push(0,0,(-128+6.4*i)*deg)
      bar(-1.8,-55,3.6,i%4?8:13,i/40<=power?i>35?gold:mint:dim)
      c.restore()
    }
    push(0,0,(-128+256*power)*deg)
    poly([0,-57,-5,-39,5,-39],gold,ink)
    c.restore()
    text(round(power*100)+'%',0,-5,34)
    text('THROTTLE',0,25,17,mint)
    c.restore()
    for(let j=0;j<2;j++){
      const n=clamp(round(j?s.health:s.fuel),0,100)
      const color=n<=15?red:n<=30?gold:mint
      push(133,22+44*j)
      if(j){
        poly([0,-6,8,-9,16,-6,14,4,8,9,2,4],null,color,2)
        bar(5,-3,6,5,color)
      }else{
        bar(0,-8,12,16,color)
        bar(2,-6,8,6,ink)
        poly([12,0,15,0,15,5,17,5,17,-4,14,-7],null,color,1.6)
      }
      text(j?'HULL':'FUEL',25,0,18,ivory,'Dial','left')
      text(n+'%',113,0,19,color,'Dial','right')
      for(let k=0;k<12;k++)bar(k*9.5,15,7.8,6,k<n*.12?color:dim)
      c.restore()
    }
    const gear=s.gear>.98?'DN':s.gear<.02?'UP':'...'
    const light=gear=='UP'?ivory:gear=='DN'?mint:gold
    bar(130,102,66,26,'#a4faff22')
    bar(199,102,49,26,s.brake?gold:'#a4faff22')
    text('GEAR '+gear,163,115,16,light)
    text('BRK',224,115,16,s.brake?ink:ivory)
    c.restore()
  }

  function map(s){
    push(114,h-114)
    circle(0,0,90,'#031e2ee8',edge,2)
    push(0,0,-s.heading*deg)
    for(let j=0;j<36;j++){
      bar(-.8,-88,1.6,j%3?3:6,j%3?dim:ivory)
      c.rotate(10*deg)
    }
    circle(0,0,79,'#195061',mint)
    c.save()
    c.clip()
    chart(c,s.pos,true)
    circle(0,0,40,null,edge)
    const [x,z]=s.pos, q=X=>(X-x)*.08, r=Z=>(Z-z)*.08
    bar(q(-31),r(-3550),5,68,ink)
    for(let j=-3540;j< -2700;j+=100)bar(q(0)-.6,r(j),1.2,4,ivory)
    c.beginPath()
    c.moveTo(0,0)
    for(const [X,Z] of s.route.slice(s.progress))c.lineTo(q(X),r(Z))
    stroke('#0b273e85',4)
    c.setLineDash([4,4])
    stroke(ivory,2)
    c.setLineDash([])
    s.route.forEach(([X,Z],i)=>{
      const active=i===s.progress
      if(active)circle(q(X),r(Z),8+Math.sin(6*s.time),ink,gold,2.5)
      circle(q(X),r(Z),active?3.5:4,i<s.progress?mint:active?gold:ivory,ink,1.4)
    })
    c.restore()
    poly([-6,-91,0,-100,6,-91],red)
    push(0,-84,s.heading*deg)
    circle(0,0,10,ink,edge)
    text('N',0,0,16)
    c.restore()
    c.restore()
    poly([0,-1,-43,-66,43,-66],'#dafdf521')
    poly([0,-16,3,-10,3,-4,14,4,14,7,3,4,2,10,6,14,0,13,-6,14,-2,10,-3,4,-14,7,-14,4,-3,-4,-3,-10],ivory,ink,1.7)
    c.restore()
  }

  function cues(s){
    const t=s.target
    if(t.behind||t.x<.025||t.x>.975||t.y<.025||t.y>.975){
      const delta=(t.bearing-s.heading+540)%360-180
      const left=t.behind?delta<0:t.x<.5
      const angle=t.behind?(left?-90:90)*deg:Math.atan2((t.x-.5)*w,(.5-t.y)*h)
      push(left?198:w-198, t.behind?h*.43:clamp(t.y*h,168,h-256))
      circle(0,0,23,ink,gold,2)
      push(0,0,angle)
      poly([0,-15,12,10,0,4,-12,10],gold)
      c.restore()
      face(-46,27,92,28,5,ink)
      text(t.label,0,41,18,gold,'Dial','center',86)
      c.restore()
    }
    function message(label,y,urgent){
      c.font='24px Race'
      const half=Math.min(245,c.measureText(label).width*.5+29)
      push(w/2,y)
      face(-half,-22,half*2,44,10,urgent?'#cc3014f5':ink,urgent?'#ffc1a7':gold)
      text(label,0,-1,24,urgent?ivory:gold,'Race','center',2*half-24)
      c.restore()
    }
    if(s.flash)message(s.flash,h-(s.warning?107:58),false)
    if(s.warning)message(s.warning,h-54,true)
  }

  return (s,live,name)=>{
    if(!live){chart(c,s.pos,false);return}
    const W=innerWidth,H=innerHeight, ratio=Math.min(devicePixelRatio,2,Math.sqrt(4200000/(W*H)))
    const unit=Math.min(W/(W/H<=1.5?1176:1280),H/720)
    if(canvas.width!==round(W*ratio)||canvas.height!==round(H*ratio)){
      canvas.width=round(W*ratio)
      canvas.height=round(H*ratio)
    }
    w=W/unit
    h=H/unit
    c.setTransform(unit*ratio,0,0,unit*ratio,0,0)
    c.clearRect(0,0,w,h)
    c.textBaseline='middle'
    glass=c.createLinearGradient(0,0,30,90)
    glass.addColorStop(0,'#103849ef')
    glass.addColorStop(1,'#041d2be3')
    race(s,name)
    compass(s)
    tape(s,false)
    tape(s,true)
    map(s)
    engine(s)
    cues(s)
  }
}
