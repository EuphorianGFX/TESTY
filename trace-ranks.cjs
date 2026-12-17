// Make extrusion paths in source pixel coordinates, preserving the original PNGs for UV mapping.
const {PNG}=require('pngjs')
const {Potrace}=require('potrace')
const fs=require('node:fs')
const dir='assets/ranks/'
function trace(id,mask,tolerance=.45){
 const image=PNG.sync.read(fs.readFileSync(dir+id.split('-')[0]+'.png'))
 const {data}=image
 for(let i=0;i<data.length;i+=4){
  const on=mask(...data.subarray(i,i+4))
  data.fill(on?0:255,i,i+3)
  data[i+3]=255
 }
 const tracer=new Potrace({threshold:127,turdSize:18,optTolerance:tolerance})
 tracer.loadImage(PNG.sync.write(image),error=>{
  if(error)throw error
  fs.writeFileSync(dir+id+'.svg','<svg xmlns="http://www.w3.org/2000/svg">'+tracer.getPathTag('#fff')+'</svg>')
 })
}
trace('predator',(r,g,b)=>g>181&&b>165,.85)
trace('ssl',(r,g,b)=>Math.max(r,g,b)>100)
trace('unreal',(r,g,b,a)=>a>90)
trace('champion',(r,g,b)=>r>79)
trace('champion-white',(r,g,b)=>g>225&&b>225)
