import {listener} from './listener.js'
import {T} from './art.js'
import {build} from './world.js'
export function createView(){
 const canvas=document.getElementById('scene')
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.038,68)
 scene.background=new T.Color(0x071313);scene.fog=new T.FogExp2(0x0d201f,.065)
 const env=build(scene), monster=listener(scene)
 const beam=new T.SpotLight(0xfff4db,0,17,.59,.64,1.6)
 scene.add(beam,beam.target)
 const rt=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={pic:{value:rt.texture},tm:{value:0},fear:{value:0}}
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 v;
 uniform sampler2D pic;
 uniform float tm,fear;
 float hash(vec2 x){vec3 p=fract(vec3(x.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 void main(){
  vec2 p=v-.5,uv=v;
  float q=dot(p,p);
  float rnd=hash(gl_FragCoord.xy+floor(tm*30.));
  uv.x+=fear*.017*(hash(vec2(floor(tm*17.),floor(v.y*56.)))-.5);
  vec2 bleed=p*(.002*q+fear*.015);
  vec3 col=texture2D(pic,uv).rgb;
  col.r=texture2D(pic,uv+bleed).r;col.b=texture2D(pic,uv-bleed).b;
  col*=1.25;
  col=col*(1.+col*.15)/(1.+col*.72);
  col=pow(max(col,vec3(0.)),vec3(.53));
  col*=1.13-smoothstep(.015,.52,q)*.71;
  col+=vec3(-.012,.005,.006)+(.047+fear*.12)*(rnd-.5);
  col=mix(col,vec3(.55,.028,.002),fear*q*1.76);
  gl_FragColor=vec4(col,1.);
 }`})))
 function resize(){
  const w=innerWidth,h=innerHeight,s=Math.min(devicePixelRatio,1.6,Math.sqrt(1790000/(w*h)))
  renderer.setPixelRatio(s);renderer.setSize(w,h,false);rt.setSize(Math.floor(w*s),Math.floor(h*s))
  cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 addEventListener('resize',resize);resize()
 function render(g,menu,t,end=false,lossAge=0){
  if(menu||end){
   cam.fov=cam.aspect<1?62:43
   cam.position.set(.78+.024*Math.sin(t*.31),(cam.aspect<1?1.59:1.69)+.016*Math.cos(t*.51),2.05)
   cam.lookAt(cam.aspect<1?0:-.96,cam.aspect<1?.94:1.355,.03)
   beam.intensity=0
  }else{
   cam.fov=g.tuning?(cam.aspect<1?62:52):cam.aspect<1?83:69
   let a=g.p,m=g.motion/5.1
   cam.position.set(a.x,g.tuning?1.97:1.615+.041*m*Math.sin(g.steps*4.9)+.011*Math.sin(t*1.93),a.z)
   cam.rotation.set(a.pitch,-a.yaw,.012*m*Math.sin(g.steps*2.45),'YXZ')
   beam.position.copy(cam.position);beam.position.y-=.11
   beam.target.position.set(.16,-.098,-5).applyQuaternion(cam.quaternion).add(cam.position)
   beam.intensity=g.lamp?16:0
  }
  cam.updateProjectionMatrix()
  monster(g,cam,t,menu,lossAge)
  env(g,cam.position,t,menu,end||g.tuning)
  uniforms.tm.value=t;uniforms.fear.value=menu?0:g.tuning?g.fear*.61:g.fear
  renderer.setRenderTarget(rt);renderer.render(scene,cam)
  renderer.setRenderTarget(null);renderer.render(pass,ortho)
 }
 return {render,canvas,scene,cam}
}
