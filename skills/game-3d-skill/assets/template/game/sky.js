import * as T from './vendor/three.module.min.js'
import {sat,random,mix,basin} from './terrain.js'

function repeat(data,w,h){
 const m=new T.DataTexture(data,w,h)
 m.wrapS=m.wrapT=T.RepeatWrapping
 m.magFilter=T.LinearFilter
 m.minFilter=T.LinearMipmapLinearFilter
 m.generateMipmaps=m.needsUpdate=true
 return m
}
// Three scales of tileable value noise, shared by the entire valley.
function weather(r){
 let grid=Float32Array.from({length:65536},()=>r()-.5)
 let bytes=new Uint8Array(65536*4)
 function sample(x,y,s){
  let u=Math.floor(x),v=Math.floor(y)
  x-=u;y-=v;x*=x*(3-2*x);y*=y*(3-2*y)
  const i=(a,b)=>grid[(b&s)*256+(a&s)]
  return mix(mix(i(u,v),i(u+1,v),x),mix(i(u,v+1),i(u+1,v+1),x),y)
 }
 for(let j=0;j<65536;j++){
  let a=s=>sample((j%256)/s,(j>>8)/s,256/s-1)
  let f=a(4)*.65+a(2)*.35
  bytes[4*j]=255*sat(.5+.77*a(32)+.39*a(16)+.22*a(8)+.16*f)
  bytes[4*j+1]=255*sat(.5+.85*a(8)+.58*f)
  bytes[4*j+2]=255*sat(.5+.75*f+.65*grid[j])
  bytes[4*j+3]=255
 }
 return repeat(bytes,256,256)
}
// A continuous skydome fresco. Composite illuminated lobes from back to front.
function cumulus(r){
 let w=4096,h=448,p=new Uint8Array(w*h*4)
 function puff(x,y,radius,aspect,fade){
  let a=radius*aspect
  for(let j=Math.max(0,Math.floor(y-a));j<=Math.min(y+a,h-1);j++)
   for(let i=Math.floor(x-radius);i<=x+radius;i++){
    let v=(j-y)/a,u=(i-x)/radius,b=1-v*v-u*u
    if(b<0)continue
    let k=((i&w-1)+j*w)*4
    let m=Math.sqrt(b),l=sat(.43+.49*v-.31*u+.23*m+.19*v*v)
    let alpha=sat(m*3.1)*fade
    p[k]=mix(p[k],l*255,alpha)
    p[k+1]=mix(p[k+1],255*sat(.9-m+.3*v-.27*u),alpha)
    p[k+3]+=alpha*(255-p[k+3])
   }
 }
 function bank(x,y,s){
  puff(x,y,s*1.6,.19,.7)
  for(let j=0;j<46;j++){
   let t=(r()-.5)*2,l=1-Math.abs(t)
   let R=s*(.1+.36*l)*(.37+r())
   puff(x+t*s*1.26,y+s*(.51*l*l*r()+.04)+R*.18,R,.48+r()*.54,.87)
  }
  for(let j=0;j<13;j++)puff(x+(r()-.5)*3*s,y+(r()-.31)*.25*s,s*(.05+r()*.54),.07+r()*.14,.5)
 }
 for(let i=0;i<16;i++)bank(605+175*i+r()*100,90+r()*127,60+r()*105)
 bank(-451,227,106);bank(-263,141,85);bank(-131,116,43)
 bank(200,121,74);bank(367,219,105);bank(541,201,60)
 return repeat(p,w,h)
}
const vertexShader=`
 varying vec3 P;
 void main(){
  P=position;
  gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
 }`
