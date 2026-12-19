import * as T from './vendor/three.module.min.js'

export const sat=t=>Math.max(0,Math.min(1,t)), mix=(a,b,t)=>a+(b-a)*t
export function ramp(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
function hash(i,j){
 let h=Math.imul(i,754761393)^Math.imul(j,668265263)
 return (Math.imul(h^h>>>13,1274126177)>>>0)/2147483648-1
}
export function n(x,z){
 let i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j
 a*=a*(3-2*a);b*=b*(3-2*b)
 return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)
}
// East and west shore survey, south to north in flight order.
const lake=[
 [-5100,-320,470],[-3800,-540,530],[-3250,-740,640],[-2600,-510,590],
 [-2210,-610,330],[-1810,-340,410],[-1430,-140,660],[-1170,-50,550],
 [-800,-160,471],[-645,-310,409],[-350,-360,475],[-30,-420,220],
 [350,-560,108],[600,-364,134],[810,-315,239],[1050,-307,382],
 [1280,-210,397],[1490,-277,350],[1720,-166,324],[2050,-335,255],
 [2600,-525,455],[3220,-230,280],[3950,-160,320]
]
export function bank(s,z){
 let b=s<0?1:2,i=1
 while(i<lake.length-1&&z>lake[i][0])i++
 let p=lake[i-1],q=lake[i],t=sat((z-p[0])/(q[0]-p[0]))
 let d=mix(p[b],q[b],mix(t,t*t*(3-2*t),.41))
 return d+17*n(s*33,z/84)+6*n(23*s,z/26)+2*n(65*s,z/9)
}
export const islands=[[157,1370,59,94], [228,1262,24,38],[-144,1910,35,65],
 [-91,2390,97,200],[276,-1850,53,116],[-251,-2580,69,86],[350,-3000,60,132],
 [-194,-1330,58,120],[18,-839,44,93],[-326,210,51,85]]
function shore(x,z){
 let d=Math.max(x-bank(1,z),bank(-1,z)-x,-z-4220,z-3510)
 for(let [a,b,r,l] of islands){
  if(Math.abs(z-b)>l+60||Math.abs(x-a)>r+60)continue
  d=Math.max(d,r*(1-Math.hypot((x-a)/r,(z-b)/l))+n(x/19,z/25)*6)
 }
 return d
}
// Glacial aretes: intersect oblique planes in a warped domain.
const crags=[
 [390,-6960,3030,1.13,1.18],[-630,-6600,1770,1.03,.86],
 [2020,-5290,1540,1.14,.86],[-2170,-4670,1690,.98,.87],
 [-3100,-3140,1680,.92,.85],[3350,-2940,1640,.96,.85],
 [-2870,-850,1260,.9,.76],[2510,-100,1200,.86,.95],
 [-2970,1880,1240,.85,.83],[2880,2210,1290,.86,.8],
 [820,5640,1890,1,.82],[-1830,5150,1540,.8,.83]
]
function base(x,z,d){
 let a=Math.abs(x),b=-z
 if(d<0)return Math.max(-40,d*.68)
 let m=n(x/340,z/358),r=n(x/91,z/102),f=n(x/24,z/23)
 let y=d*(.28+.34*ramp(28,610,d)+.165*m+.116*r)+
  Math.min(1,d/21)*(3+2*f+2*r)+Math.min(1,d/118)*(9*f+19*r)
 // Meadow benches on the two village slopes.
 let pocket=Math.max(ramp(330,90,Math.hypot(x+430,z-600)),ramp(330,80,Math.hypot(x-470,z+680)))
 y=mix(y,5+.105*d+3*r,pocket*ramp(1,32,d))
 if(d<330)return y
 let far=Math.max(a,b-2800,z-2000)
 let k=n(x/817,z/783),w=n(x/395+7,z/448),v=n(x/176,z/172)
 let u=x+180*w+63*r+26*f, t=z+182*m+67*v
 let h=0
 for(let [cx,cz,top,s,g] of crags){
  let X=(u-cx)*s,Z=(t-cz)*g
  h=Math.max(h,top-Math.max(Math.abs(X)+.32*Math.abs(Z),Math.abs(Z)-.17*X,Math.abs(X*.7+Z*.79)))
 }
 let ridges=135*(.33-Math.abs(n(u/201,t/287)))+63*(.38-Math.abs(n(x/79,t/94)))
 let back=1410+650*k+390*m+240*v
 let hill=286+242*k+101*w+67*m+35*r+15*f
 let massif=Math.max(h,hill,back*ramp(2450,5400,far))
 return mix(y,Math.max(90,massif+ridges+38*r+67*v+10*f),ramp(330,970,d))
}
export function ground(x,z){
 let d=shore(x,z),y=base(x,z,d)
 // The airstrip is a flat gravel terrace, with tidal inlets either side.
 if(z< -2380&&z> -4650&&Math.abs(x)<400){
  let edge=Math.min(z+3890,-z-2540,203-x,x+226)
  y=Math.max(y,Math.min(10,10+.42*(edge+13+8*n(x/44,z/47))))
  if(z< -3860)y=mix(y,10,ramp(335,160,Math.abs(x))*ramp(-4610,-4230,z))
 }
 // Extend the climb-out valley through the northern play boundary.
 if(z< -4180&&z> -6930){
  let a=Math.max(0,Math.abs(x+48*n(x/530,z/400))-165)
  let cap=12+(-z-4180)*.034+6*n(x/97,z/174)+a*(.84+.19*n(x/257,z/358))
  y=mix(y,Math.min(y,cap),ramp(-4180,-4330,z)*ramp(-6930,-5540,z))
 }
 return y
}
// After construction, landings and planted objects use the exact rendered
// triangle rather than an approximation to the crags between grid samples.
let sample=ground
export function heightAt(x,z){return Math.max(0,sample(x,z))}
function survey(g){
 const p=g.attributes.position.array,I=g.index.array,cells=new Map()
 for(let i=0;i<I.length;i+=3){
  let a=3*I[i],b=3*I[i+1],c=3*I[i+2]
  let lo=Math.floor(Math.min(p[a],p[b],p[c])/96),hi=Math.floor(Math.max(p[a],p[b],p[c])/96)
  let l=Math.floor(Math.min(p[a+2],p[b+2],p[c+2])/96),h=Math.floor(Math.max(p[a+2],p[b+2],p[c+2])/96)
  if(lo>35||hi< -35||l>34||h< -58)continue
  for(let j=l;j<=h;j++)for(let k=lo;k<=hi;k++){
   let id=j*1024+k
   if(!cells.has(id))cells.set(id,[])
   cells.get(id).push(i)
  }
 }
 return (x,z)=>{
  if(Math.abs(x)>3250||z>3200||z< -5520)return ground(x,z)
  let list=cells.get(Math.floor(z/96)*1024+Math.floor(x/96))
  if(list)for(let i of list){
   let a=3*I[i],b=3*I[i+1],c=3*I[i+2]
   let u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2]
   let X=x-p[a],Z=z-p[a+2],det=u*t-v*s
   let m=(X*t-Z*s)/det,n=(Z*u-X*v)/det
   if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)return p[a+1]+m*(p[b+1]-p[a+1])+n*(p[c+1]-p[a+1])
  }
  return 0
 }
}

