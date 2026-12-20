import {T,group,box,card,cyl,ball,wire,pack,canvas,text,plaque,mat,lit,glow,surface,rand,rust,grain,stain} from './art.js'
import {X,Z,floor,plan,spots,rooms,cols,fixtures} from './sim.js'
import {makeDeck} from './deck.js'
const rot=Math.PI/2,H=3.52,black=0x101415,metal=0x3b4540,rusty=0x614535
export function build(scene){
 const env=group(scene),decor=group(scene),bulbs=[],tokens=[]
 const floorM=surface('floor'),roof=surface('roof'),wood=surface('wood'),iron=surface('iron'),foam=surface('foam')
 const walls=[0,1,2].map(i=>surface('wall',i))
 const ceil=lit(0xaffee7),light=lit(0xffd59e),red=lit(0xff3521),yellow=lit(0xffb351)
 const book=[0x664331,0x80694a,0x4f625c,0x897659,0x834737]
 const signs=rooms.map((s,i)=>lit(plaque(s.toUpperCase(),'#161d1c',cols[i])))
 const onair=lit(plaque('ON  AIR','#cb1510','#ffe9bf',100))
 const label=mat(plaque('RM  /  93.7  FM','#393728','#e3dac1'))
 function beacon(x,y,z,col,I,r){bulbs.push({x,y,z,col,I,r})}
 function sign(g,m,x,y,z,w=1.44){box(g,black,x,y,z,w+.07,w*.25+.062,.08);card(g,m,x,y,z+.042,w,w*.25)}
 const poster=mat(canvas(256,384,(g,w,h)=>{
  g.fillStyle='#ccb77f';g.fillRect(0,0,w,h)
  g.fillStyle='#9f3020';g.beginPath();g.arc(128,144,101,0,7);g.fill()
  g.fillStyle='#172625'
  for(let i=-1;i<=1;i++){
   g.beginPath();g.moveTo(128+i*32,75);g.lineTo(53+i*40,276);g.lineTo(186+i*51,276);g.fill()
  }
  text(g,'RADIO MALAM',128,30,38,'#221c13')
  text(g,'93.7',128,230,96,'#ecd49f')
  text(g,'SUARA  BUKIT',128,308,32,'#211c13')
  text(g,'FM    •    SEJAK  1976',128,351,16,'#744732','center','Mono')
  rust(g,w,h,750);grain(g,w,h,21,.04)
 }))
 const paper=mat(canvas(256,350,(g,w,h)=>{
  g.fillStyle='#d4c8a8';g.fillRect(0,0,w,h)
  text(g,'LOG SIARAN',22,33,23,'#221b10','left')
  for(let y=68;y<320;y+=14){
   g.fillStyle='#3b3228';g.fillRect(22,y,212,1)
   for(let j=0;j<9;j++)g.fillRect(23+j*21,y-8,rand()*16,2)
  }
  g.strokeStyle='#a33019';g.lineWidth=6;g.beginPath();g.ellipse(163,229,74,25,-.18,0,7);g.stroke()
  grain(g,w,h,16,.005)
 }))
 const arrows=[['←  STUDIO  A',0],['STUDIO  B  →',2],['↑   ARSIP',1],['↑  RUANG SIAR',3],['←  RUANG SIAR',3],['RUANG SIAR  →',3]]
 .map(([s,i])=>lit(plaque(s,'#1e2522',cols[i],66)))
 const voidmat=lit(0x081216)
 function fixture(x,z,k,flip=false){
  let l=group(env,x,H-.12,z,flip?rot:0)
  box(l,black,0,.028,0,1.43,.125,.38)
  for(let s of [-1,1])cyl(l,k===0?ceil:k===1?light:red,0,-.052,.085*s,.035,1.24,'x')
  let color=[0x92f6eb,0xffbd78,0xff3b20][k]
  glow(scene,color,x,H-.27,z,3,1.05,.36)
  beacon(x,H-.39,z,color,k===2?5.3:9.7,7.9)
 }
 // Passage walls, conduits and acoustic panels share the collision grid.
 for(let j=0;j<plan.length;j++)for(let i=0;i<plan[j].length;i++){
  if(!floor(i,j))continue
  let x=X(i),z=Z(j)
  card(env,floorM,x,0,z,3.002,3.002).rotation.x=-rot
  card(env,roof,x,H,z,3.002,3.002).rotation.x=rot
  for(let [dx,dz,a] of [[0,-1,0],[-1,0,rot],[1,0,-rot],[0,1,2*rot]]){
   if(floor(i+dx,j+dz))continue
   let g=group(env,x+dx*1.5,0,z+dz*1.5,a)
   card(g,walls[j<4?i<5?1:i>9?2:0:0],0,H/2,0,3.005,H)
   box(g,metal,0,.105,.036,3,.14,.065)
   box(g,iron,1.435,1.755,.05,.12,3.51,.1)
   box(g,metal,0,3.39,.089,3,.15,.16)
   for(let t=0;t<2;t++)cyl(g,t?black:rusty,0,3.07-t*.115,.08,t?.024:.05,3.02,'x')
   if((j<4&&i!==7||j>10)&&rand()<.65){
    box(g,black,0,2.02,.03,2.32,1.45,.05)
    card(g,foam,0,2.02,.056,2.28,1.41)
   }else if(rand()<.25){
    card(g,poster,-.27,1.82,.075,.86,1.28).rotation.z=rand()*.13-.065
   }else if(rand()<.3){
    const a=rand()-.3
    box(g,iron,a,1.57,.075,.51,.75,.11)
    for(let t of [-.12,.16])cyl(g,metal,a+t,2.52,.073,.024,1.12)
    for(let t=0;t<6;t++)box(g,black,a,1.8-t*.031,.131,.33,.014,.006)
    box(g,red,a+.155,1.32,.14,.03,.035,.016)
   }
   if(rand()<.42&&!(j===1&&[2,7,12].includes(i)))wire(g,black,[[-1.5,3.2,.13],[0,rand()*1.2+1.87,.32],[1.5,3.2,.13]],.017)
  }
  if(j<4||j>9||j===6||i===7){
   for(let t=0;t<Math.floor(rand()*4);t++){
    const pg=group(env,x+rand()*2-1,.013+t*.003,z+rand()*2-1,rand()*6)
    card(pg,paper,0,0,0,.23,.31).rotation.x=-rot
   }
  }
 }
 for(let i of [2,7,12]){
  const x=X(i),k=i===2?0:i===7?1:2
  fixture(x,Z(2)-.58,k===0?1:k===1?2:0)
  fixture(x,Z(5),k===1?0:2,true)
  fixture(x,Z(8)+(k===1?0:1.9),k===1?0:1,true)
  const gate=group(env,x,0,Z(4)-1.48)
  for(let s of [-1,1])box(gate,iron,s*1.45,1.43,0,.1,2.86,.34)
  box(gate,iron,0,3.055,0,3,.92,.36)
  sign(gate,signs[k],0,2.94,.202,1.97)
  sign(group(env,x,0,Z(4)-1.71,Math.PI),arrows[3],0,2.94,0,1.96)
  sign(env,signs[k],x,2.54,Z(1)-1.32,2.21)
  const color=[0xff7041,0xff9643,0x55eedd][k]
  glow(scene,color,x,2.49,Z(1)-1.02,3.6,1.33,.28)
  beacon(x,2.23,Z(1)-.5,color,3.95,4.4)
  for(let j of [5,8]){
   const arch=group(env,x,0,Z(j)+.84)
   for(let s of [-1,1]){
    box(arch,metal,s*1.43,1.67,0,.14,3.34,.18)
    for(let t of [0,1,2])box(arch,0x9d7238,s*1.43,.45+t*.15,0,.151,.076,.19)
   }
   box(arch,iron,0,3.27,0,3,.22,.21)
   for(let n=0;n<3;n++)wire(arch,black,[[-1.41,3.15,.12],[-.7,2.65+n*.14,0],[.42,2.99,.2],[1.41,3.14,.12]],.022)
  }
  for(let a=0;a<2;a++){
   let x0=x-.95+a*.17
   wire(env,black,[[x0, .018,Z(3)],[x0-.2,.018,Z(5)],[x0+1.55,.018,Z(6)],[x0+.24,.018,Z(7)],[x0+.18,.018,Z(9)],[x+.08,.018,Z(10)]],.017,36)
  }
 }
 for(let j of [6,10]){
  for(let s of [-1,1]){
   const z=Z(j)
   fixture(s*8,z,j===6?0:2)
   const side=group(env,s*15,0,z,-s*rot)
   sign(group(side,0,0,1.371,Math.PI),arrows[s===1?0:1],0,1.84,0,1.9)
   sign(env,arrows[s===1?1:0],s*3.18,1.98,z-1.345,1.91)
   sign(group(env,s*3.18,0,z+1.356,Math.PI),arrows[s===1?4:5],0,1.91,0,1.86)
   for(let n=0;n<2;n++)cyl(env,metal,s*8,3.24,.82+n*.19+z,.064,14.05,'x')
  }
 }
 sign(env,arrows[2],0,2.83,-1.32,1.63)
 box(env,iron,0,3.22,-1.48,3,.59,.21)
 sign(group(env,0,0,-1.63,Math.PI),signs[3],0,2.89,.01,1.91)
 sign(group(env,0,0,7.31,Math.PI),signs[3],0,2.4,.04,2.45)
 fixture(0,5.71,0)
 fixture(-.24,-.51,1)
 // Backlit observation glass on each side of the central passage.
 for(let s of [-1,1]){
  const x=s*2.94
  box(env,black,x,1.903,-1.372,2.56,1.74,.14)
  box(env,voidmat,x,1.94,-1.284,2.36,1.53,.02)
  for(let i=-4;i<=4;i++){
   box(env,0x182e2d,x,1.94+i*.149,-1.22,2.33,.072,.071).rotation.x=.49
  }
  box(env,iron,x,1.965,-1.17,.066,1.59,.12)
 }
 sign(env,onair,-1.995,2.391,-1.103,1.12)
 glow(scene,0xff2a0b,-1.995,2.391,-.97,3.04,1.22,.68)
 beacon(-1.97,2.39,-.77,0xff2210,2.9,3.1)
 // Filing cases and studio racks.
 for(const o of fixtures){
  let p=group(decor,o.x,0,o.z,o.rot)
  if(['desk','table'].includes(o.kind)){
   box(p,wood,0,.83,0,o.w,.12,o.d)
   box(p,black,0,.761,0,o.w-.05,.04,o.d-.04)
   for(let s of [-1,1]){
    box(p,iron,s*(o.w*.5-.17),.4,0,.21,.8,o.d-.17)
    for(let t of [-1,1])cyl(p,metal,s*(o.w*.5-.21),.41,t*.43,.045,.82)
   }
   box(p,wood,0,.46,-.33,o.w-.3,.62,.08)
   stain(scene,o.x,o.z,o.w*2.1,2.58)
   for(let k=0;k<4;k++){
    let pg=group(p,(k%2?1:-1)*(.71+.28*rand()),.894+.002*k,rand()*.32,rand()-.5)
    card(pg,paper,0,0,0,.25,.34).rotation.x=-rot
   }
   if(o.kind==='desk'){
    for(let i=0;i<3;i++){
     box(p,black,-.86,.93+.075*i,-.06,.51,.066,.38).rotation.y=.056*i
     box(p,0xaca37f,-.82,.93+.075*i,.147,.26,.053,.009)
    }
    for(let t=0;t<3;t++)wire(p,black,[[-.42,.915,.35],[-.91,.916,.41+t*.03],[-1.23,.89,.61],[-1.26,.48,.69+t*.034],[-1.36,.05,.71],[-1.96,.02,.34+t*.11]],.012)
   }
  }else if(o.kind==='cab'){
   box(p,iron,0,1.014,0,1.2,2.03,.58)
   for(let x of [-.292,.292]){
    box(p,metal,x,1.044,.31,.56,1.91,.05)
    for(let j=0;j<7;j++)box(p,black,x,1.88-j*.041,.343,.34,.021,.014)
    box(p,0x8a8065,x-.17,1,.365,.039,.15,.058)
   }
  }else{
   box(p,iron,0,1.302,0,2.35,2.604,.74)
   for(let i=0;i<6;i++){
    let y=.31+.41*i
    box(p,black,0,y,.374,2.21,.37,.012)
    if(o.z<-16&&o.x<6){
     for(let j=0;j<13;j++){
      if(rand()<.14)continue
      let x=j*.166-.97
      box(p,book[Math.floor(rand()*book.length)],x,y,.392,.147,.34,.11)
      box(p,0xc9b995,x,y+.056,.45,.109,.154,.014)
      box(p,black,x,y-.091,.45,.045,.042,.014)
     }
    }else{
     for(let t=0;t<2;t++){
      let x=t-.5
      box(p,metal,x,y,.397,.88,.315,.04)
      for(let j=0;j<5;j++){
       box(p,black,x-.3,y-.089+j*.04,.424,.194,.024,.016)
       box(p,rand()<.45?red:yellow,x+.24,y-.088+j*.043,.427,.039,.018,.021)
      }
      cyl(p,black,x,y,.455,.089,.08,'z')
     }
    }
   }
   sign(p,label,0,2.525,.39,.58)
  }
 }
 // A studio mic and a stack of archive cartons distinguish the left and centre booths.
 const pole=group(decor,-15.91,.897,Z(1)-.57)
 cyl(pole,black,0,.015,0,.139,.03)
 cyl(pole,metal,0,.214,0,.017,.411)
 cyl(pole,black,0,.441,0,.057,.198)
 ball(pole,iron,0,.574,0,.09,.117,.091)
 for(let n=0;n<5;n++)cyl(pole,metal,0,.539+.024*n,0,.092,.008)
 wire(pole,black,[[0,.35,-.01],[.054,.07,.06],[.12,.017,.14],[.25,.02,.27],[.43,.01,.376],[.51,-.331,.412]],.008)
 for(let i=0;i<4;i++){
  const carton=group(decor,(i%2===1?.841:-.841),1.037+.28*Math.floor(i/2),Z(1)-.884,rand()*.2-.1)
  box(carton,0x876746,0,0,0,.53,.278,.43)
  box(carton,0x95795a,0,.102,0,.551,.039,.45)
  card(carton,label,0,.008,.217,.34,.085)
 }
 for(let side of [-1,1]){
  const speaker=group(decor,15+side*.82,1.231,Z(1)-.865,-side*.17)
  box(speaker,black,0,0,0,.48,.68,.42)
  cyl(speaker,metal,0,-.099,.226,.18,.045,'z')
  cyl(speaker,black,0,-.099,.248,.126,.03,'z')
  ball(speaker,iron,0,-.099,.267,.067,.067,.041)
  cyl(speaker,iron,0,.188,.223,.067,.027,'z')
 }
 // Removable recordings with paper bands and an amber pickup light.
 for(let i=0;i<3;i++){
  let {x,z}=spots[i],pivot=group(scene,x,1.24,z),g=group(pivot)
  box(g,black,0,-.02,0,.761,.486,.124)
  card(g,mat(plaque('PITA   0'+(i+1),'#c5ab75','#35261a',87)),0,.084,.068,.68,.168)
  for(let s of [-1,1]){
   cyl(g,0xbba888,s*.175,-.081,.068,.085,.027,'z')
   cyl(g,black,s*.175,-.081,.083,.033,.014,'z')
   for(let x of [-.042,.042])box(g,0x534124,s*.175+x,-.081,.082,.016,.097,.009)
  }
  box(g,yellow,0,-.21,.074,.65,.019,.013)
  box(g,0xd68237,0,-.237,0,.743,.037,.13)
  glow(pivot,0xffb32d,0,.02,-.16,2.24,1.89,.61)
  tokens.push(pivot)
 }
 const deck=makeDeck(scene,wood,iron)
 pack(env);pack(decor)
 const points=Array.from({length:6},()=>{let l=new T.PointLight(0,0,8,1.65);scene.add(l);return l})
 const halo=new T.HemisphereLight(0x829caa,0x646250,.395);scene.add(halo)
 const reader=new T.PointLight(0xff9151,0,3.1,1.7);reader.position.set(.85,2.4,.894);scene.add(reader)
 // Airborne dust against the lamp.
 let coords=[]
 for(let j=0;j<4300;j++) coords.push(rand()*38-19,rand()*3.46,rand()*40-32)
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const motes=new T.Points(dust,new T.PointsMaterial({color:0xffdcac,size:.013,transparent:true,opacity:.35,depthWrite:false}))
 scene.add(motes)
 return (state,pos,t,menu,end)=>{
  let deckOn=menu||end
  deck(t,deckOn)
  motes.position.x=.18*Math.sin(.37*t);motes.position.y=.09*Math.sin(.76*t)
  reader.intensity=deckOn?1.78:.59
  const all=[...bulbs]
  for(let i=0;i<3;i++){
   let g=tokens[i];g.visible=!state.got[i]
   g.rotation.y=.33*Math.sin(t*1.06+i)
   g.position.y=1.24+.042*Math.sin(t*2.14)
   if(g.visible) all.push({x:g.position.x,y:1.54,z:g.position.z+.49,col:0xffb84a,I:1.6,r:3.69})
  }
  for(let a of all)a.dist=(a.x-pos.x)**2+(a.z-pos.z)**2
  all.sort((a,b)=>a.dist-b.dist)
  for(let [i,l] of points.entries()){
   let a=all[i];l.position.set(a.x,a.y,a.z);l.color.setHex(a.col);l.distance=a.r
   l.intensity=a.I*((state.flicker>0&&Math.sin(t*30)>.05)?.06:(a.y>3 && Math.sin(t*13.5+a.z)>.985?.69:1))
  }
 }
}
