// Keep the supplied PNGs unchanged. Only the alpha channel defines the silhouette.
const fs = require('node:fs')
const {PNG} = require('pngjs')
const {Potrace} = require('potrace')

function trace(file, output, tolerance) {
 const png = PNG.sync.read(fs.readFileSync(file))
 for (let n=0;n<png.data.length;n+=4) {
  png.data.fill(255-png.data[n+3],n,n+3)
  png.data[n+3]=255
 }
 const tracer = new Potrace({threshold:127,turdSize:16,alphaMax:1,optTolerance:tolerance})
 tracer.loadImage(PNG.sync.write(png), error=>{
  if(error)throw error
  const scale=768/png.width
  const path=tracer.getPathTag('#fff',{x:scale,y:scale})
  fs.writeFileSync(output,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 '+(png.height*scale)+'">'+path+'</svg>\n')
 })
}
trace('White_Logo.png','assets/ods.svg',.5)
trace('Caper_Logo.png','assets/caper.svg',1.2)
trace('RB-TR.png','assets/ods-symbol.svg',.85)