// Nested grids. Collapse alternate boundary vertices onto the next grid.
// Water shares this exact triangulation; its depth reaches zero at the beach.
export function basin(scene,env){
 const ids=new Map(),p=[],land=[],sea=[],shade=[]
 function point(x,z,k){
  let id=z*65536+x
  if(ids.has(id))return ids.get(id)
  let i=p.length/3
  ids.set(id,i)
  x+=k*.29*hash(x,z);z+=k*.29*hash(z,x)
  let y=ground(x,z),s=0
  if(y>1){
   for(let d of [k*1.8,k*6,340,920]){
    s=Math.max(s,ramp(.28,.87,(ground(x-d*.55,z-d*.83)-y)/d))
    if(s===1)break
   }
  }
  p.push(x,y,z);shade.push(s)
  return i
 }
 function face(a,b,c){
  if(a===b||b===c||a===c)return
  let u=p[3*a+1],v=p[3*b+1],w=p[3*c+1]
  if(Math.max(u,v,w)>=0)land.push(a,b,c)
  if(Math.min(u,v,w)<=0)sea.push(a,b,c)
 }
 let l=0,m=0,h=0
 for(let [k,X,Z,H] of [[12,576,2064,1992],[24,1152,4032,3456],[48,2208,5184,4224],[96,4224,8064,5760],[192,7296,10752,8832],[384,16128,17664,16128]]){
  let prev=[]
  for(let z=-Z;z<=H;z+=k){
   let row=[]
   for(let x=-X,i=0;x<=X;x+=k,i++){
    if(Math.abs(x)<l&&z> -m&&z<h)continue
    let a=row[i]=point((z===-Z||z===H)&&i%2?x-k:x,Math.abs(x)===X&&(z+Z)%(k*2)?z-k:z,k)
    if(!i||z===-Z||x<=l&&x> -l&&z> -m&&z<=h)continue
    let b=row[i-1],c=prev[i-1],d=prev[i]
    if(hash(x,z)>0){face(a,d,c);face(a,c,b)}
    else{face(a,d,b);face(c,b,d)}
   }
   prev=row
  }
  l=X;m=Z;h=H
 }
 const g=new T.BufferGeometry(),water=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(shade,1))
 g.setIndex(land);g.computeVertexNormals();sample=survey(g)
 water.setAttribute('position',g.attributes.position)
 water.setIndex(sea)
 // Last Light: step the north face back into three folded ridgelines.
 // Store the reference elevations so changing missions is exactly reversible.
 // Survey uses this same position array; x/z and its spatial index stay fixed.
 const pos=g.attributes.position,xyz=pos.array,north=[]
 for(let i=0;i<pos.count;i++){
  const x=xyz[i*3],y=xyz[i*3+1],z=xyz[i*3+2]
  if(z>=-4020||y<=0)continue
  const d=-z-2700,a=x/(d+440),wing=ramp(.04,.69,Math.abs(a+.27))
  const fold=n(x/415,z/510)*.21+n(x/140,z/192)*.13+n(x/76,z/89)*.06
  const ridge=.5+.5*Math.cos((d-2230+x*.29)*.0028+n(x/730,z/901))
  const scale=.025+.035*ramp(1900,6550,d)+.118*wing
  const crest=d*scale*(.56+.52*ridge+fold)
  const w=ramp(4020,4370,-z)*(1-ramp(1.15,1.95,Math.abs(a)))
  if(w>0&&y>crest)north.push(i,y,mix(y,crest,w))
 }
 let lowered=false
 function pass(on){
  if(lowered===on)return
  lowered=on
  for(let j=0;j<north.length;j+=3)xyz[north[j]*3+1]=north[j+(on?2:1)]
  pos.needsUpdate=true
  g.computeVertexNormals()
 }
 const mat=new T.ShaderMaterial({uniforms:env,side:T.DoubleSide,vertexShader:`
 attribute float occlusion;
 varying vec3 P,N;
 varying float S;
 void main(){
  P=position; N=normal; S=occlusion;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:`
 uniform sampler2D grain,atlas;
 uniform vec3 haze,light,shade;
 uniform float sunset;
 varying vec3 P,N;
 varying float S;
 void main(){
  vec3 D=P-cameraPosition;
  float dist=length(D);
  vec3 f=normalize(cross(dFdx(P),dFdy(P)));
  vec3 norm=normalize(mix(N,f,.48));
  vec2 st=P.xz+P.y*vec2(.41,1.45);
  vec3 a=texture2D(grain,st*.00118).rgb-.5;
  vec3 b=texture2D(grain,st*.0083).rgb-.5;
  float y=P.y, slope=norm.y+.2*a.g+.12*b.r;
  float alpine=smoothstep(490.,1230.,y+140.*a.r);
  vec3 meadow=mix(vec3(.065,.204,.094),vec3(.49,.61,.133),smoothstep(-.31,.27,a.r+.44*b.g));
  meadow=mix(meadow,vec3(.52,.375,.18),alpine);
  vec3 stone=mix(vec3(.34,.236,.15),vec3(.17,.219,.26),smoothstep(25.,750.,y));
  stone+=.134*a.r+.084*b.r+.04*b.b;
  vec3 col=mix(stone,meadow,smoothstep(.57,.82,slope-.23*alpine));
  col=mix(col,vec3(.79,.66,.42),.77*(1.-smoothstep(1.,5.+4.*b.g,y)));
  float ice=y+540.*(slope-.63)+200.*a.g+135.*b.r;
  float seam=.16*sin(P.y*.11+.025*P.x+.03*P.z+a.r*6.)+.43*a.g+.26*b.g;
  float snow=smoothstep(1010.,1140.,ice)*smoothstep(.32,.54,slope+.000076*(y-1380.)+.43*seam);
  col*=1.+alpine*.48*seam;
  col=mix(col,vec3(1.,.996,.96),snow);
  col*=1.+.19*b.g+.085*b.b+.09*a.b;
  vec2 map=texture2D(atlas,(P.xz+vec2(1536.,4096.))/vec2(3072.,8192.)).rg;
  col=mix(col,vec3(.26,.254,.229)+.99*max(0.,map.g-.54),smoothstep(.0,.47,map.g));
  col*=1.-.60*map.r;
  vec3 sun=normalize(vec3(-.64,.57,-.52));
  float key=clamp(.16+dot(norm,sun)*1.09,0.,1.)*(1.-.78*S);
  vec3 fill=mix(vec3(.29,.41,.56),vec3(.53,.66,.88),norm.y);
  col*=shade*fill*(1.-.26*S)+light*vec3(.93,.81,.63)*key;
  float t=1.-exp(-dist*(.000166-.000088*smoothstep(280.,1650.,y)));
  vec3 air=haze*(.7+.38*smoothstep(900.,6200.,dist)+.27*pow(max(0.,dot(D/dist,sun)),6.));
  vec3 result=mix(col,air,t);
  if(sunset>.5){
   float veil=smoothstep(950.,7400.,dist);
   float glow=pow(max(0.,dot(D/dist,normalize(vec3(-.27,.105,-1.)))),18.);
   vec3 dusk=mix(vec3(.033,.042,.12),vec3(.39,.215,.381),veil);
   dusk+=vec3(.44,.12,.032)*glow*(.15+.85*veil);
   dusk+=col*(.14-.09*veil);
   result=mix(result,dusk,smoothstep(3880.,4570.,-P.z));
  }
  gl_FragColor=vec4(result,1.);
  #include <colorspace_fragment>
 }`})
 scene.add(new T.Mesh(g,mat))
 return {water,pass}
}
