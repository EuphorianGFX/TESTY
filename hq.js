import * as T from 'three'
import {buildSkyline} from './skyline.js'
import {rankGallery} from './ranks.js'
import {furnishings} from './furniture.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import logo from './assets/ods.svg'
import caper from './assets/caper.svg'
import symbol from './assets/ods-symbol.svg'

export function buildHQ(host){
 const theme=getComputedStyle(document.documentElement)
 const pink=theme.getPropertyValue('--pink').trim(),blue=theme.getPropertyValue('--blue').trim()
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 host.append(renderer.domElement)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.05,140)
 scene.background=new T.Color(0x100e37)
 scene.fog=new T.FogExp2(0x111d39,.021)
 scene.add(new T.HemisphereLight(0xc4d8ff,0x34384a,1.2))
 const lights=[pink,blue,0xf4f7ff,pink].map((c,i)=>{
  const l=new T.PointLight(c,[38,65,68,25][i],13,2);scene.add(l);return l
 })
 let group,seed=192
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const plain=color=>new T.MeshBasicMaterial({color})
 const paint=(color,specular=0x454160)=>new T.MeshPhongMaterial({color,specular,shininess:35})
 const ink=paint(0x141423),steel=paint(0x383952),silver=paint(0xb8c5ee,0xffffff),velvet=paint(0x441437,0x161330),magenta=plain(pink),azure=plain(blue),white=plain(0xf5faff),black=plain(0x070715)
 const add=(geo,m,x,y,z)=>{const a=new T.Mesh(geo,m);a.position.set(x,y,z);group.add(a);return a}
 const box=(x,y,z,w,h,d,m,r=0)=>add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const cyl=(x,y,z,r,b,h,m)=>add(new T.CylinderGeometry(r,b,h,48),m,x,y,z)
 const ring=(x,y,z,r,t,m)=>{const a=add(new T.TorusGeometry(r,t,8,80),m,x,y,z);a.rotation.x=Math.PI/2;return a}
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.13,.55],[.4,.14],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const halo=new T.CanvasTexture(cv)
 function glow(x,y,z,w,h,color=pink,opacity=.44){
  if(color===pink)opacity*=.58
  const a=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}))
  a.position.set(x,y,z);a.scale.set(w,h,1);group.add(a)
 }

 function plant(x,z){
  cyl(x,.45,z,.39,.29,.89,steel)
  cyl(x,.895,z,.363,.363,.012,soil)
  ring(x,.9,z,.38,.021,silver)
  for(let i=0;i<29;i++){
   const a=i*2.4,r=.1+rand()*.45
   const height=1.96-1.75*r+rand()*.38,reach=r*(2.2+rand()*.55)
   // Keep the shared base below the soil. Fan the blades out above the rim.
   const blade=new T.SphereGeometry(1,8,14)
   const pos=blade.attributes.position
   for(let j=0;j<pos.count;j++){
    const t=(pos.getY(j)+1)/2
    const width=.055+.063*Math.sin(Math.PI*t)
    pos.setXYZ(j,pos.getX(j)*width,height*t,.06+reach*t*t+pos.getZ(j)*.035)
   }
   blade.computeVertexNormals()
   add(blade,i%2?paintLeaf:leafDark,x,.56,z).rotation.y=a
  }
 }
 const paintLeaf=paint(0x29827c),leafDark=paint(0x13505c),soil=paint(0x151019,0x050405)
 function couch(x,z){
  box(x,.28,z,3.8,.36,1.34,ink,.13)
  box(x,.84,z-.51,3.8,1.15,.42,velvet,.16)
  for(let j=-1;j<=1;j++){
   box(x+j*1.13,.56,z+.15,1.11,.32,1,steel,.12)
   box(x+j*1.13,1,z-.25,1.11,.77,.29,steel,.14).rotation.x=-.16
  }
  for(let s of [-1,1])box(x+s*1.86,.62,z,.29,.88,1.38,velvet,.13)
  strip(x,.16,z+.67,3.55,azure)
 }
 // Batch stationary meshes per room so floor changes only draw nearby geometry.
 function batch(){
  const batches=new Map()
  for(const a of [...group.children]){
   if(!a.isMesh||Array.isArray(a.material))continue
   a.updateMatrix()
   const g=a.geometry.index?a.geometry.toNonIndexed():a.geometry
   g.applyMatrix4(a.matrix)
   if(!batches.has(a.material))batches.set(a.material,[])
   batches.get(a.material).push(g);group.remove(a)
  }
  for(const [m,list] of batches)group.add(new T.Mesh(mergeGeometries(list),m))
 }
 const rooms=[],pitch=6.8
 group=new T.Group();scene.add(group)
 const updateSky=buildSkyline({scene,add,box,cyl,ring,glow,plain,pink,blue})
 batch()
 const {lounge,arena}=furnishings({pink,blue,box,cyl,ring,add,strip,ink,steel,black,silver,velvet,white,magenta,azure,paint,getRoom:()=>group})
 const rooftop=5
 for(let i=0;i<=rooftop;i++){
  group=new T.Group();rooms.push(group);group.position.y=i*pitch;scene.add(group)
  box(0,-.31,-.6,23,.58,11.6,ink)
  strip(0,-.19,5.21,23,azure)
  for(let k=-9;k<=9;k++){
   box(k*1.25,.005,-.6,.009,.008,11.5,steel)
   if(k<5&&k>=-5)box(0,.005,k*1.25,23,.008,.009,steel)
  }
  if(i<rooftop){
   box(0,6.15,-.6,23,.14,11.6,ink)
   for(let j=-11;j<=11;j++){
    box(j,6,-.6,.11,.22,11.5,steel)
    if(j%3===0)box(j,5.87,-.6,.055,.026,11.5,j>2?azure:magenta)
   }
   for(let j=-10;j<=10;j+=2)box(j,3,-5.9,.105,6.1,.18,ink)
   for(let j=-5;j<=5;j+=2)box(10,3,j,.22,6,.15,ink)
   box(.6,3,-4.98,10.4,6.1,.58,ink)
   for(let j=-28;j<37;j++)box(j*.16,3,-4.62,.07,6.1,.15,steel)
   for(const x of [-4.6,5.87]){
    box(x,3,-4.5,.25,6.1,.43,ink)
    box(x,3,-4.27,.051,6,.04,x>0?azure:magenta)
    glow(x,3,-4.2,.8,9,x>0?blue:pink)
   }
   strip(.62,5.72,-4.39,10.2)
   strip(.62,.22,-4.39,10.2,azure)
   for(let r of [3.7,3.95,4.8]){
    ring(1.6,5.77,-.6,r,.084,steel)
    ring(1.6,5.7,-.6,r,.035,r===3.95?azure:magenta)
   }
   for(let x of [-7.1,i===2?9.55:8.15]){
    cyl(x,3,-.6,.34,.34,6.1,ink)
    for(let y of [.2,5.6])ring(x,y,-.6,.35,.04,azure)
   }
  }
  if(i===0){
   for(let x of [-2.45,5.42])plant(x,-1.86)
   box(1.55,.15,-1.4,5.32,.24,1.24,black,.09)
   box(1.55,.72,-1.4,5.63,1.04,1.45,steel,.15)
   box(1.55,1.25,-1.4,5.93,.15,1.6,ink,.07)
   strip(1.55,1.15,-.65,5.52)
   strip(1.55,.19,-.71,5.19,azure)
   for(let j=0;j<45;j++)box(j*.07+1.03,.67,-.66,.033,.78,.057,ink)
   for(let x of [-.23,3.25]){
    box(x,1.62,-1.63,.88,.45,.069,ink,.03).rotation.x=.18
    box(x,1.42,-1.64,.07,.25,.08,silver)
   }
   couch(-5,1.5)
  }
  if(i===1){
   lounge()
   plant(5.44,-2.8)
   box(1.55,3.1,-4.16,6.85,3.55,.27,black,.12)
   box(1.55,3.1,-3.99,6.55,3.24,.08,plain(0x101b49))
   for(let j=0;j<16;j++)box(1.55,1.55+j*.067,-3.93,6.53,.012,.02,magenta)
   for(let j=0;j<9;j++)box(1.55+(j-4)*.7,2,-3.91,.018,1.4,.02,azure).rotation.z=(j-4)*.21
   for(let j=0;j<16;j++){
    let dy=j*.13-1
    box(1.55,3.39+dy,-3.86,2*Math.sqrt(1-dy*dy),.092,.05,j<7?magenta:azure)
   }
  }
  if(i===2){
   arena()
   glow(1.4,4.11,-4.32,6.6,4.4,blue,.59)
   for(const s of [-1,1])box(1.4+s*.84,.025,.28,.032,.017,6.15,s===1?azure:magenta)
  }
  if(i===3)rankGallery({add,ring,cyl,ink,plain,glow,refresh:()=>{
   if(rooms[3].visible)renderFrame()
  }})
  if(i===4){
   const x=1.65,z=-1.85
   box(x,.12,z,6.45,.24,2.25,ink,.1)
   box(x,.61,z,5.92,.8,1.86,steel,.09)
   box(x,1.07,z,6.15,.14,2.02,black,.055)
   strip(x,.26,z+.94,5.82,magenta)
   strip(x,1.08,z+1.02,6.05,azure)
   for(const side of [-1,1]){
    plant(x+side*4.28,-2)
    for(let j=0;j<3;j++){
     const u=x+side*(3.12+j*.34)
     box(u,3,-4.12,.055,4.9-j*.84,.08,j===0?azure:magenta)
     glow(u,3,-4,.64,6-j*.9,j===0?blue:pink)
    }
   }
   glow(x,2.7,-3.9,9,6,pink,.68)
  }
  if(i===rooftop){
   for(let j=-10;j<=10;j++)box(j, .65,-5,.07,1.3,.07,steel)
   strip(0,1.32,-5,22,azure)
   for(let j=0;j<3;j++){
    cyl(1.7,.13+j*.25,-2,3.9-j*.4,3.9-j*.4,.25,ink)
    ring(1.7,.23+j*.25,-2,3.9-j*.4,.036,j===2?azure:magenta)
   }
   for(let x of [-3.2,6.65])plant(x,-1)
  }
  if(i===0||i===rooftop)glow(1.65,i===0?3.35:1.46,-4.11,10,5,pink,.66)
  batch()
 }
 // Work in vector coordinates until the bevels and curved sidewalls are complete.
 function sculpture(svg,depth,bevel){
  const {paths}=new SVGLoader().parse(svg)
  const shapes=paths.flatMap(path=>path.toShapes())
  const raw=new T.ExtrudeGeometry(shapes,{
   depth,curveSegments:18,bevelEnabled:true,bevelSegments:5,
   bevelSize:bevel,bevelThickness:bevel
  })
  raw.rotateX(Math.PI)
  raw.center()
  // Average normals across rounded edges, keeping intentional sharp corners.
  const geo=toCreasedNormals(raw,Math.PI/5)
  geo.computeBoundingBox()
  return geo
 }
 const odsGeo=sculpture(logo,22,1.6)
 for(const i of [0,rooftop]){
  group=rooms[i]
  const wordmark=add(odsGeo,[white,silver],1.65,i===0?3.39:1.46,i===0?-4.18:-1.33)
  wordmark.scale.setScalar(.01)
 }
 const caperGeo=sculpture(caper,52,.95)
 const scale=5.26/(2*caperGeo.boundingBox.max.x)
 group=rooms[4]
 const sign=add(caperGeo,[white,silver],1.65,1.14-caperGeo.boundingBox.min.y*scale,-1.85)
 sign.scale.setScalar(scale)
 // Local coordinates keep the colour sweep attached to the extruded wall sign.
 const emblem=sculpture(symbol,34,2)
 const phase={value:0}
 const chroma=new T.ShaderMaterial({
  uniforms:{phase,fromColor:{value:new T.Color(pink)},toColor:{value:new T.Color(blue)}},
  vertexShader:`
   varying float sweep;
   void main(){
    sweep=(position.x+.22*position.y)/1570.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying float sweep;
   uniform float phase;
   uniform vec3 fromColor, toColor;
   void main(){
    float t=.5+.5*cos(6.2831853*(sweep-phase));
    vec3 color=mix(fromColor,toColor,t);

    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 group=rooms[2]
 const badge=add(emblem,[chroma,silver],1.4,4.1,-4.21)
 badge.scale.setScalar(1.24/emblem.boundingBox.max.y)
 const mirror=new Reflector(new T.PlaneGeometry(23,11.6),{textureWidth:640,textureHeight:360,multisample:0,color:0x686592,clipBias:.002})
 mirror.rotation.x=-Math.PI/2
 mirror.material.fragmentShader=mirror.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 p=vUv.xy/vUv.w;
 vec4 base=vec4(0.);
 for(int n=-3;n<=3;n++){base+=texture2D(tDiffuse,p+vec2(0.,float(n)*.003));}
 base=base/7.+vec4(.008,.008,.026,0.);`)
 scene.add(mirror)
 const marks=[[1.65,.96,-.62],[1.55,2.29,-3.84],[1.4,2.12,-2.92],[.7,1.14,-.05],[1.65,.65,-.89],[1.65,.8,-.9]]
 const marker=new T.Vector3()
 function resize(w,h){
  // Supersample standard displays while limiting GPU load on large screens.
  renderer.setPixelRatio(Math.max(1,Math.min(2,Math.max(1.35,devicePixelRatio),Math.sqrt(4000000/(w*h)))))
  renderer.setSize(w,h)
  cam.aspect=w/h
  cam.fov=w/h<.85?Math.min(89,44*h/w):44
  cam.updateProjectionMatrix()
 }
 function render(progress,mouse,orbit,focus){
  const i=Math.round(progress),base=i*pitch,y=progress*pitch
  const compact=cam.aspect<.85
  const lift=Math.sin(progress*Math.PI)**2
  const detail=Math.max(0,Math.min(1,progress,3-progress))
  const hall=Math.max(0,1-Math.abs(progress-3))
  const galleryDistance=Math.max(9.5,5.65/(cam.aspect*Math.tan(cam.fov*Math.PI/360)))
  const arenaView=Math.max(0,1-Math.abs(progress-2))
  const radius=T.MathUtils.lerp(9.3+detail*.52,galleryDistance,hall)+lift*4.8+focus*(hall*1.7-.9+arenaView*1.65)
  const angle=(compact?-.05:-.19)*(1-hall)+(orbit-.48*focus*hall)*(1-.45*hall)+mouse.x*.12+lift*.28-arenaView*focus*.29
  // Pan along the row as the camera turns. The unobstructed tour starts centred.
  const offset=compact?0:Math.min(2.32,cam.aspect*1.36)
  const galleryX=.7-offset*(1-focus)+(orbit-.48*focus)*(compact?2.1:4.8)
  const cx=T.MathUtils.lerp(compact?1.65:-1.17+2.82*focus,galleryX,hall)
  cam.position.set(cx+radius*Math.sin(angle),y+2.25+mouse.y*.42+focus*.59+detail*1.48+arenaView*.92,-1.65+radius*Math.cos(angle))
  cam.lookAt(cx,y+2.53-detail*.38-(compact?3.13*(1-focus):0),-1.65)
  rooms.forEach((g,j)=>g.visible=Math.abs(j-progress)<(compact?1.8:.96))
  mirror.position.set(0,base,-.6)
  lights[0].position.set(-1,y+4,-2.7)
  lights[1].position.set(5.4,y+3.8,-1.3)
  lights[2].position.set(1.7,y+5.4,1.2)
  lights[3].position.set(2,y+.56,1.6)
  renderFrame()
  marker.fromArray(marks[i]);marker.y+=base
  return marker.project(cam)
 }
 function strip(x,y,z,w,m=magenta){
  box(x,y,z,w,.038,.045,m)
  glow(x,y,z+.06,w*1.5,.64,m===azure?blue:pink,.65)
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let animation=0,lastFrame=0,skyStart=null
 function moving(){return !motion.matches&&(rooms[2].visible||rooms[rooftop].visible)}
 function renderFrame(){
  if(rooms[rooftop].visible)skyStart??=performance.now()
  else skyStart=null
  updateSky(skyStart===null?0:(performance.now()-skyStart)/1000,skyStart!==null&&!motion.matches)
  phase.value=motion.matches?.25:(performance.now()%6800)/6800
  renderer.render(scene,cam)
  lastFrame=performance.now()
  if(!animation && moving())animation=requestAnimationFrame(animateScene)
 }
 function animateScene(time){
  animation=0
  if(!moving())return
  if(time-lastFrame>=32)renderFrame()
  else animation=requestAnimationFrame(animateScene)
 }
 motion.addEventListener('change',renderFrame)
 return {resize,render}
}