const sky=`
 varying vec3 P;
 uniform sampler2D grain,clouds;
 uniform vec3 sun,zenith,haze,shade,light,flare;
 uniform float t,sunset;
 void main(){
  vec3 v=normalize(P);
  float y=max(v.y,0.),mu=max(dot(v,sun),0.);
  vec3 c=mix(haze*1.24,zenith,smoothstep(.02,.98,pow(y,.65)));
  vec2 st=v.xz/(y+.065)*vec2(.052,.33);
  vec3 w=texture2D(grain,st+.00065*t).rgb;
  float streak=smoothstep(.61,.97,.6*w.r+.34*w.g+.16*w.b);
  c=mix(c,light*1.12,streak*.29*smoothstep(.03,.42,y));
  vec2 q=vec2(atan(v.x,-v.z)*.15915494-t*.00019,asin(y)*1.455);
  if(sunset>.5)q.y=asin(y)*2.46+.045;
  vec3 warp=texture2D(grain,q*vec2(12.,1.45)).rgb-.5;
  vec4 cloud=texture2D(clouds,q+vec2(.002,.019)*(warp.rg+warp.gb*.4));
  float a=smoothstep(.12,.89,cloud.a)*smoothstep(.02,.15,y)*(1.-smoothstep(.54,.67,y));
  vec3 white=mix(.53*haze+.38*shade,1.31*light,cloud.r+.16*warp.g)+cloud.g*flare*.23;
  c=mix(c,white,.94*a);
  c+=flare*(.45*pow(mu,12.)+.7*pow(mu,120.)+1.8*pow(mu,870.)+4.*smoothstep(.9998,.9999,mu));
  if(sunset>.5){
   // Amber horizon, rose-lit cloud shelves and a distinct white-hot disc.
   float angle=length(v-sun);
   float halo=exp(-5.5*angle);
   vec3 dusk=mix(vec3(1.,.416,.097),vec3(.68,.186,.246),smoothstep(.015,.20,y));
   dusk=mix(dusk,zenith,smoothstep(.127,.378,y));
   dusk+=streak*vec3(.22,.119,.116);
   vec3 rose=mix(vec3(.34,.113,.239),vec3(1.25,.43,.319),cloud.r+.15*warp.g);
   rose+=cloud.g*vec3(.64,.34,.115);
   c=mix(dusk,rose,a*(1.-smoothstep(.28,.37,y))*smoothstep(.028,.14,angle));
   c+=vec3(1.,.61,.12)*(.89*halo+1.33*exp(-35.*angle));
   c=mix(c,vec3(1.6,1.31,.93),1.-smoothstep(.023,.025,angle));
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
const lake=`
 varying vec3 P;
 uniform sampler2D grain;
 uniform float t,viaduct,sunset;
 uniform vec3 sun,haze,light,shade,deep,flare;
 void main(){
  vec3 ray=vec3(P.x,0.,P.z)-cameraPosition;
  float d=length(ray);
  vec3 v=ray/d;
  vec2 st=P.xz;
  vec3 a=texture2D(grain,st*.0021+t*vec2(.0004,-.0011)).rgb-.5;
  vec3 b=texture2D(grain,st*vec2(.006,.012)+t*vec2(.001,-.004)+a.rg*.014).rgb-.5;
  vec3 c=texture2D(grain,st*vec2(.013,.039)+vec2(.006,.009)*t+b.r*.026).rgb-.5;
  float chop=.44*b.g+.18*b.b+.54*c.g+.45*c.b;
  vec3 N=normalize(vec3(.09*b.r+.15*c.r+.1*b.g,1.,chop*.33));
  vec3 R=reflect(v,N);
  float glint=max(0.,dot(R,sun));
  float y=-P.y,depth=y+2.*a.g+b.g+chop;
  vec3 col=mix((.36*light+.64*shade)*vec3(.094,.713,.566),deep,smoothstep(.0,26.,depth));
  float streak=smoothstep(.20,.35,chop);
  col*=.95+.29*a.r+.26*b.r+.28*chop;
  float fresnel=pow(clamp(1.+v.y-chop*.19,0.,1.),4.);
  float cliffs=smoothstep(-.12,.105,.168+.077*a.r-R.y);
  vec3 ref=mix(haze,shade*vec3(.068,.213,.241),cliffs);
  col=mix(col,ref,.12+fresnel*.74);
  col+=.105*streak*light*(.42+a.r);
  col+=flare*(.16*pow(glint,14.)+.55*pow(glint,140.)+3.*smoothstep(.993,.999,glint));
  float foam=1.-smoothstep(.38,1.74,depth+1.04*c.r);
  foam+=.47*(1.-smoothstep(.1,.64,abs(depth-2.4-.65*sin(t*1.45+st.x*.33))))*smoothstep(-.18,.19,b.r);
  col=mix(col,light*.86+.11*shade,clamp(foam,0.,1.));
  float gap=st.y-viaduct-st.x*.18;
  // Analytic mirror of the railway arches and their cast shadows.
  float k=gap/(.18*v.x-v.z+.00001);
  float yArch=-v.y*k+chop*14.+b.r*4.;
  float span=abs(mod(.9842*(st.x+v.x*k)+41.+chop*6.,82.)-41.);
  float arch=12.+29.*sqrt(max(0.,1.-span*span/1296.));
  if(k>0.&&yArch<49.&&(yArch>arch||span>36.))
   col=mix(col,vec3(.157,.224,.214)*shade,.38*(1.-smoothstep(170.,550.,k)));
  float pier=41.-abs(mod(.9842*st.x+41.,82.)-41.);
  float edge=max(pier-5.5,abs(gap)-7.);
  col+=light*.33*(1.-smoothstep(.4,2.,edge+chop*3.));
  col*=1.-.37*(1.-smoothstep(6.,10.,abs(gap-58.)));
  vec2 tower=vec2(157.,1370.)-st;
  float reach=dot(tower,v.xz)/max(.01,dot(v.xz,v.xz));
  float h=-reach*v.y+chop*19.;
  float dx=length(tower-reach*v.xz+chop*4.);
  if(h>18.&&h<82.&&dx<8.)
   col=mix(col,light*(mod(h-31.,14.)<7.?vec3(.95,.92,.76):vec3(.89,.085,.046)),.32);

  if(sunset>.5)col+=vec3(1.,.38,.063)*(.18+.84*streak)*pow(glint,55.);
  col=mix(col,haze,1.-exp(-d*.000134));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
export const bridgeZ=896
export function atmosphere(scene){
 const r=random(97)
 const u={grain:{value:weather(r)},clouds:{value:cumulus(r)},sun:{value:new T.Vector3()},t:{value:0},viaduct:{value:bridgeZ}}
 const names=['zenith','haze','light','shade','flare','deep']
 for(let name of names)u[name]={value:new T.Color()}
 u.sunset={value:0}
 const {water,pass}=basin(scene,u)
 const dome=new T.Mesh(new T.BoxGeometry(),new T.ShaderMaterial({
  uniforms:u,vertexShader,fragmentShader:sky,side:T.BackSide,depthWrite:false
 }))
 dome.frustumCulled=false;dome.renderOrder=100
 scene.add(dome,new T.Mesh(water,new T.ShaderMaterial({uniforms:u,
  vertexShader:`
   varying vec3 P;
   void main(){
    P=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(P.x,0.,P.z,1.);
   }`,fragmentShader:lake
 })))
 const fog=scene.fog=new T.FogExp2(0xa7d6ee,.00024)
 function setLight(mode){
  const dusk=mode==='dusk',dawn=mode==='dawn'
  pass(dusk);u.sunset.value=dusk?1:0
  const palette=dusk?
   [0x493e83,0xf69b71,0xffa250,0x8875a1,0xffac43,0x344775]:
   dawn?[0x6652a9,0xfbb8be,0xffbd9f,0xab9cca,0xffaf84,0x25618b]:
   [0x146ad2,0x9dcee8,0xfffbf2,0xe1f1ff,0xffe6ac,0x007e99]
  names.forEach((name,i)=>u[name].value.setHex(palette[i]))
  if(dusk)u.sun.value.set(-.27,.105,-1).normalize()
  else u.sun.value.set(dawn?.37:-.48,dawn?.27:.51,dawn?-.92:-.72).normalize()
  fog.color.copy(u.haze.value)
  fog.density=dusk||dawn?.00032:.00024
  scene.background=fog.color
 }
 setLight('day')
 return {setLight,uniforms:u,update:t=>u.t.value=t}
}
