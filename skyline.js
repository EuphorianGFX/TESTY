import * as T from 'three'

// Keep the skyline independent of the room layout and stable across visits.
export function buildSkyline({scene,add,box,cyl,ring,glow,plain,pink,blue}){
 let seed=741
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const sky=new T.Mesh(new T.SphereGeometry(99,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`
   varying vec3 v;
   void main(){
    v=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 v;
   float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
      mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
   }
   void main(){
    vec3 d=normalize(v);
    vec2 p=vec2(atan(d.x,-d.z),d.y);
    float haze=noise(p*5.)*.55+noise(p*13.)*.25+noise(p*31.)*.13+noise(p*74.)*.07;
    float band=exp(-abs(d.y-.16-.12*sin(p.x*3.)+.2*(haze-.5))*8.);
    float horizon=exp(-abs(d.y+.016)*10.);
    vec3 col=vec3(.002,.003,.019)+vec3(.036,.087,.31)*horizon;
    col+=band*haze*haze*vec3(.065,.13,.43);
    col+=vec3(.095,.002,.042)*horizon*(.5+.5*sin(p.x*9.));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.position.y=36
 sky.renderOrder=-10
 scene.add(sky)
 const stars=[],sizes=[],colors=[]
 for(let i=0;i<12500;i++){
  const a=random()*Math.PI*2,h=random()*.97-.1,r=Math.sqrt(1-h*h)
  stars.push(89*Math.sin(a)*r,36+89*h,-89*Math.cos(a)*r)
  const bright=random()**5
  sizes.push(.75+bright*2.15)
  colors.push(.43+random()*.55,.57+random()*.42,1)
 }
 const skyPoints=new T.BufferGeometry()
 skyPoints.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 skyPoints.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
 skyPoints.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
 const time={value:0}
 const starMaterial=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time},
  vertexShader:`
   attribute float size;
   attribute vec3 tint;
   uniform float time;
   varying vec3 light;
   void main(){
    light=tint*(.5+.5*size)*(.79+.21*sin(time*1.6+position.x*14.));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=size*2.;
   }`,
  fragmentShader:`
   varying vec3 light;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(light,exp(-r*r*35.)+.09*exp(-r*r*9.));
   }`
 })
 scene.add(new T.Points(skyPoints,starMaterial))

 // A tapered luminous trail with a white core, travelling behind the buildings.
 const trail=new T.Mesh(new T.PlaneGeometry(18,1.6),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{power:{value:0}},
  vertexShader:`
   varying vec2 p;
   void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 p;
   uniform float power;
   void main(){
    float dy=abs(p.y-.5);
    float head=length(vec2((p.x-.06)*11.25,dy));
    float fade=pow(1.-p.x,2.)*smoothstep(.045,.06,p.x);
    float beam=exp(-dy*36.)*fade;
    gl_FragColor=vec4(vec3(.37,.65,1.)*(beam*1.7+exp(-head*6.))+vec3(exp(-head*20.)),power);
   }`
 }))
 scene.add(trail)
 function update(seconds,animate){
  time.value=animate?seconds:0
  const cycle=Math.floor(seconds/5.8),t=(seconds%5.8-.8)/1.18
  trail.visible=animate&&t>=0&&t<=1
  if(!trail.visible)return
  const dir=cycle%3===1?-1:1
  const slope=.31+.09*(cycle%4)
  trail.rotation.set(0,0,(dir<0?Math.PI:0)+dir*Math.atan(slope))
  trail.position.set(9+dir*(29-48*t)+8*Math.sin(cycle*4),61-48*t*slope,-62)
  trail.material.uniforms.power.value=Math.min(1,t*5,(1-t)*3.7)
 }

 // Tiled facades keep the window count independent of the mesh count.
 const facades=[]
 for(let i=0;i<8;i++){
  const cv=document.createElement('canvas');cv.width=512;cv.height=1024
  const c=cv.getContext('2d')
  c.fillStyle=['#091025','#0b0c20','#070c1c','#10152d'][i%4]
  c.fillRect(0,0,512,1024)
  const cols=[8,12,6,8][i%4],w=512/cols
  for(let row=0;row<24;row++){
   const base=row*1024/24,lit=random()>.21,main=i%3===1?pink:blue
   for(let j=0;j<cols;j++){
    c.globalAlpha=1
    c.fillStyle='#151e39'
    const px=j*w+5,py=base+7,ww=w*(i%2?.82:.64),hh=i%4===2?11:23
    c.fillRect(px,py,ww,hh)
    if(!lit||random()<.48)continue
    c.fillStyle=random()<.86?main:main===pink?blue:pink
    c.globalAlpha=.32+.68*random()
    c.shadowColor=c.fillStyle;c.shadowBlur=13
    c.fillRect(px,py,ww,hh)
    c.shadowBlur=0
   }
  }
  const map=new T.CanvasTexture(cv)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  facades.push(new T.MeshBasicMaterial({map}))
 }
 const edge=[plain(blue),plain(pink)],roof=plain(0x080c1c)
 function tower(x,z,top,w,kind,style){
  const hue=style%3===1?1:0,trim=edge[hue]
  function block(y,h,width,round=false){
   const geo=round?new T.CylinderGeometry(width/2,width/2,h,32,1,true):new T.BoxGeometry(width,h,width)
   const uv=geo.attributes.uv
   for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*(round?3:1),uv.getY(k)*Math.max(1,Math.round(h/12)))
   add(geo,facades[style],x,y+h/2,z)
   if(round)cyl(x,y+h,z,width*.502,width*.502,.18,roof)
   else box(x,y+h,z,width+.05,.17,width+.05,roof)
  }
  const bottom=-7
  block(bottom,top-bottom,w,kind===1)
  if(kind===0){
   for(let k=0;k<3;k++){
    const width=w*(.79-k*.21)
    block(top,1.36,width)
    box(x,top+1.39,z,width+.04,.09,width+.04,trim)
    top+=1.42
   }
  }else if(kind===1){
   for(let i=0;i<3;i++)ring(x,top-.3-i*.46,z,w*.505,.065,trim)
   cyl(x,top+.31,z,w*.29,w*.37,.6,roof)
  }else if(kind===2){
   for(const s of [-1,1]){
    box(x+s*w*.46,top-5,z+w*.502,.09,12,.09,trim)
    box(x+s*w*.46,top+.55,z,.23,2,w,roof)
   }
   box(x,top+.98,z,w,.24,w,trim)
  }else if(kind===3){
   for(let i=0;i<4;i++){
    const width=w*(1-i*.23)
    box(x+(w-width)/2,top+i*.66+.32,z,width,.66,w,roof)
    box(x+(w-width)/2,top+i*.66+.61,z,width,.06,w+.04,trim)
   }
  }else{
   box(x,top+.4,z,.62*w,.82,w*.62,roof)
   box(x,top-.18,z,w+.05,.08,w+.05,trim)
  }
  if(kind===0||kind===1||kind===4){
   const mast=1.55+random()*2.6
   cyl(x,top+mast/2,z,.035,.12,mast,roof)
   cyl(x,top+mast,z,.07,.07,.18,trim)
   glow(x,top+mast,z+.1,1.6,1.6,hue?pink:blue,.94)
  }
 }
 for(let layer=0;layer<3;layer++){
  const radius=[20,34,50][layer],count=[23,38,53][layer]
  for(let k=0;k<count;k++){
   const a=(k+.29+layer*.34)*Math.PI*2/count
   const height=[19,27,30][layer]+random()*[14,12,13][layer]
   tower(Math.sin(a)*radius,-Math.cos(a)*radius,height,2.55+random()*1.45,(k+layer)%5,Math.floor(random()*8))
  }
 }
 return update
}
