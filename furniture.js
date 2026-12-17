import * as T from 'three'

// Draw the graphics at full resolution once, then let the GPU sample them at each viewing angle.
function displayTexture(accent,arcade,cyan,player){
 const canvas=document.createElement('canvas')
 canvas.width=1920;canvas.height=1080
 const c=canvas.getContext('2d')
 const tone=cyan?'#0c429e':'#920471'
 const sky=c.createLinearGradient(0,0,0,1080)
 sky.addColorStop(0,'#060724');sky.addColorStop(.56,tone);sky.addColorStop(1,'#08052e')
 c.fillStyle=sky;c.fillRect(0,0,1920,1080)
 for(let n=1;n<330;n++){
  c.fillStyle=n%2?accent:'white'
  c.fillRect(n*329%1920,n*n*13%580,n%4+1,n%4+1)
 }
 c.fillStyle=accent;c.shadowColor=accent;c.shadowBlur=65
 c.beginPath();c.arc(960,505,295,0,Math.PI*2);c.fill();c.shadowBlur=0
 for(let j=0;j<3;j++){
  c.beginPath();c.moveTo(0,1080)
  for(let x=0;x<=1920;x+=24){
   const y=665+j*115-Math.abs(x-960)*.37+Math.sin(x*.016+j*5)*46+Math.sin(x*.061+j)*19
   c.lineTo(x,y)
  }
  c.lineTo(1920,1080);c.fillStyle=['#342375','#1e1456','#0b0933'][j];c.fill()
  c.strokeStyle=accent;c.lineWidth=4;c.stroke()
 }
 c.fillStyle='#090927';c.fillRect(0,769,1920,311)
 c.strokeStyle=tone
 for(let i=-16;i<=16;i++){
  c.beginPath();c.moveTo(960+i*59,769);c.lineTo(960+i*217,1080);c.stroke()
 }
 c.fillStyle=accent
 for(let i=0;i<10;i++)c.fillRect(0,769+i*i*3.7,1920,3)
 c.textAlign='center';c.font='italic 1000 220px Arial';c.fillStyle='white'
 c.shadowColor='#030111';c.shadowBlur=35
 if(arcade){
  c.fillText(cyan?'ORBIT':'RUSH',960,655)
 }else{
  // Centre the visible letters, including italic overhangs and descenders.
  const m=c.measureText(player)
  const x=(canvas.width+m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2
  const y=(canvas.height+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
  c.fillText(player,x,y,1780)
 }
 c.font='bold 54px monospace';c.fillText(arcade?'PRESS START':'PLAYER  //  READY',960,926)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
}

export function furnishings({pink,blue,box,cyl,ring,add,strip,ink,steel,black,silver,velvet,white,magenta,azure,paint,getRoom}){
 const rubber=paint(0x101023,0x12121a),fabric=paint(0x48446a,0x171720)
 function screen(x,y,z,w,team,arcade=false,player){
  const material=displayTexture(team===azure?blue:pink,arcade,team===azure,player)
  add(new T.PlaneGeometry(w,w*9/16),material,x,y,z)
 }
 // Apply local poses before the room's meshes are merged by material.
 function place(x,y,z,yaw,model){
  const room=getRoom(),start=room.children.length
  model()
  const matrix=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
  for(const obj of room.children.slice(start))obj.applyMatrix4(matrix)
 }
 function pipe(points,r,m){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  add(new T.TubeGeometry(path,32,r,9),m,0,0,0)
 }
 function arcade(team){
  box(0,.85,0,1.25,1.65,1.1,ink,.07)
  box(0,2.24,-.18,1.32,1.55,.86,black,.075)
  box(0,2.33,.27,1.23,.76,.09,steel,.04)
  screen(0,2.33,.32,1.15,team,true)
  box(0,3.02,-.05,1.41,.39,1.19,ink,.07)
  box(0,3.03,.56,1.22,.19,.025,team)
  box(0,1.65,.29,1.43,.22,1.11,steel,.05)
  box(0,1.55,.84,1.38,.035,.032,team)
  for(const s of [-1,1]){
   box(.625*s,.86,.55,.035,1.31,.03,team)
   box(.66*s,2.29,.255,.04,1.12,.04,team)
   cyl(.31*s,1.86,.55,.025,.025,.23,silver)
   add(new T.SphereGeometry(.065,16,12),team,.31*s,1.99,.55)
   for(let j=0;j<2;j++)cyl(.31*s+.14,1.78,.51+j*.14,.05,.05,.048,j?white:team)
  }
  box(0,1.07,.57,.38,.46,.08,black,.035)
  for(const s of [-1,1])box(.084*s,1.1,.618,.04,.11,.02,team)
  box(0,.17,.55,1.15,.08,.035,team)
 }
 function pad(team){
  box(0,.075,0,.54,.13,.28,silver,.065)
  for(const s of [-1,1]){
   box(.218*s,.073,.085,.16,.14,.39,silver,.067).rotation.y=s*.29
   cyl(.105*s,.16,.06,.044,.044,.05,black)
  }
  for(const a of [0,Math.PI/2])box(-.192,.152,-.052,.107,.02,.034,black).rotation.y=a
  for(let j=0;j<4;j++)cyl(.197+.045*Math.cos(j*1.57),.154,-.052+.045*Math.sin(j*1.57),.017,.017,.023,j%2?team:ink)
 }
 function lounge(){
  place(-2.89,0,-2.65,.29,()=>arcade(magenta))
  place(-4.4,0,-2.19,.29,()=>arcade(azure))
  // Media cabinet, speakers and game cases.
  box(1.5,.54,-3.66,5.7,.92,1.02,ink,.06)
  box(1.5,.59,-3.14,5.48,.56,.035,black)
  strip(1.5,.96,-3.14,5.56,azure)
  for(let i=0;i<18;i++)box(-.97+i*.08,.55,-3.09,.066,.45,.21,[steel,magenta,fabric,azure,ink][i%5])
  for(let i=0;i<2;i++)box(1.59,.4+i*.18,-3.1,1.33,.13,.29,i?silver:steel,.032)
  for(const x of [3,3.48,3.96])box(x,.57,-3.1,.42,.48,.38,steel,.04)
  for(const x of [-1.12,4.12]){
   box(x,1.39,-3.62,.48,.78,.48,black,.047)
   for(const y of [1.24,1.56])ring(x,y,-3.368,.117,.018,azure).rotation.x=0
  }
  box(1.22,.038,-.64,6.2,.05,4.45,rubber,.02)
  for(const s of [-1,1]){
   box(1.22,.067,-.64+2.1*s,5.92,.006,.022,fabric)
   box(1.22+2.95*s,.067,-.64,.022,.006,4.22,fabric)
  }
  place(3.58,.06,-.47,-1.32,()=>{
   box(0,.31,0,3.9,.41,1.41,ink,.14)
   box(0,1,-.57,3.94,1.42,.39,velvet,.17)
   for(let j=-1;j<=1;j++){
    box(j*1.13,.62,.14,1.11,.34,1.14,fabric,.13)
    box(j*1.13,1.19,-.27,1.11,.94,.31,fabric,.14).rotation.x=-.17
   }
   for(const s of [-1,1]){
    box(1.85*s,.69,0,.32,1,1.44,velvet,.14)
    box(1.36*s,1.12,.14,.62,.64,.27,s===1?velvet:steel,.13).rotation.set(-.25,-s*.48,s*.3)
   }
   box(0,.23,.72,3.48,.035,.035,azure)
  })
  // Low table, two gamepads and drinks.
  cyl(.99,.38,-.72,.81,.95,.61,ink)
  ring(.99,.61,-.72,.85,.028,magenta)
  cyl(.99,.74,-.72,1.1,1.1,.13,steel)
  place(.54,.81,-.44,-.47,()=>pad(azure))
  place(1.45,.81,-.82,.53,()=>pad(magenta))
  for(const x of [.6,.95]){
   cyl(x,1.02,-1.23,.106,.103,.42,x>.7?velvet:silver)
   ring(x,1.23,-1.23,.099,.009,silver)
   ring(x,1,-1.23,.105,.019,x>.7?magenta:azure)
  }
  for(const [x,z] of [[-1.09,.17],[-.44,1.22]]){
   cyl(x,.3,z,.49,.48,.48,velvet)
   cyl(x,.59,z,.46,.51,.16,fabric)
   ring(x,.52,z,.496,.014,silver)
  }
 }
 function chair(team){
  cyl(0,.44,0,.072,.086,.67,steel)
  for(let j=0;j<5;j++)place(0,0,0,j*Math.PI*.4,()=>{
   box(0,.184,.275,.077,.075,.56,steel).rotation.x=.17
   cyl(0,.083,.511,.078,.078,.089,black).rotation.z=Math.PI/2
  })
  box(0,.75,0,1.04,.22,.92,ink,.097)
  box(0,.887,.06,.86,.142,.79,fabric,.066)
  box(0,1.62,-.42,.9,1.74,.27,rubber,.131).rotation.x=-.105
  box(0,1.62,-.275,.61,1.3,.138,steel,.067).rotation.x=-.105
  box(0,2.35,-.362,.72,.41,.28,ink,.119)
  box(0,2.24,-.193,.61,.22,.16,fabric,.078)
  box(0,1.18,-.106,.62,.34,.27,ink,.125)
  for(let j=0;j<3;j++)box((j-1)*.094,2.24,-.11,.052,.095,.014,team).rotation.z=-.42
  for(const s of [-1,1]){
   box(.52*s,1.12,.071,.059,.45,.1,steel)
   box(.52*s,1.35,.054,.165,.085,.51,ink,.036)
   box(.465*s,.91,.04,.174,.24,.83,ink,.084)
   box(.392*s,1.51,-.196,.218,1.13,.35,ink,.102).rotation.x=-.12
   box(.44*s,1.96,-.263,.256,.53,.34,ink,.123).rotation.z=s*.41
   pipe([[.46*s,.91,.4],[.452*s,1.015,.03],[.41*s,1.33,-.003],[.42*s,1.73,-.06],[.5*s,1.99,-.09],[.36*s,2.21,-.217],[.29*s,2.466,-.225]],.018,team)
   box(.166*s,2.025,-.17,.19,.105,.045,black,.022).rotation.z=.18*s
  }
 }
 function station(team,side,player){
  const towerX=side*.628
  box(towerX,.544,-.056,.43,1.02,.83,ink,.034)
  box(towerX,.55,.366,.384,.963,.026,black,.012)
  for(const y of [.332,.713]){
   ring(towerX,y,.392,.146,.013,team).rotation.x=0
   ring(towerX,y,.39,.117,.01,steel).rotation.x=0
   for(let j=0;j<4;j++)box(towerX,y,.39,.207,.024,.012,steel).rotation.z=j*Math.PI/4
  }
  box(towerX,.954,.389,.19,.019,.014,team)
  box(0,1.24,0,2.17,.14,1.24,ink,.049)
  box(0,1.2,.622,2.11,.027,.022,team)
  for(const s of [-1,1]){
   box(s*.926,.62,0,.091,1.2,.84,steel)
   box(s*.926,.64,.43,.044,1.06,.025,team)
   box(s*.926,.07,0,.16,.12,1.01,black,.029)
   box(.21*s,1.334,-.159,.062,.045,.58,steel,.016).rotation.y=.8*s
  }
  box(0,1.56,-.37,.114,.54,.104,steel,.029)
  box(0,2.109,-.31,1.89,1.094,.11,black,.043)
  box(0,2.109,-.38,1.41,.75,.13,steel,.06)
  screen(0,2.12,-.248,1.816,team,false,player)
  box(0,1.584,-.25,.16,.014,.015,team)
  box(.016,1.325,.307,1.6,.019,.52,rubber)
  box(-.144,1.35,.283,.93,.055,.332,ink,.02)
  for(let k=0;k<5;k++){
   box(-.144,1.378,.154+k*.067,.912,.01,.044,steel)
   box(-.144,1.38,.18+k*.067,.91,.005,.005,team)
  }
  const mouse=add(new T.SphereGeometry(1,20,12),steel,.573,1.36,.31)
  mouse.scale.set(.091,.067,.143)
  box(.573,1.427,.295,.018,.012,.055,team)
 }
 function arena(){
  // Left and right pairs, starting at the centre aisle.
  const players=[['Slushyfruit','Strikemonster'],['Euphorian','PixelFox'],['Hazzer278','NovaByte']]
  for(const s of [-1,1]){
   const team=s===1?azure:magenta
   for(let k=0;k<players.length;k++){
    const x=1.4+s*(1.41+k*2.32)
    place(x,0,-2.68+k*.23,-s*.095,()=>station(team,s,players[k][s===-1?0:1]))
    place(x+s*.82,0,-.85+k*.31,-s*(.63+k*.18),()=>chair(team))
   }
  }
 }
 return {lounge,arena}
}
