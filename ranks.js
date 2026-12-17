import * as T from 'three'

import {buildBadge} from './badges.js'
const podiumColors=[0xffce56,0xe5dfff,0xff3832,0xa980ff,0xff2776]
export function rankGallery({add,ring,cyl,ink,plain,glow,refresh}){
 function metal(color){
  return new T.MeshPhongMaterial({color,emissive:color,emissiveIntensity:.27,specular:0xffffff,shininess:45,flatShading:true})
 }
 const dark=metal(0x191932)
 for(const [index,color] of podiumColors.entries()){
  const j=index-2,x=.7+j*2.2,z=-1.1-Math.abs(j)*.42
  const y=j===0?2.82:2.37
  const trim=plain(color),r=j===0?1.06:.92
  cyl(x,.54,z,r,r,1.08,ink)
  cyl(x,1.095,z,r*.89,r*.95,.09,dark)
  for(const h of [.1,1.055])ring(x,h,z,r,.022,trim)
  ring(x,1.152,z,r*.7,.016,trim)
  glow(x,y,z-.24,3.5,3.5,color,.33)
  buildBadge(index,x,y,z,add,refresh)
 }
}
