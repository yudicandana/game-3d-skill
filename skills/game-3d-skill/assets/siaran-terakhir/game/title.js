export function title(){
 const c=document.querySelector('#title'),g=c.getContext('2d')
 let n=361,rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 function line(t,y,w,color){
  g.save();g.font='400px Tall';g.fillStyle=color
  const m=g.measureText(t)
  g.translate(10,y);g.scale(w/m.width,303/m.actualBoundingBoxAscent);g.fillText(t,0,0);g.restore()
 }
 line('SIARAN',315,926,'#f6efda')
 line('TERAKHIR',650,1268,'#f6efda')
 g.globalCompositeOperation='destination-out'
 for(let i=0;i<34500;i++){
  const x=rand()*1280,y=rand()*670
  g.globalAlpha=rand()*.94
  g.fillRect(x,y,rand()**4*6+1,rand()**4*6+1)
 }
 for(let i=0;i<940;i++){
  g.globalAlpha=rand()**2*.61
  g.fillRect(rand()*1280,rand()*680,rand()**3*5+1,rand()**3*115+1)
 }
 g.globalCompositeOperation='source-over';g.globalAlpha=1
 for(let i=0;i<25;i++){
  let x=rand()*940,y=rand()*666,w=rand()*540,h=rand()**2*6
  g.drawImage(c,x,y,w,h,x+rand()*42-21,y,w,h)
 }
}
