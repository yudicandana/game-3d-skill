import {T,group,box,card,ball,cyl,wire,canvas,grain,rust,mat,lit,pack,glow,text,plaque} from './art.js'
const dark=0x151614,ink=0x242323,silver=mat(0x9c9b83,38,0x98958a),chrome=mat(0xaca89c,50,0xdfd6bf),red=lit(0xff3921)
function meter(){
 return lit(canvas(256,138,(g,w,h)=>{
  let a=g.createRadialGradient(128,114,22,128,99,153)
  a.addColorStop(0,'#ffd98a');a.addColorStop(.65,'#f99a40');a.addColorStop(1,'#b13709')
  g.fillStyle=a;g.fillRect(0,0,w,h)
  g.translate(128,152)
  for(let j=0;j<=40;j++){
   const c=j<31?'#2a1507':'#cf350c'
   g.save();g.rotate((j-20)*.038);g.fillStyle=c
   g.fillRect(-1,-117,2,j%5?8:16)
   if(j%5===0)text(g,['20','10','7','5','3','1','0','1','3'][j/5],0,-131,15,c)
   g.restore()
  }
  text(g,'V U',0,-68,22,'#411d0f')
  g.resetTransform();grain(g,w,h,12,.004)
 }))
}
export function makeDeck(parent,wood,iron){
 const mount=group(parent,0,.89,.095),p=group(mount)
 const face=mat(canvas(768,620,(g,w,h)=>{
  const fill=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)}
  fill('#2c302c',0,0,w,h)
  for(let j=0;j<1500;j++)fill('#e2eee10b',0,Math.random()*h,w,Math.random()*1.5)
  fill('#171a18',0,407,w,213);fill('#777465',0,409,w,3)
  text(g,'R M   / /   9 3 . 7',384,38,22,'#decba4')
  text(g,'TYPE    R—17',384,64,13,'#c5bda7')
  text(g,'STEREO    TAPE    RECORDER',386,319,12)
  for(let x of [52,132,636,716]){
   for(let i=0;i<15;i++){
    const a=i*.339-2.4;fill('#ebdbbb',x+Math.sin(a)*36,494-Math.cos(a)*36,2,3)
   }
  }
  text(g,'INPUT      L                         R',92,439,13)
  text(g,'MONITOR                OUTPUT',676,439,13)
  text(g,'POWER',55,553,12);text(g,'TAPE SPEED',138,553,12)
  text(g,'PHONES',639,553,12);text(g,'MIC',710,553,12)
  for(let x of [12,756])for(let y of [12,396,424,608]){fill('#8c8b76',x-3,y-3,6,6);fill('#090a09',x-2,y,5,1)}
  rust(g,w,h,3000);grain(g,w,h,14,.018)
 }))
 box(p,dark,0,.412,-.05,1.08,.814,.38)
 box(p,iron,0,.814,-.05,1.08,.012,.381)
 for(let s of [-1,1]){
  box(p,wood,s*.538,.422,-.043,.058,.838,.411)
  box(p,silver,s*.501,.422,.151,.011,.819,.018)
  box(p,dark,s*.452,.007,0,.135,.024,.23)
 }
 card(p,face,0,.42,.146,1,.8)
 const reels=[],hands=[],reelMetal=mat(0xb9b4a0,35,0x767673)
 for(let s of [-1,1]){
  const x=s*.257,y=.567
  cyl(p,0x0a0b0b,x,y,.161,.222,.021,'z')
  cyl(p,silver,x,y,.176,.213,.013,'z')
  cyl(p,0x271913,x,y,.2,s===1?.18:.195,.048,'z')
  const r=group(mount,x,y,.23);reels.push(r)
  const form=new T.Shape()
  form.absarc(0,0,.214,0,Math.PI*2,false)
  for(let j=0;j<3;j++){
   let path=new T.Path(),a=Math.PI*2*j/3
   path.absarc(0,0,.173,a-.73,a+.73,false)
   path.absarc(0,0,.089,a+.53,a-.53,true)
   form.holes.push(path)
  }
  let geo=new T.ExtrudeGeometry(form,{depth:.006,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:36})
  const disk=new T.Mesh(geo,reelMetal);r.add(disk)
  for(let radius of [.209,.188,.074]){
   const ring=new T.Mesh(new T.TorusGeometry(radius,.0017,5,72),radius===.188?mat(0x696454):chrome);ring.position.z=.008;r.add(ring)
  }
  for(let i=0;i<3;i++){
   let a=i*Math.PI*2/3
   cyl(r,dark,.053*Math.sin(a),.053*Math.cos(a),.011,.008,.006,'z')
   const o=box(r,i?ink:0xce3014,.125*Math.sin(a),-.125*Math.cos(a),.01,.061,.008,.002);o.rotation.z=a
  }
  cyl(r,ink,0,0,.016,.038,.017,'z');cyl(r,chrome,0,0,.03,.026,.015,'z')
  box(r,dark,0,0,.041,.05,.006,.01)
  pack(r)
  for(let t of [.224,.322]){
   cyl(p,silver,s*t,.331,.188,.02,.071,'z')
   cyl(p,dark,s*t,.331,.218,.016,.022,'z')
  }
 }
 wire(p,0x251815,[[-.45,.55,.205],[-.38,.36,.205],[-.319,.313,.205],[0,.3,.205],[.32,.313,.205],[.41,.441,.205],[.433,.56,.205]],.007)
 box(p,ink,0,.328,.188,.386,.083,.077)
 card(p,mat(plaque('RADIO   MALAM','#1b1d18','#ddd0ab',80)),0,.33,.228,.257,.061)
 const meterMat=meter()
 for(let s of [-1,1]){
  const x=s*.121
  box(p,dark,x,.19,.155,.229,.134,.026)
  card(p,meterMat,x,.19,.172,.211,.109)
  const o=group(mount,x,.127,.175)
  box(o,0x100c06,0,.054,0,.0028,.105,.003)
  hands.push(o)
  glow(mount,0xff7131,x,.19,.197,.41,.27,.2)
  for(let i of [.333,.435]){
   cyl(p,dark,s*i,.182,.175,.041,.064,'z')
   cyl(p,silver,s*i,.182,.208,.035,.017,'z')
   box(p,ink,s*i,.202,.22,.003,.029,.006)
   cyl(p,0x060906,s*i,.076,.164,.019,.034,'z')
  }
 }
 const labels=['◀◀','▶','■','▶▶','II','●']
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.078
  box(p,i===5?0x9e1e10:0x565650,x,.078,.181,.071,.066,.07)
  card(p,mat(plaque(labels[i],'#393b35','#ece3ca',90)),x,.087,.217,.06,.025)
 }
 cyl(p,red,-.428,.079,.186,.01,.018,'z')
 glow(mount,0xff180c,-.428,.079,.204,.1,.1,.87)
 pack(p)
 // A heavy desk microphone, suspended between two chrome arms.
 const mic=group(parent,.875,.89,.26,-.51)
 cyl(mic,ink,0,.026,0,.145,.047);cyl(mic,dark,0,.06,0,.097,.03)
 cyl(mic,chrome,0,.21,0,.019,.32)
 cyl(mic,ink,0,.114,0,.026,.092)
 const head=group(mic,0,.53,0);head.rotation.x=-.14
 ball(head,silver,0,0,0,.103,.17,.091)
 for(let i=-5;i<=5;i++){
  let range=Math.sqrt(1-(i/7)**2)
  cyl(head,0x121613,0,i*.022,0,.102*range,.012).scale.z*=.93
 }
 box(head,chrome,0,0,.09,.021,.24,.009)
 for(let s of [-1,1]){
  box(mic,silver,s*.127,.44,0,.018,.216,.047)
  cyl(mic,ink,s*.121,.528,0,.024,.076,'x')
 }
 box(mic,silver,0,.335,0,.261,.014,.047)
 wire(mic,ink,[[0,.435,-.08],[.064,.186,-.11],[.11,.024,-.15],[.23,.013,-.08],[.12,.011,.16],[-.49,.012,.11]],.009)
 pack(mic)
 return (t,on)=>{
  for(let i=0;i<2;i++){
   if(on)reels[i].rotation.z=-t*(1.4+i*.3)
   hands[i].rotation.z=on?.22+.32*Math.sin(t*7+i)+.17*Math.cos(t*17):.66
  }
 }
}
