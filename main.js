import {buildHQ} from './hq.js'
import symbol from './assets/ods-symbol.svg'
import {gsap} from 'gsap'

const invite = '' // Add the community invite URL here and run npm run build.
const floors = [
 ['Lobby','Reception','Welcome to','ODS HQ','A gaming community for casual nights, competitive matches and everything in between.','Explore HQ','Meet ODS','<p>Pull up a seat. We play Rocket League, Apex Legends and Minecraft, host competitions and hang out between games.</p><p>Head upstairs to find your game or jump straight to the arena.</p>'],
 ['Lounge','Gaming lounge','Squad','Up','Chase a last-second equaliser, drop into the ring or build a world together.','Browse games','Our games','<p><strong>Rocket League</strong><br>Grab a teammate for doubles or get a private match going.</p><p><strong>Apex Legends</strong><br>Pick your legend and drop in with a squad.</p><p><strong>Minecraft</strong><br>Start a survival run or team up on a build.</p>'],
 ['Arena','Esports arena','Game','On','Pick a competition, rally your squad and play for the win. Going solo? Find teammates in the ODS community.','How to enter','Enter a competition','<p>Check the latest event announcement for the game, team size and start time. Follow the sign-up instructions in the post to enter.</p><p>Need teammates? Share the event in the lounge and tell people which role you like to play.</p>'],
 ['Ranks','Competitive play','Every','Rank','Unranked, top tier or somewhere in between? You’re welcome to compete at ODS, even if it’s your first match.','Test your reflexes','Reaction warm-up','<p id="score" aria-live="polite">Warm up before your next match. Wait for blue, then tap as fast as you can.</p><button class="action" id="play">Start test</button>'],
 ['Sponsors','Our sponsor','Caper','Design','Meet the creative team supporting the ODS gaming community.','Meet our sponsor','Caper Design','<p>Caper Design builds websites and games, and creates artwork for both. Its designers work in 2D and 3D, from brand illustrations to models and animations.</p><p>The team also edits photos and videos and helps businesses plan and manage their social media.</p><a class="action" href="https://caperdesign.co.uk/" target="_blank" rel="noopener noreferrer">Visit Caper Design ↗</a>'],
 ['Rooftop','Rooftop','Join the','Crew','Find your next teammate, enter a competition or just stay for the conversation.','Join community','Join ODS',invite ? '<a class="action" href="'+invite+'">Open community invite</a>' : '<p>The community invite will go here. For now, explore the games and try the reaction challenge on floor 04.</p>']
]
const rooftop=floors.length-1
const $=q=>document.querySelector(q)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const intro=$('.intro')
const mark=$('.intro-mark')
mark.style.maskImage='url("data:image/svg+xml,'+encodeURIComponent(symbol)+'")'
mark.classList.add('lit')
// Let the browser paint the emblem before building the room meshes.
requestAnimationFrame(()=>requestAnimationFrame(startHQ))
function startHQ(){
const introStart=performance.now()
const stops=[]
let view
try{
 view=buildHQ($('#world'))
}catch(error){
 console.error(error)
 $('.tourBtn').textContent='3D requires WebGL 2'
 $('.tourBtn').disabled=true
 view={resize(){},render(){return {x:.42,y:.15}}}
}
const look={orbit:0,focus:0}
function go(i){
 stops[i].scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
}
floors.forEach(([name],i)=>{
 const stop=document.createElement('div')
 stop.className='stop'
 document.body.append(stop)
 stops.push(stop)
 for(const area of ['nav','aside']){
  const b=document.createElement('button')
  b.textContent=area==='nav'?name:'0'+(i+1)
  b.setAttribute('aria-label',name)
  b.onclick=()=>go(i)
  $(area).append(b)
 }
})
let active=-1, pointer={x:0,y:0},progress=0
function show(i){
 active=i
 document.body.classList.toggle('gallery',i===3)
 const [,place,a,b,copy,action,hint]=floors[i]
 $('#label').innerHTML='Floor 0'+(i+1)+' <em>/</em> '+place
 $('h1').innerHTML=a+' <span>'+b+'</span>'
 $('#copy').textContent=copy
 $('.cta span').textContent=action
 $('.cta svg').style.transform=i?'rotate(-90deg)':''
 $('.spot').setAttribute('aria-label',hint)
 $('.scroll span').textContent=i===rooftop?'Back to lobby':'Scroll to explore'
 for(const area of ['aside','nav'])Array.from($(area).children).forEach((b,j)=>j===i?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'))
}
function draw(){
 const i=Math.round(progress)
 if(active!==i)show(i)
 const d=progress-i, lift=reduced.matches?0:Math.sin(Math.PI*d)**2
 const point=view.render(reduced.matches?i:progress,pointer,look.orbit,look.focus)
 const opacity=Math.max(0,1-lift*2)
 for(const el of [$('.spot'),$('section')]){
  el.style.opacity=opacity
  el.style.pointerEvents=opacity<.25?'none':'auto'
 }
 $('.spot').style.left=((1+point.x)*innerWidth/2-23)+'px'
 $('.spot').style.top=((1-point.y)*$('main').clientHeight/2-23)+'px'
}
function scroll(){
 // Hold for 20svh on either side of a floor, then travel linearly for 100svh.
 const last=floors.length-1
 const position=Math.max(0,Math.min(last,scrollY*last/stops[last].offsetTop))
 const floor=Math.floor(position)
 const travel=(position-floor)*1.4-.2
 progress=floor+Math.min(1,Math.max(0,travel))
 draw()
}
function size(){
 const w=innerWidth,h=$('main').clientHeight
 view.resize(w,h)
 scroll()
}
size()
// Reveal only after the first rendered frame and the initial fonts are ready.
Promise.all([document.fonts.ready,new Promise(resolve=>requestAnimationFrame(resolve))]).then(()=>{
 const delay=reduced.matches?0:Math.max(850,1800-(performance.now()-introStart))
 setTimeout(()=>{
  intro.classList.add('reveal')
  setTimeout(()=>intro.remove(),reduced.matches?100:650)
 },delay)
})
window.addEventListener('resize',size)
window.addEventListener('scroll',scroll,{passive:true})
let drag
const world=$('#world')
world.onpointerdown=e=>{
 drag={x:e.clientX,start:look.orbit}
 world.setPointerCapture(e.pointerId)
}
world.onlostpointercapture=()=>drag=null
window.addEventListener('pointermove',e=>{
 if(drag){
  look.orbit=Math.max(-.52,Math.min(.94,drag.start+(drag.x-e.clientX)*2.1/innerWidth))
  draw()
 }else if(!reduced.matches&&e.pointerType==='mouse'&&!$('dialog').open){
  gsap.to(pointer,{x:e.clientX/innerWidth-.5,y:.5-e.clientY/innerHeight,duration:.45,overwrite:true,onUpdate:draw})
 }
})
function toggle(){
 const on=document.body.classList.toggle('tour')
 $('.tourBtn').textContent=on?'Exit 3D view':'Explore in 3D'
 gsap.to(look,{focus:on?1:0,orbit:on?.48:0,duration:reduced.matches?0:1,overwrite:true,onUpdate:draw})
}
$('.tourBtn').onclick=toggle
$('.tourBtn').title='Drag horizontally to look around'
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog').open&&document.body.classList.contains('tour'))toggle()
})
$('.brand').onclick=()=>go(0)
$('.scroll').onclick=()=>go((active+1)%floors.length)
$('.join').onclick=()=>openRoom(rooftop)
$('.spot').onclick=()=>openRoom(active)
$('.cta').onclick=()=>active?openRoom(active):go(1)
const modal=$('dialog')
let timer
$('.close').onclick=()=>modal.close()
modal.onclose=()=>clearTimeout(timer)
modal.onclick=e=>{
 const rect=modal.getBoundingClientRect()
 if(e.target===modal && (e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))modal.close()
}
function openRoom(i){
 $('#title').textContent=floors[i][6]
 $('#details').innerHTML=floors[i][7]
 if(i!==3){
 const next=document.createElement('button')
 next.className='action'
 next.textContent=i===rooftop?'Visit lounge':'Next floor'
 next.onclick=()=>{modal.close();go(i===rooftop?1:i+1)}
 if(!$('#details a'))$('#details').append(next)
 }else{
 let state='ready',start
 const play=$('#play')
 play.onclick=()=>{
 if(state==='ready'){
  state='waiting'
  $('#score').textContent='Wait for blue…'
  play.textContent='Wait'
  timer=setTimeout(()=>{
   state='go';play.style.background='var(--blue)';play.textContent='Tap now!'
   start=performance.now()
  },1300+Math.random()*2600)
 }else{
  clearTimeout(timer)
  const ms=Math.round(performance.now()-start)
  $('#score').textContent=state==='waiting'?'Too soon!':ms+' ms • '+(ms<250?'Gold':ms<400?'Silver':'Bronze')+' trophy'
  state='ready';play.textContent='Retry';play.style.background=''
 }
 }
 }
 modal.showModal()
}
let audio
$('.sound').onclick=async()=>{
 if(!audio){
 audio=new AudioContext()
 for(const freq of [110,164.81,220.3,261.63,329.63]){
 const osc=audio.createOscillator(),gain=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain()
 osc.frequency.value=freq;gain.gain.value=.017;lfo.frequency.value=.05+Math.random()*.12;depth.gain.value=.014
 lfo.connect(depth).connect(gain.gain);osc.connect(gain).connect(audio.destination);osc.start();lfo.start()
 }
 }
 const enabled=$('.sound').getAttribute('aria-pressed')==='false'
 await (enabled?audio.resume():audio.suspend())
 $('.sound').setAttribute('aria-pressed',enabled)
 $('.sound span').textContent=enabled?'Sound on':'Sound off'
}
}
