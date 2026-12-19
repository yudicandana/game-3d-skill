import * as THREE from './vendor/three.module.min.js';

const pi=Math.PI, tau=2*pi, {sin,cos,sqrt}=Math;
import {paintScheme} from './config.js'
const {body:red,shade:wine,trim:ivory,outline:blue,stripe:gold} = paintScheme
const sides=[-1,1], V=(...p)=>new THREE.Vector3(...p);

function paint(w,h,draw){
  const c=document.createElement('canvas');
  c.width=w; c.height=h;
  const g=c.getContext('2d');
  g.fillStyle=red; g.fillRect(0,0,w,h);
  function stripe(color,...p){
    g.fillStyle=color; g.beginPath();
    for(let i=0;i<p.length;i+=2) g.lineTo(p[i],p[i+1]);
    g.closePath(); g.fill();
  }
  function seam(x,y,w,h){
    const hor=w>h;
    g.fillStyle='#fff7de74'; g.fillRect(x+(!hor)*2,y+hor*2,w,h);
    g.fillStyle='#370a1a91'; g.fillRect(x,y,w,h);
    for(let i=7;i<Math.max(w,h);i+=16)
      g.fillRect(x+(hor?i:-5),y+(hor?-5:i),2,2);
  }
  // Draw the squadron digits as a single, slanted stencil.
  function race(x,y,w,h,s){
    g.save(); g.translate(x,y); g.scale(w*s/200,h/120); g.transform(1,0,-.135,1,0,0);
    g.beginPath();
    const loop=p=>{
      for(let i=0;i<p.length;i+=2)
        g[i?'lineTo':'moveTo'](p[i],p[i+1]);
      g.closePath();
    };
    loop([-93,-36,-72,-59,-24,-59,-5,-40,-5,36,-26,59,-74,59,-93,40]);
    loop([-62,-24,-55,-31,-36,-31,-36,24,-43,31,-62,31]);
    loop([7,-59,96,-59,96,-33,48,59,12,59,62,-30,7,-30]);
    g.lineJoin='round';
    for(const [color,width] of [[ivory,16],[blue,12]]){
      g.strokeStyle=color; g.lineWidth=width; g.stroke();
    }
    g.fillStyle=ivory; g.fill('evenodd'); g.restore();
  }
  draw(g,stripe,seam,race);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=8;
  return map;
}

function wings(tail){
  return paint(tail?1024:2048,512,(g,p,line,num)=>{
    g.scale(g.canvas.width/2000,512/500); g.translate(1000,0);
    for(const s of sides){
      g.save(); g.scale(s,1);
      // Deeper paint near the trailing edge, before applying the graphics.
      const redCoat=g.createLinearGradient(0,0,0,500);
      redCoat.addColorStop(0,paintScheme.wingFront);
      redCoat.addColorStop(.18,paintScheme.wingHighlight);
      redCoat.addColorStop(.64,red);
      redCoat.addColorStop(1,paintScheme.wingBack);
      g.fillStyle=redCoat; g.fillRect(0,0,1000,500);
      // Sunrise fan sweeping back from each wing root.
      p(ivory,90,0,tail?365:212,0,tail?750:439,500,tail?462:308,500);
      p(gold,93,0,tail?259:154,0,tail?398:274,500,tail?330:231,500);
      p(blue,tail?365:212,0,tail?390:229,0,tail?798:462,500,tail?750:439,500);
      p(gold,0,0,1000,0,1000,34,0,12);
      p(blue,734,0,807,0,899,500,797,500);
      p(ivory,756,0,835,0,902,500,820,500);
      p(gold,848,0,869,0,930,500,914,500);
      if(!tail) {
        num(591,251,268,306,s);
        // Recessed fuel filler and locking plate.
        for(const [r,c] of [[17,blue],[13,ivory],[9,wine]]) {
          g.beginPath(); g.arc(286,114,r,0,tau);
          g.fillStyle=c; g.fill();
        }
        line(277,113,18,2);
      }
      for(const x of [168,392,738,931]) line(x,0,1.4,500);
      line(111,65,884,1.6);
      const lo=tail?170:420;
      line(lo,375,917-lo,5); line(lo,375,3,125); line(917,375,3,125);
      if(!tail) line(183,375,236,3);
      for(let x=lo+36;x<910;x+=147) line(x,365,9,27);
      g.restore();
    }
  });
}

