import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import predator from './assets/ranks/predator.png'
import ssl from './assets/ranks/ssl.png'
import radiant from './assets/ranks/radiant.png'
import unreal from './assets/ranks/unreal.png'
import champion from './assets/ranks/champion.png'
import horns from './assets/ranks/predator.svg'
import wings from './assets/ranks/ssl.svg'
import shards from './assets/ranks/unreal.svg'
import crest from './assets/ranks/champion.svg'
import insignia from './assets/ranks/champion-white.svg'

const badges=[
 [radiant,736,736,368,368,1.96/520],
 [ssl,447,447,223,235,1.96/358],
 [predator,1920,1920,960,957,2.46/1800],
 [unreal,592,588,296,294,1.9/592],
 [champion,500,500,250,250,1.98/423]
]

// Register all relief layers to the same image, including the separate cutouts.
export function buildBadge(index,x,y,z,add,refresh){
 const [src,width,height,cx,cy,scale]=badges[index]
 const map=new T.TextureLoader().load(src,refresh)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const face=new T.MeshBasicMaterial({map})
 function relief(outline,offset,depth,color){
  const shapes=typeof outline==='string'
   ?new SVGLoader().parse(outline).paths.flatMap(p=>p.toShapes())
   :[new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v)))]
  const geometry=new T.ExtrudeGeometry(shapes,{
   depth:depth/scale,curveSegments:6,bevelSegments:3,
   bevelSize:.003/scale,bevelThickness:.005/scale
  })
  const {position,uv}=geometry.attributes
  for(let n=0;n<position.count;n++)uv.setXY(n,position.getX(n)/width,1-position.getY(n)/height)
  geometry.translate(-cx,-cy,-depth/scale)
  geometry.rotateX(Math.PI)
  const rim=new T.MeshPhongMaterial({color,emissive:color,emissiveIntensity:.19,specular:0xddeaff,shininess:48})
  const part=add(geometry,[face,rim],x,y,z+offset)
  part.scale.setScalar(scale)
 }
 switch(index){
  case 0:
   relief([[205,352],[529,352],[529,493],[495,536],[381,536],[367,554],[423,627],[313,627],[205,493]],-.036,.13,0x98eeff)
   relief([[367,108],[527,306],[534,322],[534,347],[526,359],[368,549],[209,359],[201,344],[201,322],[209,306]],0,.13,0x385569)
   relief([[291,294],[367,387],[444,294],[444,389],[367,480],[291,389]],.065,.075,0xf3be57)
   relief([[367,255],[406,302],[367,349],[329,302]],.09,.1,0xffce68)
   break
  case 1:
   relief(wings,0,.145,0xc3cbea)
   relief([[166,230],[180,213],[267,213],[280,230],[223,309]],.065,.08,0x8c48c4)
   break
  case 2:
   relief([[960,210],[1683,933],[960,1656],[237,933]],0,.18,0xb01d2c)
   relief(horns,.068,.14,0xffb5ac)
   break
  case 3:
   relief(shards,0,.155,0x7056df)
   relief([[296,84],[386,301],[296,432],[207,301]],.078,.09,0x62bcff)
   relief([[296,190],[344,297],[296,367],[248,297]],.135,.07,0xbe9dff)
   break
  case 4:
   relief(crest,-.085,.09,0xc93570)
   relief([[129,160],[371,160],[371,445],[306,415],[250,460],[194,415],[129,445]],0,.105,0x9d174e)
   relief([[180,161],[320,161],[320,375],[250,430],[180,375]],.05,.065,0x360927)
   relief(insignia,.076,.096,0xffc9ec)
 }
}
