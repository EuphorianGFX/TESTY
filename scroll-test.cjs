const { chromium }=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage({viewport:{width:960,height:600},reducedMotion:'no-preference'})
  await page.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await page.waitForSelector('canvas')
  for(const y of [0,210,720,840,950,480,3360,4200]){
   await page.evaluate(y=>scrollTo(0,y),y)
   await page.waitForTimeout(520)
   const [actual,opacity,name]=await page.evaluate(()=>[scrollY,+document.querySelector('section').style.opacity,document.querySelector('h1').innerText])
   console.log(actual,opacity,name)
   assert.equal(actual,y)
   if(y===3360)assert.match(name,/CAPER/)
   if(y===4200)assert.match(name,/CREW/)
   if(y>=720&&y<=950)assert.equal(opacity,1)
   if(y===210)assert.ok(Math.abs(opacity-.588)<.001)
  }
  await page.click('nav button:nth-child(3)')
  await page.waitForTimeout(1600)
  assert.equal(await page.evaluate(()=>scrollY),1680)
 }finally{await browser.close()}
})()