function bodyMap(){
  return paint(2048,1024,(g,p,line,num)=>{
    g.translate(0,512);
    for(const s of sides){
      g.save(); g.scale(1,s);
      p(blue,0,0,580,0,300,82,0,92);
      p(blue,50,230,691,145,1550,21,2048,0,2048,194,1430,143,619,221);
      p(ivory,53,230,690,145,1550,21,2048,0,2048,156,1430,120,620,203);
      p(gold,309,243,691,231,1430,154,2048,206,2048,231,1420,174,720,239);
      p(ivory,990,0,2048,0,2048,29,1470,14);
      for(const x of [48,194,266,467,717,997,1450,1739]) line(x,0,2,512);
      for(const y of [116,381,464]) line(0,y,2048,2);
      // Service catches around the cowl.
      for(let y=56;y<500;y+=56){
        g.fillStyle=blue; g.fillRect(210,y,31,8);
        g.fillStyle=ivory; g.fillRect(213,y+1,23,4);
      }
      num(1202,266,288,133,s);
      g.restore();
    }
    // "Morning pass" badge on the spine: sun over a double summit.
    g.translate(1280,0);
    for(const [r,c] of [[89,ivory],[80,blue],[58,gold]]){
      g.beginPath(); g.arc(0,0,r,0,tau);
      g.fillStyle=c; g.fill();
    }
    p(blue,-5,-62,62,-24,62,24,-5,62,-5,52,24,22,-25,-8,19,-32);
    p(ivory,5,-32,-40,-8,12,32,-16,53,6,62,35,32,-18,-8,13,-22);
  });
}

function rudderMap(){
  return paint(1024,512,(g,p,line,num)=>{
    for(const s of sides){
      g.save(); g.translate(512,0); g.scale(s,1);
      p(blue,0,414,512,295,512,401,0,485);
      p(ivory,0,394,512,255,512,353,0,473);
      p(gold,0,475,512,374,512,394,0,496);
      p(blue,0,0,512,0,512,89,0,50);
      p(gold,0,0,512,0,512,75,0,34);
      p(ivory,0,0,512,0,512,34,0,15);
      num(241,225,246,152,s);
      line(384,0,4,506); line(0,110,512,2);
      g.restore();
    }
  });
}

// Rings run longitudinally; each ring has a duplicate vertex at the UV break.
function grid(n,m,at,reverse=false){
  const pos=[],uv=[],colors=[],idx=[],geo=new THREE.BufferGeometry();
  for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){
    const [x,y,z,u=0,v=0,k=1]=at(i,j);
    pos.push(x,y,z); uv.push(u,v); colors.push(k,k,k);
    if(i<n && j<m){
      const a=i*(m+1)+j,b=a+m+1;
      if(reverse) idx.push(a,b,a+1,b,b+1,a+1);
      else idx.push(a,a+1,b,b,a+1,b+1);
    }
  }
  geo.setIndex(idx);
  for(const [name,a,l] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(a,l));
  geo.computeVertexNormals();
  return geo;
}

// A horizon reflection in the clearcoat, without a cubemap or a second pass.
function lacquer(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
    float sky=smoothstep(-.14,.10,ray.y);
    vec3 haze=mix(vec3(.15,.25,.34),vec3(.98,1.,1.),sky);
    haze=mix(haze,vec3(.31,.60,.91),smoothstep(.1,.65,ray.y));
    float gleam=1.-smoothstep(.01,.105,abs(ray.y-.135));
    outgoingLight+=haze*(.014+.134*rim+.042*gleam)+diffuseColor.rgb*.05;
    #ifdef CABIN_GLASS
      outgoingLight+=haze*(.16*sky+.48*gleam+.51*rim);
      diffuseColor.a=clamp(.34+.18*sky+.26*rim,.28,.82);
    #endif
    #include <opaque_fragment>`);
}

export function createAircraft(){
  const root=new THREE.Group(), colors=new Map();
  function enamel(options){
    const m=new THREE.MeshPhongMaterial({specular:0x646269,shininess:56,...options});
    m.onBeforeCompile=lacquer;
    return m;
  }
  function skin(map){return enamel({map,vertexColors:true})}
  function part(geometry,mat,parent=root,x=0,y=0,z=0){
    if(typeof mat==='string'){
      if(!colors.has(mat)) colors.set(mat,enamel({color:mat}));
      mat=colors.get(mat);
    }
    const a=new THREE.Mesh(geometry,mat);
    a.position.set(x,y,z); parent.add(a);
    return a;
  }
  function group(x,y,z){
    const a=new THREE.Group();
    root.add(a); a.position.set(x,y,z);
    return a;
  }
  function oval(c,x,y,z,w,h,d,parent,segments=16){
    const a=part(new THREE.SphereGeometry(1,segments,segments/2),c,parent,x,y,z);
    a.scale.set(w,h,d); return a;
  }
  function rod(c,r,p,q,parent,b=r){
    const start=V(...p),end=V(...q),dir=end.clone().sub(start);
    const a=part(new THREE.CylinderGeometry(b,r,dir.length(),r>.28?48:10),c,parent);
    a.position.lerpVectors(start,end,.5);
    a.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());
    return a;
  }
  function arc(c,r,path,parent){
    part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),24,r,7),c,parent);
  }
  const steel='#b3bec9', ink='#192334', tire='#23222a';
  const wing=skin(wings(false)),stab=skin(wings(true));
  // Closed, cambered sections. Morph deltas rotate only the hinged aft quarter.
  function foil(s,tail=false,fin=false){
    const n=40,m=36,lo=fin?0:tail?.17:.42,hi=fin?1:.917;
    const span=Array.from({length:n+1},(_,i)=>sin(pi*i/(2*n)));
    if(!fin) span.push(lo-.003,lo,hi,hi+.003);
    span.sort((a,b)=>a-b);
    const deltas=[];
    const mesh=grid(span.length-1,m,(i,j)=>{
      const f=span[i],t=(1+cos(tau*j/m))/2;
      const chord=fin?(2.78-1.69*f)*sqrt(1-f**10):
        (tail?1.63-.34*f:3.43-.67*f)*sqrt(1-f*f);
      const center=fin?4.08+.67*f:tail?4.01+.29*f:-.06+.32*f*f;
      const z=center+(t-.5)*chord;
      const h=(.2969*sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4)*
        (tail?.50:.705)*chord*(j<m/2?-1:1);
      const x=fin?h:s*f*(tail?2.34:6);
      const fillet=.168*Math.exp(-((f-.092)**2)/.0027)*sin(pi*t)**.65;
      const y=fin?.17+1.68*f:tail?.197+.079*f+h:
        -.27+.56*f+h+fillet+(.026-.058*t+.09*t*(1-t))*chord;
      const d=f>=lo && f<=hi && t>.75?(t-.75)*chord:0;
      deltas.push(fin?.41*d:0,fin?0:.41*d,0);
      const occlusion=(1-(tail?.39:.55)*Math.exp(-((f-(tail?.1:.12))**2)/.005))
        *(j<m/2?.82:1)*(t>.75?.90:1);
      return [x,y,z,fin?.5+(j<m/2?1:-1)*t/2:.5+s*f/2,fin?f:1-t,occlusion];
    },s<0 || fin);
    const delta=new THREE.Float32BufferAttribute(deltas,3);
    // Compute the deflected normals once; the GPU blends both every frame.
    const p=mesh.attributes.position, rest=mesh.attributes.normal.clone();
    const bent=p.clone();
    for(let i=0;i<p.array.length;i++) bent.array[i]+=delta.array[i];
    mesh.setAttribute('position',bent); mesh.computeVertexNormals();
    const norm=mesh.attributes.normal;
    for(let i=0;i<norm.array.length;i++) norm.array[i]-=rest.array[i];
    mesh.setAttribute('position',p); mesh.setAttribute('normal',rest);
    mesh.morphTargetsRelative=true;
    mesh.morphAttributes.position=[delta]; mesh.morphAttributes.normal=[norm];
    return part(mesh,fin?skin(rudderMap()):tail?stab:wing).morphTargetInfluences;
  }
  const ailerons=sides.map(s=>foil(s)),elevators=sides.map(s=>foil(s,true));
  const rudder=foil(1,true,true);

  // Radial cowl, pinched waist and tapered turtledeck. [station, beam, rise, axis]
  const hull=[
    [-3.04,.56,.56,.066],[-3.015,.69,.69,.066],[-2.93,.789,.78,.065],
    [-2.78,.835,.815,.06],[-2.43,.86,.828,.05],[-2.19,.86,.823,.04],
    [-1.99,.839,.81,.033],[-1.949,.808,.78,.033],[-1.91,.80,.775,.032],
    [-1.57,.793,.769,.028],[-.97,.774,.756,.028],[-.31,.76,.75,.033],
    [.43,.719,.72,.056],[.99,.664,.674,.075],[1.6,.582,.591,.101],
    [2.21,.495,.51,.116],[2.92,.383,.401,.137],[3.81,.244,.277,.16],
    [4.53,.143,.176,.171],[4.94,.083,.104,.17],[5.12,.003,.003,.17]
  ];
  part(grid(hull.length-1,48,(i,j)=>{
    const [z,w,h,y]=hull[i],a=tau*(j/48-.25);
    const lip=Math.exp(-((sin(a)+.18)**2)/.097);
    const k=(.865+.135*sin(a))*(i===7?.46:1)*(z>-1.7&&z<1.65?1-.29*lip:1);
    return [w*cos(a),y+h*sin(a),z,(z+3.04)/8.16,1-j/48,k];
  }),skin(bodyMap()));
  rod(ink,.638,[0,.066,-3.05],[0,.066,-2.99]);
  rod(gold,.648,[0,.066,-3.046],[0,.066,-3.004],root,.732);
  rod(blue,.847,[0,.033,-2.03],[0,.033,-1.955],root,.825);
  rod(ivory,.845,[0,.035,-2.054],[0,.035,-2.029]);
  // Cylinder fins recessed under the rolled front lip of the cowl.
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    rod('#544954',.044,[.35*cos(a),.066+.35*sin(a),-3.044],
      [.592*cos(a),.066+.592*sin(a),-3.047],root,.051);
  }
  part(new THREE.TorusGeometry(.605,.019,6,48),steel,root,0,.066,-3.071);
  // Chin intake and a stack of heat-stained exhausts either side.
  oval(wine,0,-.655,-2.41,.402,.244,.614);
  oval(ink,0,-.666,-2.931,.282,.127,.081);
  for(const s of sides){
    // Landing light recessed into the leading edge.
    oval(ink,s*2.14,.016,-1.474,.212,.083,.075);
    oval(steel,s*2.14,.016,-1.506,.147,.065,.063);
    oval(ivory,s*2.14,.016,-1.526,.104,.055,.056);
    oval(wine,s*.78,-.021,-1.59,.089,.166,.476);
    for(let i=0;i<5;i++){
      const z=-1.923+.153*i,x=s*(.929-.012*i);
      rod('#755045',.081,[x*.838,-.026,z],[x,-.065,z+.125],root,.066);
      rod(ink,.052,[x,-.065,z+.125],[x+s*.01,-.068,z+.135]);
    }
  }

  // Glazing and roll cage built around the same cross-sections.
  const frames=[[-1.24,.18,.16],[-1.04,.34,.434],[-.75,.483,.741],
    [-.516,.531,.852],[-.19,.55,.927],[.16,.55,.929],[.45,.529,.885],
    [.695,.492,.809],[1.054,.4,.603],[1.39,.284,.355],[1.62,.13,.096]];
  const canopy=(i,t)=>{
    const [z,w,h]=frames[i];
    return V(w*cos(t),.534+h*sin(t),z);
  };
  const glass=enamel({color:0x226ca5,transparent:true,opacity:.45,depthWrite:false,
    shininess:105,specular:0xe2f4ff,emissive:0x10374e});
  glass.defines={CABIN_GLASS:1};
  const hood=part(grid(frames.length-1,24,(i,j)=>canopy(i,j*pi/24).toArray()),glass);
  hood.renderOrder=2;
  for(const i of [2,7,9]){
    const pts=Array.from({length:25},(_,j)=>canopy(i,j*pi/24));
    arc(i===9?red:blue,i===7?.051:.035,pts);
    if(i!==9) arc(ivory,.022,pts.map(p=>p.add(V(p.x*.066,(p.y-.534)*.046,0))));
  }
  for(const s of sides){
    arc(red,.067,frames.map(([z,w])=>V(s*w,.541,z)));
    arc(gold,.019,frames.map(([z,w])=>V(s*w,.596,z)));
  }
  oval(blue,0,.566,.125,.546,.272,1.208);
  oval(ink,0,.901,-.602,.429,.152,.124);
  oval('#6e3825',0,.874,.342,.35,.27,.171);
  oval(ink,0,.954,.342,.233,.191,.176);
  oval(blue,0,.88,.12,.331,.212,.244);
  const helmet=enamel({color:0xffce39,emissive:0x944a04});
  oval(helmet,0,1.168,.068,.207,.216,.219);
  oval(blue,0,1.171,.078,.081,.223,.222);
  oval(ink,0,1.158,-.061,.214,.101,.116);
  for(const s of sides){
    oval(ink,s*.184,1.14,.075,.061,.09,.084);
    oval('#59493b',s*.24,.946,.058,.102,.122,.184);
    rod('#624633',.076,[s*.258,.932,.083],[s*.139,.878,-.291]);
    rod(ivory,.032,[s*.195,1.054,.21],[s*.126,.876,-.074]);
  }

  const prop=group(0,.066,-3.204);
  oval(red,0,0,-.108,.377,.377,.533,prop,32);
  rod(ivory,.383,[0,0,-.087],[0,0,.007],prop,.376);
  rod(gold,.318,[0,0,-.411],[0,0,-.354],prop,.342);
  const blades=enamel({map:paint(32,256,(g)=>{
    g.fillStyle=blue; g.fillRect(0,0,32,256);
    g.fillStyle=gold; g.fillRect(0,0,32,32);
    g.fillStyle=ivory; g.fillRect(0,39,32,9);
  }),transparent:true,depthWrite:false});
  const blade=grid(12,12,(i,j)=>{
    const t=i/12,a=tau*j/12;
    const w=.036*(1-t)+.112*sin(pi*t)**.55;
    return [w*cos(a)-.116*t*t,.206+1.351*t,-.044*sin(a)*(1-t**4)+w*cos(a)*(.64-.53*t),j/12,t];
  });
  for(let i=0;i<3;i++) part(blade,blades,prop).rotation.z=i*tau/3;
  const spin=paint(512,512,g=>{
    g.clearRect(0,0,512,512); g.translate(256,256);
    for(let i=0;i<3;i++){
      g.rotate(tau/3);
      for(let j=0;j<40;j++){
        g.rotate(.05236);
        const a=.04+.17*(1-j/40)**2;
        for(const [r,c] of [[226,blue],[237,ivory],[253,gold]]){
          g.globalAlpha=a; g.fillStyle=c; g.beginPath();
          g.arc(0,0,r,-.027,.027);
          g.arc(0,0,r===226?44:r===237?226:237,.027,-.027,true);
          g.fill();
        }
      }
    }
  });
  const disc=part(new THREE.PlaneGeometry(3.15,3.15),
    new THREE.MeshBasicMaterial({map:spin,transparent:true,depthWrite:false,side:THREE.DoubleSide}),prop);
  disc.renderOrder=1;

  // Tricycle undercarriage. Each assembly folds into the wing or the chin bay.
  const legs=[];
  for(const s of [-1,0,1]){
    const y=s?-.226:-.49, r=s?.324:.247, a=r-1.6-y;
    const g=group(1.845*s,y,s?.50:-2.08);
    legs.push(g);
    const x=.104*(s||1);
    rod(steel,.054,[x,0,0],[x,a,0],g);
    rod(blue,.081,[x,.065,0],[x,a*.51,0],g);
    rod(steel,.037,[x,0,.36],[x,.64*a,.01],g);
    rod(red,.053,[x,-.12,.014],[x,.57*a,.06],g);
    oval(ivory,x*1.36,.38*a,0,.035,-.48*a,.214,g);
    oval(red,x*1.53,.41*a,0,.033,-.44*a,.131,g);
    part(new THREE.TorusGeometry(.73*r,.27*r,10,28),tire,g,0,a,0).rotation.y=pi/2;
    rod(steel,.49*r,[-.079,a,0],[.079,a,0],g);
    rod(blue,.324*r,[-.083,a,0],[.083,a,0],g);
    rod(gold,.151*r,[-.095,a,0],[.095,a,0],g);
  }

  const glow=paint(64,64,g=>{
    g.clearRect(0,0,64,64);
    const grad=g.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'white'); grad.addColorStop(.32,'#ffffff59');
    grad.addColorStop(1,'#ffffff00'); g.fillStyle=grad; g.fillRect(0,0,64,64);
  });
  const lights=[];
  for(const s of [-1,0,1]){
    const color=s===1?0x30ffaf:s?0xff3721:0xfff4cb;
    const x=5.938*s,y=s?.294:.242,z=s?.156:5.461;
    if(s) oval(blue,x,y,z,.058,.063,.189);
    const lens=oval(new THREE.MeshBasicMaterial({color}),x,y+.017,z,.062,.059,.113);
    const lamp=new THREE.Sprite(new THREE.SpriteMaterial({
      color,blending:THREE.AdditiveBlending,depthWrite:false,map:glow
    }));
    lamp.position.set(x,y+.045,z+.068); lamp.scale.setScalar(.48);
    root.add(lamp); lights.push({lens,lamp});
  }

  // Consolidate enamel trim by rigid assembly, retaining the original normals.
  const solid=new Set(colors.values()), trim=enamel({vertexColors:true});
  for(const group of [root,prop,...legs]){
    const points=[],normals=[],tints=[],faces=[];
    for(const m of [...group.children]){
      if(!m.isMesh || !solid.has(m.material)) continue;
      m.updateMatrix();
      const geo=m.geometry.applyMatrix4(m.matrix), p=geo.attributes.position;
      const base=points.length/3,c=m.material.color;
      for(const i of geo.index.array) faces.push(base+i);
      for(let i=0;i<p.count;i++) tints.push(c.r,c.g,c.b);
      points.push(...p.array); normals.push(...geo.attributes.normal.array);
      group.remove(m);
    }
    const geo=new THREE.BufferGeometry();
    for(const [name,array] of [['position',points],['normal',normals],['color',tints]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(array,3));
    geo.setIndex(faces);
    part(geo,trim,group);
  }

  let rpm=850;
  function update(dt,{gear=0,throttle=0,stickX=0,stickY=0,time=0,speed=0,health=100,fuel=100}){
    const down=Math.min(1,Math.max(0,gear));
    for(let i=0;i<3;i++){
      const s=i-1;
      legs[i].visible=down>.045;
      legs[i].rotation.set(s?0:-(1-down)*pi/2,0,-s*(1-down)*pi/2);
      const {lens,lamp}=lights[i];
      lamp.material.opacity=.70+.25*Math.cos(time*4+i);
      if(!s) lens.position.x=lamp.position.x=.202*stickX;
    }
    for(let i=0;i<2;i++){
      ailerons[i][0]=sides[i]*stickX;
      elevators[i][0]=stickY;
    }
    rudder[0]=stickX*.74;
    const target=health>0 && fuel>0 ? 710+throttle*2080 : speed*5;
    rpm+=(target-rpm)*(1-Math.exp(-dt*4.1));
    prop.rotation.z=(prop.rotation.z-rpm*tau*dt/60)%tau;
    const blur=THREE.MathUtils.smoothstep(rpm,170,1100);
    blades.opacity=1-.976*Math.sqrt(blur);
    disc.material.opacity=blur;
    disc.visible=blur>.01;
  }
  update(0,{});
  return {root,update};
}
