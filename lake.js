const wishes=Object.assign(Object.create(null),{"Renze": null, "Sarah": null, "Kris": null, "Isaiah": null, "Christlee": null, "Leuk": null, "Vincent": null, "Layka": null, "Kassandrah": null, "Renz": null, "Jazmine": null, "Kent": null, "Jetro": null, "Carter": null, "Ram": null, "Airich": null, "Al Gen": null, "Annalisa": null, "Andre": null, "Charles": null, "Daniel John": null, "Denise": null, "Ed": null, "Lance": null, "Jessa": null, "Mojica": null, "Pahilagao": null, "Lowell": null, "Mark": null, "McKirby": null, "Ramona": null, "Xialeemar": null, "Micharl": null, "Jim": null, "Jezu": null, "Jewel": null, "Goon": null});

;(()=>{
 const {url,publishableKey}=window.LAKE_CONFIG||{url:"",publishableKey:""}
 const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&publishableKey.startsWith('sb_publishable_')
 const headers={apikey:publishableKey,'Content-Type':'application/json'}
 let session=null,pending=null,epoch=0
 async function signIn(kind,body){
  const version=epoch
  if(!ready)throw Error('Configure Supabase first.')
  const res=await fetch(url+'/auth/v1/token?grant_type='+kind,{method:'POST',headers,body:JSON.stringify(body)})
  if(!res.ok)throw Error('Check your assigned email and password.')
  const data=await res.json()
  if(version!==epoch)throw Error('Sign-in cancelled.')
  session=data
 }
 function logout(){
  const token=session?.access_token
  session=null;epoch++;pending=null
  if(token)fetch(url+'/auth/v1/logout?scope=local',{method:'POST',headers:{...headers,Authorization:'Bearer '+token}}).catch(()=>{})
 }
 async function request(path,options={}){
  if(!ready)return Response.json({},{status:503})
  const u=new URL(path,'https://lake.invalid'),h=options.headers||{},profile=h['X-Lake-Profile']||''
  const elevated=profile==='Renze1'&&!!session
  if(elevated&&session&&session.expires_at*1000<Date.now()+60000){
   pending??=signIn('refresh_token',{refresh_token:session.refresh_token}).finally(()=>pending=null)
   await pending
  }
  const hd={...headers}
  if(elevated&&session)hd.Authorization='Bearer '+session.access_token
  const res=await fetch(url+'/rest/v1/rpc/midnight_lake',{method:'POST',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(16000):undefined,headers:hd,body:JSON.stringify({
   route:u.pathname.slice(6),profile,device:h['X-Lake-Device']||'',payload:options.body?JSON.parse(options.body):{},clip:u.searchParams.get('voice')
  })})
  if(!res.ok){
   const error=await res.clone().json().catch(()=>({}))
   if(error.code==='PGRST202'||res.status===404)throw Error('Supabase setup missing. Run supabase.sql in SQL Editor, then reload.')
   if(res.status===401)throw Error('Check the Supabase key or sign in again.')
   throw Error('Supabase could not load the lake. Check supabase.sql and the Data API.')
  }
  const result=await res.json()
  return Response.json(result,{status:result.status||200})
 }
 async function timerTicket(){
  if(!session)throw Error('Sign in again as Renze1.')
  if(session.expires_at*1000<Date.now()+60000){
   pending??=signIn('refresh_token',{refresh_token:session.refresh_token}).finally(()=>pending=null)
   await pending
  }
  const r=await fetch(url+'/rest/v1/rpc/wish_timer_ticket',{method:'POST',headers:{...headers,Authorization:'Bearer '+session.access_token},body:'{}',signal:AbortSignal.timeout(9000)})
  if(!r.ok)throw Error('Install scheduler.sql in Supabase once, then sign back in as Renze1.')
  return r.json()
 }
 window.midnightBridge={ready,request,logout,timerTicket,login:(email,password)=>{logout();return signIn('password',{email,password})}}
})()

const $=id=>document.getElementById(id),screenCtx=$('sky').getContext('2d'),pic=new Image(),plate=document.createElement('canvas'),b=plate.getContext('2d'),music=$('music'),rand=Math.random,pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=x=>Math.min(1,Math.max(x,0)),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const originalScene={welcome:'There’s a seat for you on the lake.',title:'The wish board',cloud:100,water:100,tempo:100,palette:'mixed'}
let scene={...originalScene}
function applyScene(value){
 if(!value)return
 scene={...originalScene,...value}
 // Recognize the previous default if it was saved alongside a speed adjustment.
 if(scene.title==='The 1A wish board')scene.title=originalScene.title
 $('welcomeLine').textContent=scene.welcome
 $('boardHeading').textContent=scene.title
}
let c=screenCtx,W,H,M,Y,L,R,t,start=null,last=0,stars=[],shots=[],bursts=[],rockets=[],next=0,muted=false,previous='',target=Date.parse('2027-01-01T00:00:00+08:00'),live=false
// Local, procedural fireworks. The pressure wave follows the light.
let soundscape,fxBus,noiseBed,lastReport=-10
function armAudio(){
 if(muted)return
 try{
  if(!soundscape){
   const AC=window.AudioContext||window.webkitAudioContext
   if(!AC)return
   const a=soundscape=new AC()
   const compressor=a.createDynamicsCompressor()
   compressor.threshold.value=-16;compressor.ratio.value=6
   fxBus=a.createGain();fxBus.connect(compressor);compressor.connect(a.destination)
   noiseBed=a.createBuffer(1,Math.ceil(a.sampleRate*3),a.sampleRate)
   const channel=noiseBed.getChannelData(0)
   for(let i=0;i<channel.length;i++)channel[i]=rand()*2-1
  }
  if(soundscape.state==='suspended')soundscape.resume().catch(()=>{})
  updateBus()
 }catch{}
}
function updateBus(){
 if(!fxBus)return
 const quiet=muted||document.hidden||music.paused||music.volume<.15
 fxBus.gain.setTargetAtTime(quiet?0:.57,soundscape.currentTime,.018)
}
music.addEventListener('play',updateBus)
music.addEventListener('pause',updateBus)
music.addEventListener('volumechange',updateBus)
document.addEventListener('visibilitychange',updateBus)
document.addEventListener('pointerdown',armAudio,{passive:true})
document.addEventListener('keydown',armAudio)
function report(shell){
 const a=soundscape
 if(!a||!fxBus||muted||document.hidden||music.paused||music.volume<.15||a.state!=='running'||a.currentTime-lastReport<.105)return
 lastReport=a.currentTime
 const strength=clamp(shell.size/Math.min(W,H)*5.7),level=.35+.58*strength
 const at=a.currentTime+.11+(1-strength)*.23+rand()*.07
 const pan=a.createStereoPanner?a.createStereoPanner():a.createGain()
 if(pan.pan)pan.pan.value=(shell.x/W-.5)*1.45
 pan.connect(fxBus)
 function hiss(when,duration,frequency,volume,type='lowpass'){
  const n=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain()
  n.buffer=noiseBed;filter.type=type;filter.frequency.value=frequency;filter.Q.value=.62
  gain.gain.setValueAtTime(.0001,when);gain.gain.linearRampToValueAtTime(volume*level,when+.004)
  gain.gain.exponentialRampToValueAtTime(.0001,when+duration)
  n.connect(filter);filter.connect(gain);gain.connect(pan);n.start(when,rand()*.45,duration)
 }
 hiss(at,.24,3100,.74)
 hiss(at+.008,1.52,320+rand()*120,2.25)
 hiss(at+.16,2.28,165,1.67)
 hiss(at+.34,.9,750,.49)
 const bass=a.createOscillator(),env=a.createGain()
 bass.frequency.setValueAtTime(125-strength*24,at)
 bass.frequency.exponentialRampToValueAtTime(39,at+.38)
 env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(.24*level,at+.009)
 env.gain.exponentialRampToValueAtTime(.0001,at+.66)
 bass.connect(env);env.connect(pan);bass.start(at);bass.stop(at+.68)
 const clusters=['crossette','bouquet','crackle','glitter','brocade'].includes(shell.kind)
 for(let k=0;k<(clusters?14:4);k++)hiss(at+.23+rand()*.96,.04+rand()*.1,2300+rand()*3100,.09+rand()*.12,'bandpass')
}
function audio(){if(!muted){armAudio();music.play().catch(()=>{})}}
music.volume=.55
music.onplay=music.onpause=()=>{
 $('statusText').textContent=music.paused?'Sound off':'Sound on'
 $('sound').setAttribute('aria-pressed',String(!music.paused))
}
$('sound').onclick=()=>{muted=!music.paused;if(muted){music.pause();updateBus()}else audio()}
document.addEventListener('pointerdown',ev=>{if(music.paused&&!ev.target.closest('#sound'))audio()},{once:true})
if(!document.fullscreenEnabled)$('full').hidden=true,$('full').style.display='none'
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let shown=-1,realShow=false,meteorAt=1.7,distantAt=.7
// Seconds from the first line. The sky stays in motion between phrases.
const verses=[
 [0,'Welcome to 2027, everyone!'],
 [3.2,'Wherever this year takes us,'],
 [6.6,'I hope we find the courage to begin,'],
 [10.6,'the patience to try again,'],
 [14,'and friends to share the little wins.'],
 [18.1,'Good luck on the journey ahead.'],
 [21.8,'I’m cheering for every one of you.'],
 [25.7,'Happy New Year!']
]
// One passing cloud hides the outgoing line and reveals the next.
const mist=$('mist'),mistCtx=mist.getContext('2d')
let mistIndex=-1
function crossing(el,index,age,left){
 const entering=age<1.12
 const q=entering?age/1.12-1:left/1.12
 if(reduce||q>=1){mist.style.opacity=0;el.style.maskImage='none';return}
 const n=entering?index:index+1
 if(mistIndex!==n){
  mistIndex=n
  const a=mistCtx
  a.clearRect(0,0,800,230)
  a.globalAlpha=.8
  for(let j=0;j<4;j++)a.drawImage(clouds[(n+j)%clouds.length].tile,30+j*55,8+j%2*38,570,175)
  const g=a.createRadialGradient(400,115,0,400,115,360)
  g.addColorStop(0,'#e4d8ff');g.addColorStop(.55,'#c2bfebbb');g.addColorStop(1,'#999bd000')
  a.save();a.translate(0,86.25);a.scale(1,.25);a.fillStyle=g;a.fillRect(0,-250,800,730);a.restore()
 }
 const x=.5-q*.98
 mist.style.transform='translate('+((x-.65)*100/1.3)+'%,-50%)'
 mist.style.opacity=String(.88*clamp((1-Math.abs(q))*2))
 const edge=(x+(entering?-.33:.33))*100
 el.style.maskImage='linear-gradient(90deg,'+(entering?'black':'transparent')+' '+(edge-14)+'%,'+(entering?'transparent':'black')+' '+(edge+14)+'%)'
}
let messageStart=null,verseIndex=-1,hiddenAt=null
let lastVerseAt=0,cleanFinish=false
function clearLake(){
 if(!me||document.querySelector('dialog[open]'))return
 cleanFinish=true
 $('again').hidden=false
 mist.style.opacity=0;$('verse').textContent=''
 $('revealTip').hidden=true
 $('end').className=''
 document.body.className='playing cinema'
 $('end').inert=true
}
function revealLake(){
 if(!document.body.classList.contains('cinema'))return
 document.body.className='playing'
 $('end').inert=false
 $('view').textContent='Full view'
 $('again').hidden=false
}
$('sky').addEventListener('click',revealLake)
// A deliberate tap in the open sky sends one additional shell.
let lastTap=-10
document.addEventListener('click',event=>{
 if(!me||reduce||document.querySelector('dialog[open]')||!event.isTrusted||event.target.closest('button,form,nav,header,dialog'))return
 if(document.body.classList.contains('cinema')||event.target===$('sky')||t-lastTap<.65||!W)return
 const x=event.clientX/innerWidth*W,y=event.clientY/innerHeight*H
 if(y>ridgeAt(x)-H*.03||y<H*.1||x<.05*W||x>.95*W)return
 lastTap=t
 launch(x/W)
 const shot=rockets.at(-1)
 shot.x=x;shot.y=y;shot.size*=.86
})
document.addEventListener('keydown',e=>{if(e.target.tagName!=='BUTTON'&&['Escape','Enter',' '].includes(e.key)&&document.body.classList.contains('cinema')){e.preventDefault();revealLake()}})
function resetMessage(){
 cleanFinish=false;$('revealTip').hidden=true
 messageStart=null;verseIndex=-1;hiddenAt=null
 mist.style.opacity=0;$('verse').textContent='';$('again').hidden=true
}
function showVerse(){
 if(hiddenAt!==null)return
 if(document.querySelector('dialog[open]')){
  if(messageStart!==null)messageStart+=Math.max(0,t-lastVerseAt)
  lastVerseAt=t;return
 }
 lastVerseAt=t
 if(messageStart===null)messageStart=t
 const elapsed=t-messageStart
 let index=0
 while(index+1<verses.length&&elapsed>=verses[index+1][0])index++
 const [at,words]=verses[index],following=verses[index+1],el=$('verse')
 if(index!==verseIndex){
  if(!following&&!reduce&&elapsed-at<.4){
   // Two framing shells and a higher late burst, leaving the words open.
   for(const lane of (economy?[.22,.78]:[.18,.82,.51])){
    launch(lane)
    const shell=rockets.at(-1)
    shell.kind=lane===.51?'brocade':lane<.5?'chrysanthemum':'peony'
    shell.x=W*lane;shell.y=L*(lane===.51?.32:.45)
    shell.size=Math.min(W,H)*(lane===.51?.175:.142)
    shell.s=t-(lane<.5?.47:lane===.51?0:.31)
    if(scene.palette==='mixed')[shell.color,shell.second]=palettes[lane===.51?8:lane<.5?4:0]
   }
   next=(realShow?(Date.now()-target)/1000:t-start)+2.1
  }

  el.textContent=words;el.className=following?'':'final';verseIndex=index
 }
 const fadeIn=clamp((elapsed-at)/.32),fadeOut=following?clamp((following[0]-elapsed)/.32):clamp((Math.max(4,words.length*.105)+at-elapsed)/.9)
 crossing(el,index,elapsed-at,following?following[0]-elapsed:Math.max(4,words.length*.105)+at-elapsed)
 el.style.opacity=reduce?String(Math.min(fadeIn,fadeOut)):'1'
 $('again').hidden=!cleanFinish
 $('revealTip').hidden=true
 if(!following&&!cleanFinish&&elapsed-at>Math.max(4,words.length*.105))clearLake()
}
function begin(seconds=10){
 if(live&&$('letter').open)$('letter').close()
 if(live&&$('list').open)$('list').close()
 resetMessage()
 $('waiting').hidden=true;$('dial').hidden=false;$('back').hidden=live
 $('view').textContent='Hide message'

 start=performance.now()/1000+seconds;document.body.className='';$('view').hidden=true;$('num').textContent=Math.ceil(seconds);$('arc').style.strokeDashoffset=0
 $('end').className='';$('end').inert=true;previous='';burstIndex=0;next=-.94;bursts=[];rockets=[];shots=[];music.currentTime=0;audio()
}
$('again').onclick=()=>{realShow=false;begin()}
$('preview').onclick=()=>{tick();if(!live)begin()}
$('back').onclick=()=>{
 if(live)return
 resetMessage();start=null;rockets=[];bursts=[];shots=[];next=0;previous=''
 $('end').inert=true;$('end').className='';document.body.className=''
 $('view').hidden=true;$('dial').hidden=true;$('back').hidden=true;$('waiting').hidden=false
 tick()
}
function tick(){
 const left=(target-Date.now())/1000,n=Math.max(0,Math.ceil(left))
 if(!live&&left<=10){
  live=true;realShow=left>0
  begin(Math.max(0,left))
 }
 if(n!==shown){
  const values=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60]
  const numbers=values.map(v=>String(v).padStart(2,'0'))
  $('until').innerHTML=n?'Philippine midnight<strong>'+(values[0]?values[0]+'d &nbsp;':'')+numbers.slice(1).join(' : ')+'</strong>':'<strong>Happy New Year!</strong>'
  shown=n
  $('clock').innerHTML=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map((v,i)=>'<b>'+String(v).padStart(2,'0')+'<small>'+['Days','Hrs','Min','Sec'][i]+'</small></b>').join('<i>:</i>')
 }
 return left
}

// Pre-render distant ridges once per resize. The water samples the reflected
// shoreline in moving strips, so each window has a corresponding light below.
const lunar=document.createElement('canvas')
function landscape(){
 let seed=28732
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const wash=(a,y,h,colors)=>{
  const g=b.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  b.fillStyle=g;b.fillRect(0,y,W,h)
 }
 wash(0,0,L,['#070e28','#192454','#494480','#ad759a','#ffcfa7'])
 function haze(x,y,r,col){
  const g=b.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,'transparent')
  b.fillStyle=g;b.fillRect(x-r,y-r,r*2,r*2)
 }
 haze(M,Y,R*3.65,'#ffdfbf9a')
 for(let k=0;k<2200;k++){
  const x=W*rng(),y=L*(.61-.46*x/W+.19*(rng()+rng()-1))
  b.fillStyle='rgba(216,214,255,'+(.1+rng()*.48)+')'
  b.fillRect(x,y,.45+rng(),.65+rng())
 }
 const mountains=[
 [ .69,.61,.72,.64,.72,.69,.77,.64,.75,.8,.78,.76,.66,.56,.64,.48,.6 ],
 [ .72,.74,.78,.74,.79,.82,.84,.8,.84,.87,.83,.84,.78,.76,.73,.65,.6 ],
 [ .7,.8,.83,.81,.85,.9,.89,.93,.89,.91,.94,.91,.89,.88,.81,.78,.71 ],
 [ .8,.86,.89,.94,.92,.96,.975,.975,.99,1,1,.98,.96,.92,.9,.86,.78 ]
 ]
 skyline=[]
 mountains.forEach((profile,j)=>{
  const ys=[]
  b.beginPath();b.moveTo(0,L)
  for(let i=0;i<=512;i++){
   const a=i/512,q=a*16,k=Math.min(15,Math.floor(q)),f=q-k
   const v=profile[k]*(1-f)+profile[k+1]*f+.009*sin(a*160+j)+.004*sin(i*.85)+.008*(rng()-.5)
   const y=Math.min(L,v*L),x=a*W
   ys.push(y);b.lineTo(x,y)
   if(j===0)skyline.push([x,y])
  }
  b.lineTo(W,L);b.closePath()
  const g=b.createLinearGradient(0,L*(.55+.08*j),0,L)
  g.addColorStop(0,['#534e88','#373765','#1c2551','#0b1230'][j])
  g.addColorStop(1,['#e7a9ac','#997da6','#515689','#202956'][j])
  b.fillStyle=g;b.fill()
  if(j>=2){
   b.fillStyle=j===2?'#252c56ab':'#141d40'
   b.beginPath()
   for(let i=0;i<W*.82;i++){
    const x=rng()*W,y=ys[Math.floor(x/W*512)],h=L*(.002+rng()**4*(j===2?.014:.033))
    if(y>L-4)continue
    b.moveTo(x-h*.25,y+1);b.lineTo(x,y-h);b.lineTo(x+h*.22,y+1)
   }
   b.fill()
  }
 })
 for(const [u,spread,n] of [[.13,.09,22],[.34,.08,17],[.51,.034,8],[.748,.064,31],[.91,.092,38]]){
  for(let j=0;j<n;j++){
   const x=(u+spread*(rng()+rng()-1))*W,y=L-(1+rng()**2*L*.019),sz=.6+rng()*H*.0015
   b.fillStyle='#151930';b.fillRect(x-2*sz,y-2*sz,5*sz,L-y+2*sz)
   haze(x,y,sz*6,'#ffb55699')
   b.fillStyle=rng()>.2?'#ffdda1':'#badeff';b.fillRect(x,y,sz,sz*1.2)
  }
 }
 b.save();b.translate(0,L);b.scale(1,-(H-L)/L)
 b.drawImage(plate,0,0,W,L,0,-L,W,L);b.restore()
 wash(0,L,H-L,['#25376560','#121c4a70','#070f2dc0','#040821ed'])
 b.save();b.translate(M,L);b.scale(1,2.9);haze(0,0,R*1.25,'#eed2c355');b.restore()
 for(let i=0;i<4800;i++){
  const f=rng(),x=rng()*W,y=L+f*(H-L)
  b.fillStyle=rng()<.6?'#0007292a':'#bbe1ff16'
  b.fillRect(x,y,W*(.002+f*.053)*rng(),.5+f*1.3)
 }
 // Lunar albedo, cached at full resolution.
 const r=Math.ceil(R)
 lunar.width=lunar.height=2*r
 const a=lunar.getContext('2d')
 a.beginPath();a.arc(r,r,r,0,2*pi);a.clip()
 const g=a.createRadialGradient(.8*r,.65*r,0,r,r,r)
 g.addColorStop(0,'#fffae6');g.addColorStop(.84,'#ffe6bd');g.addColorStop(1,'#fff8dc')
 a.fillStyle=g;a.fillRect(0,0,2*r,2*r)
 for(let j=0;j<35;j++){
  const x=rng()*2*r,y=rng()*2*r,s=r*(.07+.22*rng())
  for(let k=0;k<40;k++){
   a.fillStyle=k%5?'#96617f12':'#ffffec18'
   a.beginPath();a.arc(x+(rng()-.5)*s*2,y+(rng()-.5)*s*2,s*.55*rng(),0,2*pi);a.fill()
  }
 }
 // A second layer of fine type travels with the moon.
 const glyphSize=Math.max(6,Math.round(r/21))
 a.font=glyphSize+'px monospace'
 a.textBaseline='top'
 a.fillStyle='#8b526747'
 for(let y=0;y<2*r;y+=glyphSize)for(let x=0;x<2*r;x+=glyphSize*.64){
  const dim=sin(x/r*9)+sin(y/r*14)+cos((x-y)/r*7)
  a.fillText('  .:;=+*'[Math.floor(clamp(.42+.11*dim+.19*rng())*7)],x,y)
 }

}
let skyline=[]
function ridgeAt(x){
 const i=Math.max(1,Math.ceil(clamp(x/W)*(skyline.length-1)))
 let [a,b]=skyline[i-1],[d,f]=skyline[i]
 return b+(f-b)*clamp((x-a)/(d-a))
}
function setup(){
 let scale=Math.min(Math.max(1.15,devicePixelRatio),economy?2:2.25,Math.sqrt((economy?1350000:3100000)/(innerWidth*innerHeight))),mobile=innerWidth/innerHeight<.9
 W=plate.width=c.canvas.width=Math.round(innerWidth*scale);H=plate.height=c.canvas.height=Math.round(innerHeight*scale)
 let h=mobile?H*.67:Math.max(H*.88,Math.min(H*1.12,W*.51))
 M=W*(mobile?.68:.707);Y=H*(mobile?.207:.363);R=h*(mobile?.116:.14);L=Math.floor(H*(mobile?.54:.594))
 prepareTree();fx.width=W;fx.height=L;rockets=[];bursts=[]
 landscape()
 const d=b.getImageData(0,0,W,H).data,lum=new Float32Array(W*H)
 for(let j=0;j<lum.length;j++){
  const i=j*4;lum[j]=(d[i]*.28+d[i+1]*.53+d[i+2]*.19)/255
 }
 let size=Math.round(Math.max(7,scale*Math.min(8.2,Math.max(5.9,innerHeight/118)))),step=Math.ceil(size*.61)
 b.font=size+'px monospace';b.textBaseline='top'
 const ramp=' .:;~+=ox*%#@'
 b.fillStyle='rgba(1,6,28,.23)';b.fillRect(0,0,W,H)
 for(let yy=0;yy<H;yy+=size)for(let xx=0;xx<W;xx+=step){
 let i=Math.min(H-1,yy+(size>>1))*W+Math.min(W-1,xx+(step>>1))
 let v=lum[i],dx=lum[Math.min(i+step,lum.length-1)]-lum[Math.max(i-step,0)],dy=lum[Math.min(i+W*size,lum.length-1)]-lum[Math.max(i-W*size,0)]
 let edge=Math.abs(dx)+Math.abs(dy),dist=Math.sqrt((xx-M)**2+(yy-Y)**2)/R
 let k=clamp(.035+v*1.19+.068*sin(xx*73+yy*2.46)),glyph=ramp[Math.floor(k*12)]
 if(edge>.15)glyph=Math.abs(dx)>2*Math.abs(dy)?'|':Math.abs(dy)>2*Math.abs(dx)?'-':dx*dy>0?'/':String.fromCharCode(92)
 else if(yy>L)glyph=' .:--~=+*'[Math.floor(k*8)]
 if(glyph===' ')continue
 let warm=dist<1.025||v>.88||(yy>L&&Math.abs(xx-M)<R*.9&&v>.67)
 b.fillStyle=warm?'#fff1cf':v>.72?'#d6ddff':v>.54?'#9bbfff':v>.35?'#799fea':'#85a4e7'
 b.globalAlpha=clamp(.105+.53*v+edge*.39)
 b.fillText(glyph,xx,yy)
 }
 b.globalAlpha=1

  stars=Array.from({length:Math.min(840,Math.floor(innerWidth*innerHeight/1700))},()=>[rand()*W,rand()*H,rand()**5*H*.0022+.55*scale,rand()*20])
}
function glow(x,y,r,rgb,a){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.32,'rgba('+rgb+','+a*.37+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function line(x,y,X,Y,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
const fx=document.createElement('canvas'),fc=fx.getContext('2d')
let burstIndex=0
let economy=innerWidth<760,pressure=0
const sprites=new Map()
function spark(x,y,r,color){
 let sprite=sprites.get(color)
 if(!sprite){
  sprite=document.createElement('canvas');sprite.width=sprite.height=32
  const g=sprite.getContext('2d'),fade=g.createRadialGradient(16,16,0,16,16,16)
  for(const [pos,a] of [[0,1],[.13,.72],[.38,.24],[1,0]])fade.addColorStop(pos,'rgba('+color+','+a+')')
  g.fillStyle=fade;g.fillRect(0,0,32,32);sprites.set(color,sprite)
 }
 c.drawImage(sprite,x-r,y-r,2*r,2*r)
}
const types=['willow','peony','double','palm','heart','chrysanthemum','ring','star','brocade','saturn','crackle','dahlia','crossette','ghost','horsetail','spiral','bouquet','glitter']
const palettes=[
 ['255,171,48','255,232,144'],['255,52,81','255,190,82'],['51,177,255','228,244,255'],
 ['98,255,168','255,212,99'],['255,89,178','255,176,219'],['142,84,255','113,226,255'],
 ['62,238,227','255,134,82'],['255,108,43','255,220,113'],['255,206,122','255,248,217'],
 ['97,132,255','251,100,180'],['255,239,182','255,140,62'],['188,108,255','255,86,142']]
function launch(lane=rand()>.5?.78:.22){
 const base=W*(lane+(rand()-.5)*(start===null?.038:.13)),ridge=ridgeAt(base)
 const x=Math.min(.88*W,Math.max(.12*W,base+(rand()-.5)*W*(start===null?.038:.14)))
 const id=burstIndex++,index=[0,16,2,12,5,14,4,17,3,7,13,6,8,15,11,10,1,9][id%types.length],kind=types[index]
 const y=Math.min(ridge,ridgeAt(x))*([.36,.44,.55,.35,.49,.36,.58,.45,.32,.53,.41,.48,.39,.43,.38,.51,.4,.32][index]+.11*(rand()-.5))
 const size=Math.min(W,H)*(.078+rand()*.10)*(kind==='heart'?.88:1)
 const pool={gold:[0,8,10,7],pastel:[4,11,5,9],ocean:[2,6,3,5]}[scene.palette]
 const [color,second]=palettes[pool?pool[id%pool.length]:(id+5*Math.floor(id/types.length))%palettes.length]
 rockets.push({x,y,base,ridge,kind,size,s:t,color,second})
}
function explode(o){
 report(o)
 const {kind,size}=o,angle=rand()*pi
 o.s=t;o.parts=[];o.core=Array.from({length:economy?14:31},()=>[rand()*2*pi,.1+.34*rand(),rand()*.22+.31])
 const long=['willow','brocade','palm','horsetail','glitter'].includes(kind)
 const count=Math.round((kind==='crossette'?28:kind==='palm'?96:kind==='dahlia'?58:kind==='ring'?84:156)*(economy?.62:1))
 for(let i=0;i<count;i++){
  let a=2*pi*i/count,r=size*(.93+.09*rand()),secondary=false
  const seed=rand(),z=rand()*2-1
  if(['willow','brocade','peony','crackle','saturn','ghost','glitter','crossette'].includes(kind)){
   a=i*2.39996+seed*.06;r*=Math.sqrt(1-z*z)
   if(kind==='saturn')r*=.52
   if(kind==='peony'&&i%4===0){r*=.52;secondary=true}
  }
  if(kind==='saturn'&&i%2===0){a=i*2*pi/count;r=size;secondary=true}
  if(kind==='chrysanthemum'){a+=seed*.026;r*=.76+seed*.28;secondary=i%6===0}
  if(kind==='palm'||kind==='dahlia'){a=angle+(i%(kind==='palm'?9:16))*pi*2/(kind==='palm'?9:16)+rand()*.047;r*=.62+rand()*.42}
  if(kind==='star')r*=.46+.54*Math.abs(2*(i*5/count%1)-1)
  if(kind==='double'&&i%2){r*=.51;secondary=true}
  if(kind==='spiral'){a=angle+i/count*pi*5;r*=.12+.89*i/count;secondary=i%7===0}
  if(kind==='horsetail'){a=(rand()-.5)*.93-.37;r*=.41+.61*rand();secondary=i%3===0}
  if(kind==='bouquet'){a=angle+i%6*pi/3;r*=.63;secondary=i%2===0}
  let vx=sin(a)*r,vy=-cos(a)*r
  if(kind==='saturn'&&secondary){vx=cos(a)*r;vy=sin(a)*r*.25-vx*.3}
  if(kind==='heart'){vx=sin(a)**3*r;vy=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*r/16}
  const split=kind==='bouquet'||kind==='crossette'
  const delay=kind==='bouquet'?.38+.06*(i%6):.45+.22*seed
  const spread=kind==='bouquet'?size*(.15+.24*seed):size*.24
  const theta=angle+2.39996*i
  const life=long?1.7+seed*1.24:1.06+seed*1.07
    const branches=kind==='crossette'?4:1
  for(let arm=0;arm<branches;arm++){
   const dir=theta+arm*pi/2
   o.parts.push({vx,vy,life,seed,secondary,trail:long?.44+seed*.22:.076+seed*.108,drag:long?1.63+.69*seed:2.64+.54*seed,
    delay:split?delay:9,sx:spread*sin(dir),sy:spread*cos(dir),arm})
  }
 }
 o.smoke=Array.from({length:6},()=>[rand()-.5,rand()-.5,rand()*.3+.23])
 bursts.push(o)
}
function reflect(){
 const depth=H-L,band=Math.max(2,Math.round(depth/(economy?80:135)))
 for(let i=0;i<depth;i+=band){
 const f=i/depth,phase=i/band
 const dx=(sin(phase*.58+t*2)+.7*sin(phase*3.22-t*1.9)+.48*sin(phase*8+t))*W*(.002+.015*f)
 c.globalAlpha=(.46+.2*sin(phase*4+t*3))*(1-.42*f)
 c.drawImage(fx,0,Math.max(0,L*(1-f)-band*L/depth),W,Math.ceil(band*L/depth),dx*scene.water/100,L+i,W,band)
 }
 c.globalAlpha=1
}
function oval(x,y,w,h,col,a=0){
 if(w<=0||h<=0)return
 c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fillStyle=col;c.fill()
}
const paths=new Map()
function shape(d,fill,stroke,width=1){
 let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}c.fillStyle=fill;c.fill(p)
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
const defaultAvatars={Renze:'short',Sarah:'long',Vincent:'short',Isaiah:'short',...window.LAKE_CONFIG?.avatars}
let avatarOverrides={}
function avatarFor(n){return avatarOverrides[n]||defaultAvatars[n]||'cap'}
// Sample two wave trains at both ends of the hull. The average lifts
// the boat and their difference pitches it about the waterline.
function motion(phase){
 const p=t*1.72+phase,q=t*2.63-phase*.81
 const gain=(reduce?.24:1)*Math.sqrt(scene.water/100)
 const swell=d=>gain*(3.65*sin(p+d*.61)+1.19*sin(q-d*.96)+.52*cos(.81*t+phase))
 const bow=swell(1),stern=swell(-1)
 return {lift:(bow+stern)*.5,roll:Math.atan2(bow-stern,86),surge:gain*(2.2*cos(p)+.58*cos(q))}
}
function boat(unit,x,y,names,phase,roll){
 c.save();c.globalCompositeOperation='source-over';c.translate(x,y);c.scale(unit,unit)
 const lx=33*cos(roll)+16*sin(roll),ly=16*cos(roll)-33*sin(roll)
 const flame=.85+.09*sin(t*5)+.055*cos(t*8.1)
 c.save();c.translate(0,3);c.scale(1,.19);glow(0,0,55,'3,6,22',.91);c.restore()
 for(let i=0;i<18;i++){
  const f=i/18,v=i*1.4,shift=sin(t*2+i*1.67+phase)*(1+5*f)
  c.globalAlpha=(1-f)**2*.66
  oval(shift,v,45-32*f,.81,'#060c20')
  oval(shift*.7,v,14-f*7,.72,'#18223b')
 }
 // Broken glints track the moving lantern, with a soft core at its
 // mirrored height and dimmer, wider highlights on nearby wave crests.
 c.globalAlpha=1;c.globalCompositeOperation='lighter'
 c.save();c.beginPath();c.rect(-55,1,130,58);c.clip()
 c.translate(lx,ly);c.scale(.44,1.26);glow(0,0,21,'255,143,47',.31*flame);c.restore()
 for(let i=0;i<46;i++){
  const d=1+i*.98,f=d/46,p=phase+t*2.6-i*.83
  const wave=.58*sin(p)+.32*sin(i*2.84+t*1.6)+.26*cos(i*5.45-t*3)
  const falloff=1/(1+((d-ly)/9)**2)
  const center=lx+(1.2+6*f)*wave+f*2*sin(p*.34)
  const width=(1.5+f*5)*(.84+.46*cos(i*3.1+t*2))
  const strength=flame*falloff*(1-f*f)*clamp(.61+.49*sin(i*2.8-t*3)+.24*wave)
  c.globalAlpha=.52*strength
  oval(center,d,width*1.9,.72,'#ff942c')
  c.globalAlpha=.92*strength
  oval(center+.6*wave,d,width,.45,'#fff2b3')
  c.globalAlpha=strength*.54
  oval(center+sin(i*7.3)*width*2.6,d+.28,width*.36,.32,'#ffd893')
 }
 c.globalCompositeOperation='source-over'
 for(let k=0;k<4;k++){
  const a=(t*.28+k*.25+phase*.17)%1
  c.globalAlpha=(1-a)*.42;c.strokeStyle='#ffe4bb';c.lineWidth=.45;c.beginPath();c.ellipse(0,0,44+31*a,2+7*a,0,0,pi*2);c.stroke()
 }
 c.globalAlpha=1;c.rotate(roll)
 const ink='#090f24',rim='#ffe5bb'
 shape('M-53 -12 Q0 -2 53 -12 L39 -2 Q0 3 -39 -2Z','#172034',rim,.55)
 const coats=['#24355d','#944f6d','#245577','#855846','#40587a','#594581']
 names.forEach((name,seat)=>{
  const id=people.indexOf(name),style=avatarFor(name)
  const angle=reduce?0:.04*sin(1.13*t+id*2.3)
  c.save();c.translate(names.length===1?0:seat?9:-9,-9)
  c.rotate(angle+(seat?-.058:.058))
  c.scale(seat?-1:1,1)
  shape('M-10 1 Q-10 -11 -5 -13 L-3 -14 L-3 -18 L3 -18 L3 -14 Q9 -12 10 1Z',coats[id%6],rim,.5)
  shape('M-8 -10 Q-4 -7 3 -10 L1 -7 Q-5 -5 -8 -10Z','#ffffff32','#cbd6ed66',.32)
  c.translate(0,-19);c.rotate(angle*2)
  if(style==='long'){
   shape('M-6 2 Q-8 -6 0 -7 Q7 -7 6 1 Q6 9 10 11 L6 10 L7 13 Q-1 13 -7 10Z',ink,'#f8c6ab',.55)
   oval(-5,0,1.6,1.2,'#ffb4b0')
  }else if(style==='bun'){
   oval(0,-.5,6.5,6.8,ink);oval(-2,-6.8,4.3,3.6,ink)
   line(-5,-5,2,-5.7,'#ffb7b9',1)
  }else if(style==='short'){
   shape(id%2?'M-5 3 L-6 -2 L-7 -5 L-4 -4 L-5 -7 L-1 -6 L2 -8 L6 -4 L6 1 L3 5 L-2 5Z':'M-6 1 Q-8 -5 -3 -6 L-1 -8 L0 -6 Q7 -7 6 1 L4 4 Q0 6 -4 4Z',ink,'#f2d1ac',.55)
   line(-5,1,-4,3,'#b59078',.8)
  }else{
   oval(0,0,6,6.4,ink)
   shape('M-6 -1 Q-6 -10 1 -8 Q7 -7 6 -1 L5 1 Q0 -2 -6 1Z','#192442','#c8bad4',.48)
   line(-6,-.5,5,-.5,'#f3bf8e',.75)
  }
  c.restore()
 })
 shape('M-54 -12 Q0 -5 54 -12 Q46 -2 36 0 Q0 3 -36 0 Q-49 -3 -54 -12Z',ink,'#ffe4b5',.7)
 line(-39,-6,40,-6,'#835c4d',.65)
 line(28,-10,33,-18,'#27233a',1.2);oval(33,-16,2.5,3.5,'#ffde88')
 c.globalCompositeOperation='lighter';glow(33,-16,17,'255,155,56',flame)
 c.restore()
}
const shore=document.createElement('canvas'),clouds=[]
let shoreH=0
function scenery(){
 let seed=271828
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const flower=(g,x,y,r,light)=>{
  const phase=rnd()*6
  g.fillStyle=light?'#ffd6dd':rnd()>.44?'#ea9fba':'#b86f96'
  for(let i=0;i<5;i++){
   const a=phase+i*1.25664
   g.beginPath();g.ellipse(x+cos(a)*r*.57,y+sin(a)*r*.57,r*.53,r*.39,a,0,pi*2);g.fill()
  }
  g.fillStyle='#ffdf9a';g.beginPath();g.arc(x,y,.22*r,0,pi*2);g.fill()
 }
 const compact=W/H<.9
 const lake=H-L
 shore.width=W;shoreH=shore.height=Math.ceil(lake*.78)
 const p=shore.getContext('2d')
 // Trace the two banks and beached canoe on the original 735 × 412 artwork.
 function bank(start,width,top,path){
  p.save()
  p.translate(start,shoreH-top)
  p.scale(width/390,top/115)
  p.clip(new Path2D(path))
  p.drawImage(pic,0,297,735,115,0,0,735,115)
  p.fillStyle='#161c4355';p.fillRect(0,0,735,115)
  p.restore()
 }
 const leftW=W*(compact?.41:.334),bankH=Math.min(.61*lake,leftW*.43)
 bank(0,leftW,bankH,'M0 3L26 7 43 14 53 10 59 27 71 43 90 36 102 50 121 42 138 58 147 40 167 27 180 44 192 62 210 69 214 85 229 87 208 47 239 64 272 69 335 63 342 83 374 78 390 60 378 91 358 96 282 99 225 98 198 92 167 91 143 95 119 103 96 102 63 99 30 102 0 106Z')
 const right=W*(compact?.062:.081)
 bank(W-right*735/95,right*390/95,Math.min(.53*lake,right*1.4),'M640 77L677 70 691 56 677 34 700 21 709 6 735 0 735 92Z')
 // Backlit foliage along the banks. Keep the middle free for the fleet.
 for(let side=0;side<2;side++){
  p.save()
  if(side){p.translate(W,0);p.scale(-1,1)}
  const span=side?right*1.26:leftW*.5,high=side?Math.min(.4*lake,right*1.24):bankH*.92
  const unit=Math.min(W,H)/810
  for(let j=0;j<64;j++){
   const f=rnd(),x=f*span,y=shoreH-high*(1-f)*(.48+rnd()*.35)
   const stemH=unit*(6+rnd()*43),bend=unit*(rnd()-.32)*34
   p.lineWidth=Math.max(.55,unit*.75)
   p.strokeStyle=j%3?'#0b142d':'#454366'
   p.beginPath();p.moveTo(x,y+stemH*.7);p.quadraticCurveTo(x,y-stemH*.54,x+bend,y-stemH);p.stroke()
   for(let k=0;k<7;k++){
    const q=k/7
    p.save();p.translate(x+bend*q*q,y+stemH*(.7-q*1.7))
    p.rotate((k%2?1:-1)*(.28+rnd()*.97))
    p.scale(unit*(.6+rnd()*.7),unit*(.6+rnd()))
    p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(-6,-6,0,-17);p.quadraticCurveTo(4,-5,0,0)
    p.fillStyle=['#0a1029','#172142','#111a38','#222c50','#090f29'][Math.floor(rnd()*5)];p.fill()
    if(k===6&&j%3===1){p.beginPath();p.moveTo(0,-17);p.quadraticCurveTo(3,-9,1,-4);p.strokeStyle='#bfb4d199';p.stroke()}
    p.restore()
   }
   if(j%5===0)flower(p,x+bend,y-stemH,unit*(1.7+2*rnd()),false)
  }
  p.restore()
 }
 const bw=Math.min(W*(compact?.253:.14),shoreH*(compact?.347:.79)),bh=bw*.95
 const bx=W*.018,by=shoreH-bh-bankH*.24
 p.save();p.translate(bx,by);p.scale(bw/160,bh/152)
 function box(x,y,w,h,col){p.fillStyle=col;p.fillRect(x,y,w,h)}
 p.shadowColor='#050b23aa';p.shadowBlur=7
 for(let x of [18,130]){box(x,33,12,116,'#382336');box(x,33,3,116,'#95584d')}
 box(10,28,140,91,'#442c35');p.shadowBlur=0
 box(13,30,134,86,'#975b44');box(18,35,124,76,'#412b2b');box(21,38,118,70,'#815039')
 for(let i=0;i<16;i++)box(22+rnd()*32,40+i*4,76+rnd()*13,.7,'#512d2855')
 for(let i=0;i<3;i++){
  p.save();p.translate(44+i*36,63);p.rotate([-.12,.08,-.05][i]);box(-15,-18,30,37,['#ffdba5','#ffd6d5','#c4e0d9'][i])
  for(let j=0;j<4;j++)box(-10,-9+j*5,12+rnd()*9,1.5,'#a47566')
  box(-2,-16,4,4,'#9f393b');p.restore()
 }
 box(21,86,118,22,'#39202a');p.fillStyle='#ffeabb';p.textAlign='center';p.font='bold 15px Georgia';p.fillText('Wish board',80,102)
 function roof(d,col){p.fillStyle=col;p.fill(new Path2D(d))}
 roof('M0 31L78 3 160 29 159 37 80 17 1 39Z','#261e32')
 roof('M0 26L78 0 160 26 160 32 78 11 0 33Z','#915747')
 roof('M0 26L78 0 160 26 80 6Z','#e4a174')
 for(let x of [13,147]){
  const grad=p.createRadialGradient(x,47,0,x,47,24);grad.addColorStop(0,'#ffbd5ce6');grad.addColorStop(1,'#ffab4200');p.fillStyle=grad;p.fillRect(x-24,23,48,48)
  box(x-3,41,6,10,'#fff5bd')
 }
 for(let i=0;i<22;i++)flower(p,15+rnd()*48,27-rnd()*14,2+rnd()*3,rnd()>.6)
 p.restore()
 Object.assign($('shoreButton').style,{left:bx/W*100+'%',bottom:bankH*.24/H*100+'%',width:bw/W*100+'%',height:bh/H*100+'%'})
 boardLamps=[.081,.919].map(k=>[bx+bw*k,H-shoreH+by+bh*.31,bw*.32])
 if(!clouds.length)for(let j=0;j<8;j++)clouds.push(cloud(j,true))
}
let boardLamps=[]
function cloud(j,initial=false){
 const tile=document.createElement('canvas'),w=tile.width=360,h=tile.height=114
 const a=tile.getContext('2d'),pixels=a.createImageData(w,h)
 const field=Float32Array.from({length:16384},rand),scale=3+rand()*5
 function noise(x,y){
  const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y
  const sample=(i,j)=>field[(j*128+i)&16383]
  const lerp=(a,b,q)=>a+(b-a)*q*q*(3-2*q)
  return lerp(lerp(sample(X,Y),sample(X+1,Y),u),lerp(sample(X,Y+1),sample(X+1,Y+1),u),v)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let value=0,amp=.55
  for(let n=scale;n<128;n*=2){value+=amp*noise(n*x/w,n*y/220);amp*=.54}
  const k=4*(w*y+x),edge=sin(pi*x/w)*sin(pi*y/h)
  const opacity=clamp((value+.25*edge-.54)*4)*edge
  pixels.data.set([102+128*value,108+103*value,171+78*value,opacity*235],k)
 }
 const size=.45+rand()*.39
 a.putImageData(pixels,0,0)
 return {tile,x:initial?(j%4)*.37-.35+rand()*.14:-size,y:.13+.33*(j%2)+rand()*.13,w:size,h:.16+rand()*.25,v:(j%2?.071:.039)+rand()*.018}
}
let skyLast=0
function drawMoon(x,y,time){
 const pulse=.5+.5*sin(time*.77)
 c.save()
 c.globalCompositeOperation='screen'
 glow(x,y,R*(2.31+.18*pulse),'255,216,164',.25+.09*pulse)
 c.globalCompositeOperation='source-over'
 c.beginPath();c.arc(x,y,R,0,2*pi);c.clip()
 c.drawImage(lunar,x-R,y-R,R*2,R*2)
 c.globalAlpha=.32+.15*pulse
 c.strokeStyle='#fff7d8';c.lineWidth=R*.036;c.stroke()
 c.restore()
}
function skyWeather(mx,my){
 const time=t*(reduce?.23:1),mood=.5+.5*sin(time*.16),lilac=.5+.5*sin(time*.16+1)
 c.save()
 c.globalCompositeOperation='screen'
 const shade=c.createLinearGradient(0,0,0,H)
 shade.addColorStop(0,'rgba(63,44,136,'+(.05+.13*lilac)+')')
 shade.addColorStop(L/H,'rgba(249,106,142,'+(.03+.1*mood)+')')
 shade.addColorStop(1,'rgba(49,68,148,.07)')
 c.fillStyle=shade;c.fillRect(0,0,W,H)
 drawMoon(mx,my,time)
 // Keep drifting high clouds above the ridgeline.
 c.save();c.beginPath();c.moveTo(0,0)
 for(const [x,y] of skyline)c.lineTo(x,y)
 c.lineTo(W,0);c.closePath();c.clip()
 const breeze=time*scene.cloud/100
 for(let k=0;k<3;k++){
  const u=((breeze*.024+k/3)%1)*2-1
  c.globalAlpha=.18
  c.drawImage(clouds[k+2].tile,W*u,L*(.18+.13*k+.05*sin(time*.24+k)),W,L*.4)
 }
 c.restore()
 const dt=Math.min(.5,time-skyLast);skyLast=time
 for(let i=0;i<clouds.length;i++){
  const layer=clouds[i]
  layer.x+=dt*layer.v*scene.cloud/100
  if(layer.x>1){clouds[i]=cloud(i);continue}
  const x=W*layer.x,y=L*(layer.y+.013*sin(time*.12+i)),w=W*layer.w,h=L*layer.h*(1+.085*sin(time*.15+i))
  c.globalCompositeOperation='source-over'
  c.globalAlpha=.36+.1*lilac
  c.drawImage(layer.tile,x,y,w,h)
  c.globalCompositeOperation='screen'
  c.globalAlpha=.11+.09*mood
  c.drawImage(layer.tile,x,y,w,h)
  c.globalAlpha=.06
  c.drawImage(layer.tile,x+w*.08,y-h*.15,w*.85,h*1.13)
  c.globalAlpha=.038
  c.drawImage(layer.tile,x,H-(y+h)*(H-L)/L,w,h*(H-L)/L)
 }
 c.restore()
}

const branch=document.createElement('canvas')
let canopyHeight=0
function prepareTree(){
 // Keep the flowering bough in the foreground, independent of the lake's crop.
 canopyHeight=Math.min(H*.345,W*.36)
 branch.width=W;branch.height=Math.ceil(canopyHeight)
 const g=branch.getContext('2d')
 g.imageSmoothingQuality='high'
 g.drawImage(pic,0,0,735,196,0,0,W,branch.height)
 const img=g.getImageData(0,0,W,branch.height),d=img.data
 for(let k=0;k<d.length;k+=4){
  let f=Math.floor(k/4/W)/branch.height,x=(k/4%W)/W
  const r=d[k],v=d[k+1],b=d[k+2],l=(r+v)*.5
  const pink=clamp((r-v-2)/14),light=clamp((l-143)/55)
  const bloom=(x>.29&&x<.427&&f<.68)||(x>.635&&x<.92&&f<.8)
  const blossom=bloom?Math.max(pink,light):pink*.36
  const dark=clamp((70+f*56-l)/19)
  const alpha=Math.max(dark,blossom,clamp(1.44-f*2.45))*clamp((1-f)*8)
  d[k]=r*(.87+.5*blossom);d[k+1]=v*(.85+.26*blossom);d[k+2]=b*(.98+.22*blossom);d[k+3]=255*alpha
 }
 g.putImageData(img,0,0);scenery()
}
const lights=[[.085,.39],[.19,.16],[.311,.38],[.352,.68],[.39,.29],[.432,.42],[.566,.18],[.617,.51],[.684,.28],[.71,.16],[.773,.33],[.851,.62],[.912,.26]]
// Cached blossom sprites keep the individual swaying stems lightweight.
const bloomTiles=[]
function blossomSprite(index){
 if(bloomTiles[index])return bloomTiles[index]
 const tile=document.createElement('canvas');tile.width=tile.height=60
 const g=tile.getContext('2d');g.translate(30,30)
 const grad=g.createRadialGradient(0,0,2,0,0,26)
 grad.addColorStop(0,'#c85079');grad.addColorStop(.61,['#ffbdcf','#da88ac','#f9afcc'][index]);grad.addColorStop(1,'#fff2ec')
 g.fillStyle=grad
 for(let k=0;k<5;k++){
  g.rotate(pi*.4);g.beginPath();g.moveTo(0,0)
  g.bezierCurveTo(-16,-11,-10,-28,0,-22);g.bezierCurveTo(9,-29,17,-11,0,0);g.fill()
 }
 g.fillStyle='#ffe9a2'
 for(let k=0;k<7;k++){g.rotate(.898);g.fillRect(0,-6,1.9,2.8)}
 return bloomTiles[index]=tile
}
const sprays=[[.024,.25,-.019],[.062,.23,.019],[.11,.19,-.035],[.154,.18,.024],[.207,.27,-.018],[.263,.16,.017],[.296,.23,-.026],[.32,.35,.015],[.346,.54,.009],[.366,.425,-.007],[.391,.32,.026],[.42,.2,.04],[.467,.18,-.018],[.514,.22,-.026],[.589,.13,.018],[.654,.23,.012],[.705,.26,-.022],[.754,.2,.029],[.797,.38,.021],[.818,.45,-.015],[.845,.56,.021],[.87,.42,-.011],[.9,.29,.037],[.933,.24,-.012],[.976,.31,-.042]]
// The same spine positions drive the woody limbs, stems and hanging lights.
function boughY(a,h,time){
 const edge=Math.min(a,1-a)*2
 return h*(.29-.275*Math.sin(edge*pi*.62)+.048*sin(18*a+.1)+.014*sin(39*a)+.009*sin(time*.84+6*a))
}
function garden(h,u,time){
 c.save();c.lineCap='round';c.lineJoin='round'
 for(let side=0;side<2;side++){
  for(let i=0;i<60;i++){
   const f=i/60,a=side?1-f*.51:f*.51,b=side?a-.0085:a+.0085
   const y=boughY(a,h,time),yy=boughY(b,h,time),r=u*(2+20*(1-f)**1.8)*(1+.16*sin(a*77))
   line(a*W,y,b*W,yy,'#17192b',r)
   line(a*W,y-r*.24,b*W,yy-r*.24,'#392b45',r*.41)
   line(a*W,y+r*.39,b*W,yy+r*.39,'#9d6a7659',Math.max(.6,r*.07))
  }
 }
 for(let j=0;j<sprays.length;j++){
  const [ax,len,lean]=sprays[j],x=W*ax,y=boughY(ax,h,time)
  const gust=sin(time*1.48-ax*3)+.4*sin(time*1.67+ax*9)+.21*sin(time*2.31+j)
  const dx=lean*W+gust*u*43*len/.53,dy=len*h+u*2*cos(time+j)
  const x1=x+dx*.29+u*6*sin(j*19),y1=y+dy*.53
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x1,y1,x+dx,y+dy)
  c.lineWidth=Math.max(.82,u*(1.35+len*2));c.strokeStyle='#302337';c.stroke()
  const count=len>.32?11:7
  for(let k=1;k<=count;k++){
   const f=k/count,a=x+2*f*(1-f)*(x1-x)+dx*f*f,b=y+2*f*(1-f)*(y1-y)+dy*f*f
   const side=k%2?1:-1,twist=.53*sin(time*3.3+j+k*.54)
   c.save();c.translate(a,b);c.rotate(side*.81+twist-gust*.2)
   c.scale(u*(.9+.2*cos(k*43)),u)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,8,1,20);c.quadraticCurveTo(6,7,0,0)
   c.fillStyle=k%2?'#394054':'#1c243b';c.fill()
   line(0,0,0,16,'#adb2b57c',.72)
   c.restore()
   if((j%4===0&&k%3!==0)||k%4===0)continue
   const phase=time*1.39-ax*5-f*1.8+j*2.3
   const open=clamp(.72+.64*sin(phase)),amount=.29+.71*open*open*(3-2*open)
   const r=u*(10.3+2.4*sin(k*43+j)-2*f)*amount
   const bx=a+side*r*.72,by=b+u*2.4
   line(a,b,bx,by,'#543445',u*1.1)
   c.save();c.translate(bx,by);c.rotate(k*2.7+j+twist)
   if(k%2===1){
    c.globalCompositeOperation='lighter'
    c.globalAlpha=.15+.24*open
    spark(0,0,r*3.6,'255,119,157')
    c.globalAlpha=1;c.globalCompositeOperation='source-over'
   }
   c.scale(.68+.32*amount,.86+.14*cos(time*1.5+j+k))
   c.drawImage(blossomSprite((k+j)%3),-r,-r,r*2,r*2)
   if(k%2)c.drawImage(blossomSprite((k+1)%3),r*.23,-r*1.45,r*1.5,r*1.5)
   c.restore()
  }
 }
 c.restore()
}
function canopy(){
 const u=Math.min(W,H)/760,h=canopyHeight,time=t*(reduce?.23:1),wind=sin(time*1.32)+.29*sin(time*1.7)
 c.save();c.globalCompositeOperation='source-over'
 c.save()
 c.transform(1,0,.064*wind,1,wind*5*u,0)
 c.drawImage(branch,-W*.024,0,W*1.048,h+wind*u*2)
 garden(h,u,time)
 for(let j=0;j<lights.length;j++){
  const [a,b]=lights[j],x=W*a,y=boughY(a,h,time),len=Math.max(h*.14,h*(b+.14)-y)
  const swing=sin(time*1.16+j*.48)*u*7+wind*11*u
  const X=x+swing,Y=y+len
  line(x,y,X,Y,'#deb77bba',Math.max(.65,u*.92))
  for(let k=1;k<=3;k++){
   const f=k*.2,theta=(k%2?1:-1)*.59+.16*wind+.13*sin(j+time)
   const xx=x+swing*f,yy=y+len*f
   oval(xx-sin(theta)*7*u,yy+cos(theta)*7*u,2.1*u,8*u,k%2?'#1d283f':'#303952',theta)
  }
  const brightness=.76+.14*sin(time*1.83+j)+.1*sin(j*37+time*3)
  c.globalCompositeOperation='lighter'
  glow(x,y,u*38,'255,161,93',.2*brightness)
  glow(X,Y,u*26,'255,160,64',.88*brightness)
  oval(X,Y,1.8*u,3*u,'#fff0c4')
  c.globalCompositeOperation='source-over'
 }
 c.restore()
 c.globalCompositeOperation='lighter'
 for(const o of bursts){
  const flash=Math.exp(-4*(t-o.s))
  if(flash>.015)glow(o.x,h*.45,o.size*1.5,o.color,flash*.4)
 }
 // Fireflies wander in loosely grouped paths around the flowers and shoreline.
 for(let i=0;i<64;i++){
  const phase=i*2.39996,depth=.52+.48*(.5+.5*sin(phase*12))
  const x=W*(.05+.9*((i*.618)%1)+.034*sin(t*.65+phase)+.019*cos(t*1.23+phase*7))
  const y=(i%3?h*(.25+.8*((i*.37)%1)):L+H*.09*sin(phase*7))+u*(20*sin(phase+t*.82)+8*cos(phase*4+t*1.62))
  const pulse=.5+.5*sin(t*(1.4+depth)+phase*17),s=u*(1.2+depth)
  c.globalAlpha=pulse**2
  spark(x,y,s*7,'198,246,120')
  oval(x,y,s*.78,s*.78,'#fffeb4')
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
 for(let i=0;i<23;i++){
  let a=t*(.024+.011*(i%4))+i*.618,f=a%1,x=W*((i*.735+.07*sin(a*6)+.04*t/12)%1)
  c.globalAlpha=.79*sin(f*pi)
  oval(x,H*f,u*4,u*(1.2+sin(t*2+i)),'#ffc4cd',t+i)
 }
 c.restore()
}
function fireworks(){
 if(!rockets.length&&!bursts.length)return
 // Only the sky receives direct light. The lake gets a separate reflection pass.
 c=fc;c.clearRect(0,0,W,L);c.globalCompositeOperation="lighter";c.save();c.beginPath();c.moveTo(0,0)
 for(const [x,y] of skyline)c.lineTo(x,y)
 c.lineTo(W,0);c.closePath();c.clip()

 rockets=rockets.filter(o=>{
 let u=(t-o.s)/.94
 if(u>=1){explode(o);return false}
 const h=o.ridge+H*.038,px=v=>o.base+(o.x-o.base)*v,py=v=>o.y+(h-o.y)*(1-v)**1.75
 glow(o.base,o.ridge,H*.13,o.color,.62*Math.exp(-u*5))
 const width=Math.max(1,H/820)
 for(let k=0;k<16;k++){
  let a=Math.max(0,u-k*.012),b=Math.max(0,a-.012)
  c.globalAlpha=(1-k/16)**2
  line(px(a),py(a),px(b),py(b),'#ffc574',width*1.55)
  c.fillStyle='#fff4c5';c.fillRect(px(a)+sin(k*45+o.base)*width*k*.34,py(a),width,width*2)
 }
 if(!economy){
  for(let j=0;j<22;j++){
   const age=(j+.5)*.014,at=u-age
   if(at<0)break
   c.globalAlpha=(1-age*3)*(.63+.32*sin(j*89+o.base+t*29))
   spark(px(at)+age*width*29*sin(j*13+o.x),py(at)+age*age*H*.14,width*3.7,'255,175,75')
  }
 }
 c.globalAlpha=1
 glow(px(u),py(u),width*12,'255,179,71',.98);glow(px(u),py(u),width*4,'255,245,199',1)
 return true
 })
 bursts=bursts.filter(o=>{
 const u=t-o.s;if(u>3)return false
 const {x,y,color,second,size,kind}=o,flash=Math.exp(-u*10)*(reduce?.18:1)
 const width=Math.max(.81,Math.min(W,H)/880)
 glow(x,y,size*2.65,color,.16*Math.exp(-u*1.65)+.6*flash)
 if(u<.56){
  c.globalAlpha=reduce?.23:1
  spark(x,y,size*(.12+flash*.8),'255,249,208')
  for(const [a,r,life] of o.core){
   if(u>=life)continue
   const d=r*size*(1-Math.exp(-u*8))
   c.globalAlpha=(1-u/life)*.92
   line(x+cos(a)*d*.72,y+sin(a)*d*.72,x+cos(a)*d,y+sin(a)*d,'#ffedbc',width*1.2)
  }
  c.globalAlpha=1
 }
 glow(x,y,size*(.16+.42*flash),'255,242,196',flash)
 for(const [dx,dy,r] of o.smoke){
  const wisps=size*(r+u*.24)
  glow(x+size*(dx+u*.16),y+size*(dy-u*.084),wisps,color,.1*Math.exp(-u*1.12))
  if(!economy&&u>.08)glow(x+size*(dx*.74+u*.11),y+size*(dy*.61-u*.14),wisps*.82,'146,153,184',.032*clamp(2.6-u))
 }
 for(const p of o.parts){
  const {vx,vy,life,seed,secondary,trail,drag,delay,sx,sy}=p
  if(u>life||(p.arm&&u<delay))continue
  const a=1-Math.exp(-u*drag),g=Math.min(Math.min(W,H),size*8.6)*(kind==='horsetail'?.065:kind==='glitter'?.04:kind==='willow'?.048:kind==='palm'?.035:kind==='brocade'?.033:.013)
  let X=x+vx*a+size*.038*u*u,Y=y+vy*a+g*u*u
  const age=Math.max(0,u-delay)
  if(age>0){
   const k=1-Math.exp(-age*4.3)
   X+=sx*k;Y+=sy*k
   if(!p.arm&&age<.105&&seed>.4)spark(X,Y,width*9,'255,234,167')
  }
  const twinkle=kind==='glitter'||kind==='brocade'||kind==='crackle'||kind==='willow'
  const alpha=(kind==='ghost'?1-.99*clamp((.25-Math.abs(u-.52))/.14):1)*clamp((life-u)*1.75)*(twinkle&&u>.6?.64+.36*sin(seed*78+u*25):.94)
  const tint=age>0||secondary||(!['double','saturn','peony'].includes(kind)&&u>.55+seed*.68)?second:color
  const v=Math.max(0,u-trail),q=1-Math.exp(-v*drag)
  let A=x+vx*q+size*.038*v*v,B=y+vy*q+g*v*v
  if(v>delay){const k=1-Math.exp(-(v-delay)*4.3);A+=sx*k;B+=sy*k}
  if(twinkle&&!economy&&u>.18&&seed>.47){
   for(let i=1;i<=4;i++){
    const q=u-.084*i*(seed+.46)
    if(q<0)break
    const rad=1-Math.exp(-q*drag)
    c.globalAlpha=alpha*(1-i*.19)*(.53+.44*sin(seed*327+i*17+t*13))
    c.fillStyle='#ffe19b'
    c.fillRect(x+vx*rad+size*.038*q*q+sin(seed*93+i)*width*1.4,y+vy*rad+g*q*q+width*i,width*1.24,width*1.24)
   }
  }
  c.globalAlpha=alpha
  if(trail<=.3)line(A,B,X,Y,'rgba('+tint+',.14)',width*3.4)
  if(trail>.3){
   // Subdivide long trails along their ballistic arcs.
   let ex=A,ey=B
   for(let m=1;m<=(economy?3:6);m++){
    const f=m/(economy?3:6),dt=v+(u-v)*f,k=1-Math.exp(-dt*drag)
    const tx=x+vx*k+size*.038*dt*dt,ty=y+vy*k+g*dt*dt
    c.globalAlpha=alpha*f*f
    line(ex,ey,tx,ty,'rgb('+tint+')',width*(.53+.85*f))
    ex=tx;ey=ty
   }
   c.globalAlpha=alpha

   const mid=(u+v)/2,k=1-Math.exp(-mid*drag)
   const mx=x+vx*k+size*.038*mid*mid,my=y+vy*k+g*mid*mid
   line(A,B,mx,my,'rgba('+tint+',.3)',width*.7)
   A=mx;B=my
  }
  if(trail<=.3)line(A,B,X,Y,'rgba('+tint+',.86)',width*(kind==='dahlia'?2:1))
  c.fillStyle='rgb('+tint+')';c.fillRect(X-width,Y-width,width*2.2,width*2.2)
  if(seed>(economy?.84:.63))spark(X,Y,width*(4.6+seed*2.5),tint)
  if(seed>.64||kind==='dahlia'){
   c.fillStyle='#fff3d1';c.fillRect(X,Y,width*1.18,width*1.18)
   if(twinkle)c.fillRect(A+width*sin(seed*140)*2,B+width*seed*5,width,width)
  }
  if(kind==='crackle'&&seed>.64&&u>.62){
   const age=u-.62,spread=size*.14*(1-Math.exp(-age*5))
   c.globalAlpha=alpha*clamp(1-age*1.1)
   for(let j=0;j<6;j++){
    let theta=j*pi/3+seed*17
    c.fillRect(X+spread*cos(theta),Y+spread*sin(theta),width*1.6,width*1.6)
   }
  }
 }
 c.globalAlpha=1
 return true
 })
 c.restore()
 c=screenCtx
 if(rockets.length||bursts.length){
  c.drawImage(fx,0,0);reflect()
  for(const burst of bursts){
   const age=t-burst.s,light=Math.exp(-age*4.5)
   if(light<.025)continue
   const {x,size,color}=burst
   glow(x,ridgeAt(x),size*2.8,color,light*.21)
   if(!reduce){
    for(let j=0;j<26;j++){
     const f=(j*.618)%1,dx=sin(63*j+age*2)*size*f*.68
     c.globalAlpha=light*(1-f)*.42
     c.fillStyle='rgb('+color+')'
     c.fillRect(x+dx-size*.07,L+f*(H-L)*.83,size*(.12+.31*f),1+2*f)
    }
    c.globalAlpha=1
   }
   c.save();c.translate(x,L);c.scale(.48,1.7);glow(0,0,size*1.45,color,light*.26);c.restore()
  }
 }
}
function frame(ms){
 requestAnimationFrame(frame)
 const delta=ms-last,dialogOpen=!!document.querySelector('dialog[open]')
 if(document.hidden||delta<(dialogOpen?82:economy?31:16))return
 if(!dialogOpen&&delta>45&&delta<180)pressure++;else pressure=Math.max(0,pressure-.25)
 if(pressure>12)economy=true
 last=ms;t=ms/1000
 const left=tick()
 let e=start===null?-999:realShow?-left:t-start,z=clamp((e+10)/8);z=z*z*(3-2*z)*(1-clamp((e-1)/5))*(reduce?0:1)
 c=screenCtx;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
 c.save();c.translate(-W*.024*z,0);c.scale(1+z*.048,1+z*.048);c.drawImage(plate,0,0)
 const row=Math.max(2,Math.ceil((H-L)/(economy?95:185)))
 for(let i=L;i<H;i+=row){
 let f=(i-L)/(H-L),j=sin(i*.191+t*1.6)+sin(i*.07-t*1.3)+.65*sin(i*.94+t*2)
 let dx=j*(.16+f)*W*.009*scene.water/100
 c.drawImage(plate,0,Math.max(L,i+Math.floor(j*(.5+f*3))),W,row,dx,i,W,row)
 }
 const clock=t*(reduce?.23:1),mx=M+R*.21*sin(clock*.125),my=Y-R*(.04+.115*sin(clock*.16))
 skyWeather(mx,my)
 c.globalCompositeOperation='lighter'
 // Specks of type break up with the moon path.
 c.save()
 const typeSize=Math.max(6,Math.round(W/innerWidth*6.8))
 c.font=typeSize+'px monospace'
 c.fillStyle='#ffe3ac'
 for(let i=0;i<(economy?48:94);i++){
  const phase=i*1.78+t*(.9+.33*cos(i)),depth=(i*.618034)%1
  const x=mx+R*(sin(i*7.14)*(.45+.63*depth)+.058*sin(phase))
  const y=L+depth*(H-L)*.94+typeSize*.26*sin(phase)
  c.globalAlpha=(1-depth)*(.28+.22*sin(phase))
  c.fillText(['~','~.',':','.+','-','~','::'][i%7],x,y)
 }
 c.restore()
 // Wave crests narrow toward the horizon and catch the moon at grazing angles.
 for(let i=0;i<(economy?85:185);i++){
  const f=(i*.61803)%1,phase=t*(.63+f)+i*3.78
  const x=W*((i*.31784)%1+.021*sin(phase)*scene.water/100)
  const y=L+(H-L)*f+f*scene.water*.028*cos(phase*1.9)
  const near=Math.exp(-Math.abs(x-mx)/(.09*W))
  c.globalAlpha=(.038+.22*near)*(.6+.4*sin(phase*2))
  c.fillStyle=near>.38?'#fff3cd':'#84b6ff'
  c.fillRect(x,y,W*(.003+.024*f)*(.64+.36*cos(phase)),.55+1.28*f)
 }
 c.globalAlpha=1
 glow(mx,my,R*2.3,'255,213,145',.14+.048*sin(clock*.77))
 for(let i=0;i<7;i++){
 let x=mx-R*(.3+i*.32+sin(clock*.25+i)*.18),g=c.createLinearGradient(mx,my,x,L)
 g.addColorStop(0,'#fff6dc09');g.addColorStop(1,'#bde6ff00');c.fillStyle=g;c.beginPath();c.moveTo(mx,my-R*.3);c.lineTo(x,L+R*.6);c.lineTo(x-R*.24,L+R*.6);c.fill()
 }
 // Perspective-compressed lunar glitter. Long waves carry groups of glints.
 for(let i=0;i<(economy?260:510);i++){
  const f=((i*.61803)%1)**1.6,y=L+f*(H-L),p=f*63-t*1.8
  const width=R*(.44+f*.56),offset=sin(i*73)*cos(i*17)*width
  const x=mx+offset+width*(.1*sin(p)+.04*cos(3*p+i))
  const power=(1-f)**1.5*(1-Math.abs(offset)/width)**2*(.55+.44*sin(i*1.83+t*2.55))
  c.globalAlpha=power*.76
  oval(x,y,R*(.018+.08*f+.052*(1+sin(t*1.65+i))),.6+f*1.6,'#ffd4a1')
 }
 c.globalAlpha=1
 for(let [x,y,r,p] of stars){
 let a=.52+.42*sin(p+t*1.25);c.globalAlpha=a
 if(y<L){if(y>L*.69)continue;x=(x+clock*W*.006)%W;y+=H*.005*sin(clock*.26+x/W*4)}else{if(p<17)continue;x+=sin(t+p)*8;y+=sin(t*.6+p)*9}
 c.fillStyle=p>14?'#ffd799':'#e6efff';c.fillRect(x,y,r,r)
 if(r>H*.0019&&p>10){glow(x,y,r*6,'255,200,120',.48);line(x-r*2,y,x+r*2,y,'#ffedc8',1);line(x,y-r*3,x,y+r*3,'#ffedc8',1)}
 }
 c.globalAlpha=1
 if(t>=meteorAt){
 const shower=e>-14&&e<0
 const sx=(.45+rand()*.59)*W,sy=rand()*H*.2
 shots.push([sx,sy,t])
 if(!reduce&&!shower)shots.push([sx+.14*W,sy+.055*H,t-.22])
 meteorAt=t+(reduce?5:shower?.12+rand()*.12:1.3+rand()*1.9)
 }
 if(start===null&&!reduce&&t>=distantAt){
 launch(W/H<.9?.23+rand()*.1:rand()>.54?.54+rand()*.058:.866+rand()*.06)
 const distant=rockets[rockets.length-1]
 distant.size*=.69
 distant.kind=['chrysanthemum','peony','brocade','double'][burstIndex%4]
 distant.y=L*(.37+.16*rand())
 distantAt=t+(3.2+rand()*2.1)*100/scene.tempo
 }
 shots=shots.filter(([x,y,s])=>{
 let u=t-s;if(u>1.2)return false
 x-=u*H*.38;y+=u*H*.32
 let X=x+H*.17,B=y-H*.143,g=c.createLinearGradient(x,y,X,B);g.addColorStop(0,'#fff9ed');g.addColorStop(.3,'#9fc6ff91');g.addColorStop(1,'#809dff00')
 c.globalAlpha=sin(u/1.2*pi);line(x,y,X,B,g,1.7);glow(x,y,10,'140,186,255',.85);c.globalAlpha=1;return true
 })
 if(start!==null&&e>=next){
  if(next<0){
   for(const lane of (reduce?[.48]:[.2,.47,.8])){
    launch(lane)
    rockets.at(-1).s=t-.941-Math.min(0,e)
   }
   next=1
  }else{
   launch(e<4?.18+rand()*.64:rand()>.5?.82:.18)
   const cadence=e<5?(economy?.66:.49):cleanFinish?1.4+rand()*1.12:.93+.53*rand()
   next=e+cadence*(reduce?2:1)*100/scene.tempo
   if(!reduce&&!economy&&e>6&&!cleanFinish&&burstIndex%7===0)launch(.31+.38*rand())
  }
 }
 fireworks();renderFleet(z);canopy();c.restore()
 c.drawImage(shore,0,H-shoreH)
 c.save();c.globalCompositeOperation='lighter'
 for(const [x,y,r] of boardLamps){
  glow(x,y,r,'255,172,66',.55+.08*sin(3*t+x))
  glow(x,y+r*1.45,r*1.35,'255,183,97',.18)
 }
 c.restore()
 if(start!==null){
 let n=e<0?Math.ceil(-e):''
 if(e<0)$('arc').style.strokeDashoffset=clamp(1+e/10)
 else if(!document.body.className)document.body.className='playing'
 if(n!==previous){let el=$('num');el.textContent=n;el.style.animation='none';void el.offsetWidth;el.style.animation='beat 1s both';previous=n}
 if(e>3.3&&me&&!cleanFinish){
  if(!$('end').className){$('end').className='show';$('end').inert=false;$('view').hidden=false}
  showVerse()
 }
 }
}
pic.onload=()=>{
 setup();tick();document.addEventListener('visibilitychange',tick)
 let resizeTimer
 window.onresize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(setup,120)}
 requestAnimationFrame(frame)};pic.src='data:image/webp;base64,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'

setInterval(tick,500)
const bridge=window.midnightBridge
const requestLake=bridge?bridge.request:((...args)=>fetch(...args))
const hosted=bridge?bridge.ready:location.protocol==='https:'&&location.hostname.endsWith('.chatgpt.site')
const people=Object.keys(wishes)

let joined=[],blocked=[],me='',admin=false,boats=[],busy=false,revision=0
const normalize=input=>{
 const key=input.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
 return key==='renze1'?'Renze1':people.find(n=>n.toLowerCase()===(key==='jasmine'?'jazmine':key))
}
let privatePreview=false,seating={},pageIndex=0,selectedSeat=0
function roster(list){
 if(!list)return
 for(const n of list)if(!people.includes(n)){
  people.push(n);wishes[n]=null
  if(admin&&$('manage').open)$('recipient').add(new Option(n,n))
 }
}
function boatIds(){
 return Array.from(new Set(Object.keys(seating).map(i=>Math.ceil(Number(i)/2)))).sort((a,b)=>a-b)
}
function seatGroups(){
 return boatIds().map(id=>[seating[id*2-1],seating[id*2]].filter(Boolean))
}
function waitingList(){
 return people.filter(n=>!blocked.includes(n)&&!joined.includes(n)).sort()
}
function displayGroups(){
 const groups=seatGroups()
 if(!admin||!privatePreview)return groups
 const chart={...seating}
 for(const name of waitingList()){
  const single=Object.keys(chart).map(Number).find(p=>!chart[p%2?p+1:p-1])
  let pos=1
  if(single)pos=single%2?single+1:single-1
  else while(chart[pos])pos+=2
  chart[pos]=name
 }
 return [...new Set(Object.keys(chart).map(p=>Math.ceil(p/2)))].map(i=>[chart[2*i-1],chart[2*i]].filter(Boolean))
}
function togglePreview(on){
 privatePreview=on;pageIndex=0;$('previewShuffle').hidden=$('endPreview').hidden=!on
 refreshBoats()
 if(on)$('manage').close()
 else openAdmin()
}
$('previewEveryone').onclick=()=>{if(admin&&!busy)togglePreview(true)}
$('endPreview').onclick=()=>{if(admin)togglePreview(false)}
$('boardEveryone').onclick=()=>{
 const count=waitingList().length
 if(admin&&count&&confirm('Add '+count+' remaining guests to the shared lake? Everyone will see the boats.'))changeSeats({action:'boardAll'})
}
$('boardOne').onclick=()=>{
 const name=$('boardingName').value
 if(admin&&name)changeSeats({action:'boardOne',name})
}
function fleetStats(){
 const pending=waitingList(), select=$('boardingName')
 if(select.dataset.key!==JSON.stringify(pending)){
  const old=select.value
  select.dataset.key=JSON.stringify(pending)
  select.replaceChildren()
  for(const name of pending)select.add(new Option(name,name))
  if(pending.includes(old))select.value=old
  if(!pending.length)select.add(new Option('Everyone aboard',''))
 }
 $('boardOne').disabled=$('boardEveryone').disabled=select.disabled=!pending.length
 $('pendingCount').textContent=pending.length+' available · Preview is private. Adding seats updates everyone.'

 $('stats').textContent=joined.length+' aboard · '+boatIds().length+(boatIds().length===1?' boat · ':' boats · ')+people.length+' names · '+blocked.length+' blocked'
}
function seatChart(){
 if(!admin)return
 fleetStats()
 const list=$('seatChart'),ids=boatIds()
 list.replaceChildren()
 const picked=seating[selectedSeat]
 $('seatHelp').textContent=picked?'Moving '+picked+'. Choose an open seat to move or another person to swap.':ids.length?'Tap a passenger, then tap a seat to move or swap.':'The lake is empty. Boats appear when people enter.'
 $('dropSeat').hidden=$('cancelSeat').hidden=!picked
 $('clearSeats').hidden=!ids.length
 $('rejoin').hidden=joined.includes('Renze')
 for(const id of ids){
  const row=document.createElement('div')
  row.className='boatRow'
  const title=document.createElement('strong');title.textContent='Boat '+id
  const remove=document.createElement('button');remove.textContent='Remove boat'
  remove.className='danger'
  remove.onclick=()=>{if(confirm('Remove boat '+id+' and unseat its passengers? They can enter again.'))changeSeats({action:'boat',boat:id})}
  row.append(title,remove)
  for(const pos of [id*2-1,id*2]){
   const b=document.createElement('button'),name=seating[pos]
   b.textContent=name||'Open seat'
   b.disabled=!name&&!picked
   b.setAttribute('aria-pressed',String(selectedSeat===pos))
   b.onclick=()=>{
    if(!picked||pos===selectedSeat){selectedSeat=picked?0:pos;seatChart();return}
    changeSeats({action:'move',name:picked,to:pos})
   }
   row.append(b)
  }
  list.append(row)
 }
}
async function changeSeats(cmd){
 if(!admin||busy)return
 busy=true
 $('seatStatus').textContent='Saving…'
 try{
  await lake({...cmd,expected:seating},true)
  selectedSeat=0;seatChart();$('seatStatus').textContent='Seating saved.'
 }catch(e){
  $('seatStatus').textContent=e.message
  if(admin)await lake(null,true).catch(()=>{})
 }finally{busy=false}
}
$('dropSeat').onclick=()=>{
 const name=seating[selectedSeat]
 if(name&&confirm('Unseat '+name+'? Their letter and access will be kept.'))changeSeats({action:'unseat',name})
}
$('clearSeats').onclick=()=>{if(confirm('Reset the lake to Renze and Sarah? Blocked people stay off the lake. Names, letters and notes are kept.'))changeSeats({action:'clear'})}
$('cancelSeat').onclick=()=>{selectedSeat=0;seatChart()}
$('rejoin').onclick=()=>changeSeats({action:'join',name:'Renze1'})
$('addPerson').onsubmit=async event=>{
 event.preventDefault()
 if(!admin||busy)return
 const name=$('newName').value.normalize('NFKC').trim().replace(/\s+/g,' ')
 const message=$('newWish').value.trim(),quote=$('newQuote').value.trim(),avatar=$('newAvatar').value
 if(!name||!message||!quote){$('addStatus').textContent='Fill out all three fields.';return}
 busy=true
 try{
  await lake({action:'add',name,message,quote,avatar},true)
  $('recipient').value=name;loadEditor()
  $('addPerson').reset()
  $('boardingName').value=name;$('addStatus').textContent=name+' can enter by name, or you can add them under Arrange boats.'
 }catch(e){$('addStatus').textContent=e.message}finally{busy=false}
}
;(()=>{
 const button=$('importGuests')||document.createElement('button'),file=$('guestFile')||document.createElement('input'),status=$('importStatus')||document.createElement('p')
 if(!button.isConnected){
  button.type='button';button.textContent='Import guests (.json)'
  file.type='file';file.accept='.json';file.hidden=true
  status.setAttribute('role','status')
  $('addPerson').before(button,file,status)
 }
 const allowed=()=>admin&&me==='Renze1'&&$('manage').open
 button.onclick=()=>{if(allowed()&&!busy){file.value='';file.click()}}
 file.onchange=async()=>{
  const source=file.files[0]
  if(!allowed()||busy||!source)return
  let added=0,skipped=0
  busy=true;button.disabled=true
  try{
   if(source.size>150000)throw Error('Choose a smaller roster file.')
   const rows=JSON.parse(await source.text())
   if(!Array.isArray(rows)||!rows.length||rows.length>100)throw Error('Choose a roster of 1–100 guests.')
   for(const r of rows){
    if(!r||typeof r.name!=='string'||!/^[\p{L}][\p{L}\d _-]{0,29}$/u.test(r.name)||typeof r.message!=='string'||!r.message.trim()||r.message.length>500||typeof r.quote!=='string'||!r.quote.trim()||r.quote.length>200||!['cap','short','long','bun'].includes(r.avatar))throw Error('Invalid guest record. Review the file.')
   }
   if(!allowed())return
   await lake(null,true)
   const seen=new Set(people.map(n=>n.toLowerCase()).concat(['renze','renze1']))
   const fresh=rows.filter(r=>{const key=r.name.toLowerCase();if(seen.has(key))return false;seen.add(key);return true})
   skipped=rows.length-fresh.length
   if(fresh.length&&(!allowed()||!confirm('Add '+fresh.length+' guests? Existing names skipped: '+skipped+'\n\n'+fresh.map(r=>r.name).join(', ')+'\n\nAnyone entering a guest name can read its letter.')))return
   for(const {name,message,quote,avatar} of fresh){
    if(!allowed())throw Error('Import stopped.')
    status.textContent='Adding '+name+' ('+(added+1)+' of '+fresh.length+')…'
    await lake({action:'add',name,message,quote,avatar},true)
    added++
   }
   status.textContent=added+' added · '+skipped+' skipped. Review letters in Messages.'
  }catch(e){status.textContent=added+' added. '+e.message+' You can retry the file.'}
  finally{busy=false;button.disabled=false;file.value=''}
 }
})()
$('nextFleet').onclick=()=>{pageIndex=(pageIndex+1)%Math.max(1,Math.ceil(displayGroups().length/19));refreshBoats()}
// Coordinates are local. Seat numbers and the seating chart stay on the server.
let viewSeed=(Math.random()*4294967296)>>>0
const charts=new Map()
const nameMeasure=document.createElement('canvas').getContext('2d')
nameMeasure.font='450 100px system-ui'
function shuffleView(){
 viewSeed=(viewSeed+0x9e3779b9)>>>0
 charts.clear()
 if($('list').open)$('list').close()
 if($('manage').open)$('manage').close()
 refreshBoats()
}
for(const button of document.querySelectorAll('[data-shuffle]'))button.onclick=shuffleView
function refreshBoats(){
 const all=displayGroups(),pages=Math.max(1,Math.ceil(all.length/19))
 pageIndex=Math.min(pageIndex,pages-1)
 const groups=all.slice(pageIndex*19,pageIndex*19+19)
 $('nextFleet').hidden=pages<=1
 $('nextFleet').textContent='Boats '+(pageIndex+1)+'/'+pages+' →'
 $('fleet').className=groups.length>8?'dense':''
 $('fleet').replaceChildren()
 boats=[]
 groups.forEach((names,i)=>{
  const label=document.createElement('button')
  label.className=names.includes(admin?'Renze':me)?'self':''
  names.forEach((name,k)=>{
   if(k){let sep=document.createElement('i');sep.textContent=' · ';label.append(sep)}
   const span=document.createElement('span');span.textContent=name;label.append(span)
  })
  label.title=names.join(' · ')
  label.onclick=()=>showBoat(names)
  label.setAttribute('aria-label',(admin||names.includes(me)?'Read wish · ':'Boat · ')+names.join(' and '))
  $('fleet').append(label)
  boats.push({names,label,slot:i,phase:i*4.3+viewSeed%17})
 })
 $('all').onclick=()=>showList()
}
function chartFor(width,height,count,index=0){
 const mobile=width/height<.9,dense=count>8
 const shore=height*(mobile?.54:.594),lake=height-shore
 const key=[width,height,dense,index].join('/')
 if(charts.has(key))return charts.get(key)
 let state=viewSeed^(index*4049)
 function random(){
  state=(Math.imul(1664525,state)+1013904223)>>>0
  return state/4294967296
 }
 const short=height<500
 // A boat's footprint includes the lantern, label, drift and countdown zoom.
 // Vary the distribution between depth bands, leaving space for both banks.
 const tall=mobile||width<780&&height>600
 const counts=dense?(tall?(random()<.5?[5,4,4,3,3]:[4,5,4,3,3]):
  (width>1160&&random()<.55?[8,6,5]:[9,6,4])):
  (tall?[3,3,2]:random()<.5?[3,3,2]:[4,2,2])
 const bands=counts.length
 const gap=lake*(short?.81:.843)/bands
 const font=dense?Math.min(13,Math.max(8.7,width*.026),Math.max(8.5,gap*.205)):Math.min(14,Math.max(10,width*.029),Math.max(8.5,gap*.235))
 const labelH=Math.ceil(font*2.23)+6
 const pad=short?3:5
 const cellLimit=gap-labelH-pad
 const scale=Math.min(width*(dense?(tall?.00132:.00087):(tall?.00204:.00126)),height*(dense?.00148:.00195))
 const points=[]
 for(let row=0;row<bands;row++){
  const n=counts[row],last=row===bands-1
  const left=last?(tall?.325:.36):row===0?.033:row===1&&tall?.043:tall&&row===2?.044:tall?.302:.202
  const right=last?(tall?.935:.918):.966
  const space=(right-left)*width
  const column=space/n
  const centerDepth=(short?.04:.015)+(row+.64)*gap/lake
  const nominal=scale*(.385+.978*centerDepth)
  const weight=row/(bands-1)
  const unit=Math.min(nominal,column/149,Math.max(.16,cellLimit/49*(.67+.31*weight)))
  const radius=Math.max(unit*64,Math.min(column*.447,(font*6.3+9)/2+unit*7))
  const free=Math.max(0,space-n*2*radius)
  // Weighted random gaps produce asymmetric groups without risking crossings.
  const gaps=Array.from({length:n+1},()=>.18+random()**1.7)
  const total=gaps.reduce((a,b)=>a+b,0)
  let x=left*width
  const base=shore+(short?.04:.015)*lake+row*gap
  const allowance=Math.max(0,gap-labelH-unit*46-pad)
  let lastVertical=.5
  for(let col=0;col<n;col++){
   x+=free*gaps[col]/total+radius
   let vertical=random()
   if(Math.abs(vertical-lastVertical)<.24)vertical=(vertical+.48)%1
   lastVertical=vertical
   const y=base+labelH+pad+unit*40+allowance*vertical
   const depth=(y-shore)/lake
   const u=unit*(.89+.11*vertical)
   points.push({x,y,depth,unit:u,labelWidth:Math.floor(radius*2-14*u-1),font,row})
   x+=radius
  }
 }
 // Offset entire footprints within their free space. Each proposal is
 // checked at maximum roll, nameplate height, camera zoom and lateral drift.
 const bounds=p=>({
  left:p.x-Math.max(p.unit*54,p.labelWidth/2)-7*p.unit,
  right:p.x+Math.max(p.unit*54,p.labelWidth/2)+7*p.unit,
  top:p.y-labelH-41*p.unit-3,bottom:p.y+6*p.unit
 })
 for(const p of points){
  const x=p.x,y=p.y
  const residents=points.filter(q=>q!==p).map(bounds)
  const margin=Math.min(7,gap*.063)
  for(let k=0;k<26;k++){
   const dx=(random()-.5)*width*(dense?.083:.136)
   const dy=(random()-.5)*gap*(dense?.77:.85)
   const q={...p,x:x+dx,y:y+dy}
   const box=bounds(q)
   if(box.top<shore+1||box.bottom>shore+lake*.87)continue
   if(box.left<width*.032||box.right>width*.968)continue
   if(box.left<width*(mobile?.287:.193)&&box.bottom>shore+lake*(mobile?.58:.285))continue
   if(box.left<width*(mobile?.417:.355)&&box.bottom>shore+lake*(mobile?.84:.73))continue
   if(box.right>width*.902&&box.bottom>shore+lake*(mobile?.83:.67))continue
   if(residents.some(b=>box.left<b.right+margin&&b.left<box.right+margin&&box.top<b.bottom+margin&&b.top<box.bottom+margin))continue
   p.x=q.x;p.y=q.y;p.depth=(p.y-shore)/lake
   break
  }
 }
 // Prefer a central anchorage for the first pair. Fill distant gaps before
 // nearby ones so the first few arrivals also look balanced.
 const ordered=[]
 while(points.length){
  let best=-Infinity,at=0
  points.forEach((p,i)=>{
   const a=p.x/width,b=p.depth
   const distance=ordered.length?Math.min(...ordered.map(q=>Math.hypot((p.x-q.x)/width,(b-q.depth)*.92))):
     -Math.hypot(a-.51,b-.49)
   const score=distance+random()*(ordered.length?.19:.125)
   if(score>best){best=score;at=i}
  })
  ordered.push(points.splice(at,1)[0])
 }
 if(charts.size>10)charts.clear()
 charts.set(key,ordered)
 return ordered
}
function renderFleet(z){
 const ratio=W/innerWidth,zoom=1+z*.048
 if(!me){
  const u=Math.min(W*.00222,H*.00228),m=motion(0)
  boat(u,W*((W/H<.9?.53:.645)+.045*sin(viewSeed))+u*(8*sin(t*.38)+m.surge),L+(H-L)*(.49+.055*cos(viewSeed))+u*m.lift,['Renze','Sarah'],0,m.roll)
  return
 }
 if(!boats.length)return
 const points=chartFor(innerWidth,innerHeight,boats.length,pageIndex)
 for(const entry of boats){
  const {label,slot,phase}=entry,p=points[slot]
  const only=boats.length===1
  const u=only?Math.min(innerWidth*.00255,innerHeight*.00235):p.unit
  const drift=reduce?0:sin(t*.37+phase)*.72+.28*sin(t*.74+phase*11)
  const m=motion(phase)
  const baseX=only?innerWidth*(.5+.093*sin(viewSeed*1.39)):p.x
  const baseY=only?innerHeight*(.765+.047*cos(viewSeed*2.29)):p.y
  const x=baseX+u*(3*drift+m.surge),y=baseY+u*m.lift
  if(entry.point!==p){
   entry.point=p
   label.style.maxWidth=(only?innerWidth*.7:p.labelWidth)+'px'
   const length=Math.max(...entry.names.map(n=>nameMeasure.measureText(n).width/100+.15))
   label.style.fontSize=(only?Math.min(15,Math.max(12,innerWidth*.011)):Math.min(p.font,Math.max(8,(p.labelWidth-8)/length)))+'px'
  }
  boat(u*ratio,x*ratio,y*ratio,entry.names,phase,m.roll)
  label.style.transform='translate('+(x*zoom-innerWidth*.024*z)+'px,'+((y-37*u)*zoom-3)+'px) translate(-50%,-100%)'
 }
}
function present(id){if(!$(id).open)$(id).showModal()}
let hintTimeout
function showBoat(names){
 if(admin)return names.length===1?readLetter(names[0]):showList(names)
 if(names.includes(me))return readLetter(me)
 $('privateHint').textContent='This boat belongs to '+names.join(' and ')+'.'
 $('privateHint').hidden=false
 clearTimeout(hintTimeout)
 hintTimeout=setTimeout(()=>$('privateHint').hidden=true,2400)
}
function readLetter(name){
 if(!hosted||!me||(!admin&&name!==me)||blocked.includes(name)||!wishes[name])return
 const [message,quote]=wishes[name];$('letter').dataset.name=name
 $('address').textContent='Dear '+name+','
 $('personal').textContent=message
 $('quote').textContent='“'+quote+'”'
 $('joinLake').textContent=$('list').open?'Back to names':'Back to the lake'
 present('letter')
}
function showList(subset=null){
 $('people').replaceChildren()
 $('listTitle').textContent=subset?'Two wishes':'Guest list'
 $('sync').textContent=subset?'Choose a name to open a letter.':(hosted?'Shared lake':'This device')+' · '+(joined.length)+' aboard'
 $('classPhoto').hidden=!!subset||!boats.length
 for(const name of subset||people.filter(n=>!blocked.includes(n))){
  const button=document.createElement('button'),small=document.createElement('small')
  button.textContent=name
  const aboard=joined.includes(name)
  button.disabled=!admin&&name!==me
  small.textContent=name===me?'My wish':button.disabled?(aboard?'Aboard':'Not aboard'): 'Read wish'
  button.append(small);button.onclick=()=>readLetter(name);$('people').append(button)
 }
 present('list')
}
function leave(){
 $('exitShow').hidden=true
 if(!live){start=null;realShow=false;$('back').hidden=true;$('waiting').hidden=false;$('dial').hidden=true}
 document.body.className=''
 $('addPerson').reset();$('seatChart').replaceChildren();$('addStatus').textContent='';$('seatStatus').textContent=''
 if(bridge)bridge.logout()
 else if(me==='Renze1'&&ownerToken)unlockRequest({logout:true}).catch(()=>{})
 ownerToken='';specialAccounts=[];$('specialEmail').value=''
 $('connection').hidden=true
 me='';admin=false;privatePreview=false;$('previewShuffle').hidden=$('endPreview').hidden=true;seating={};boats=[];joined=[];pageIndex=0;selectedSeat=0;revision++;revealLake();resetMessage();$('end').className='';$('view').hidden=true
 $('share').hidden=true;$('privateHint').hidden=true
 for(const id of ['messageEdit','quoteEdit','chat','adminNote','address','personal','quote']){
  $(id).value='';$(id).textContent=''
 }
 if(hosted)for(const key of people)wishes[key]=null
 $('recipient').replaceChildren();$('people').replaceChildren()
 $('words').value=$('words').defaultValue
 $('personal').textContent=''
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 clearTake();clearListen();code='';clearInvite();boardSession++;boardRequest++;checking=false;boardVersion=null
 $('pass').value='';$('pass').hidden=false;$('notes').replaceChildren();$('draft').value='';$('pin').disabled=false
 $('mine').hidden=false;$('myAdmin').hidden=true
 $('gate').hidden=false;$('crew').hidden=true;$('fleet').replaceChildren()
 $('guest').value='';$('error').textContent='';$('guest').focus()
}
let settings={announcement:'',paused:0}
function update(data){
 if(data.avatars)avatarOverrides=data.avatars
 applyScene(data.scene)
 if(data.settings)settings=data.settings
 if(data.special)specialAccounts=data.special
 const lastRoster=people.length,oldBlocked=JSON.stringify(blocked)
 roster(data.roster)
 const changed=JSON.stringify(seating)!==JSON.stringify(data.seats)
 seating=data.seats;joined=Object.values(seating);blocked=data.blocked
 for(const row of data.letters){
  if(row.name==='@finale'){
   let elapsed=0
   const script=JSON.parse(row.message).map(line=>{let x=[elapsed,line];elapsed+=Math.max(3.1,line.length*.125);return x})
   if(JSON.stringify(script)!==JSON.stringify(verses)){verses.splice(0,verses.length,...script);verseIndex=-1}
  }else if(people.includes(row.name))wishes[row.name]=[row.message,row.quote]
 }
 if(me&&blocked.includes(me)){leave();$('error').textContent='This seat is unavailable.';return}
 if(me&&(changed||privatePreview&&(lastRoster!==people.length||oldBlocked!==JSON.stringify(blocked)))){
  selectedSeat=0;refreshBoats()
  if(admin)seatChart()
 }
 if(admin)fleetStats()
 if($('letter').open&&people.includes($('letter').dataset.name)){
  const n=$('letter').dataset.name
  if(blocked.includes(n))$('letter').close()
  else readLetter(n)
 }
}
async function lake(data=null,manage=false){
 const current=++revision
 if(!hosted)throw Error('Check that config.js is in the same folder as index.html.')
 const profile=manage?(me||pendingName):(data?.name||me)
 const headers=authHeaders(profile)
 const reply=await requestLake(manage?'/lake/admin':'/lake/arrivals',data?{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store',headers})
 if(current!==revision)throw Error('Session changed.')
 if(reply.status===401||reply.status===403){
  if(me&&revision===current)leave()
  throw Error(profile==='Renze1'?'Your account is not linked to Renze1. Check renze1.sql.':'This seat is unavailable. Ask Renze1 to check lake access.')
 }
 if(!reply.ok){
  const error=await reply.json().catch(()=>({}))
  throw Error(error.error||'Check the name, message and quote. Names must start with a letter.')
 }
 const state=await reply.json()
 if(current!==revision)throw Error("Session changed.")
 if(!state.seats)throw Error('Run the new supabase.sql before signing in.')
 update(state);return state
}
let ownerToken='',pendingName='',specialAccounts=[]
async function unlockRequest(data){
 const reply=await requestLake('/lake/unlock',data?{method:'POST',headers:{...authHeaders('Renze1'),'Content-Type':'application/json'},body:JSON.stringify(data)}:{headers:authHeaders('Renze1'),cache:'no-store'})
 if(!reply.ok)throw Error(data?'Check your site password and try again.':'Use the signed-in site owner account to open Renze1.')
 return reply.json()
}
async function arrive(who){
 const isAdmin=who==='Renze1'
 await lake({action:'join',name:who},isAdmin)
 if(blocked.includes(who))throw Error('This seat is unavailable.')
 me=who;admin=isAdmin
 pageIndex=Math.max(0,Math.floor(seatGroups().findIndex(group=>group.includes(admin?'Renze':me))/19))
 $('mine').hidden=false;$('myAdmin').hidden=!admin;$('share').hidden=!admin;$('manageTitle').textContent='Renze · Admin'
 $('switch').textContent='Sign out'
 $('gate').hidden=true;$('crew').hidden=false
 $('guest').value='';$('error').textContent=''
 if($('unlock').open)$('unlock').close()
 resetMessage()
 refreshBoats()
 if(isAdmin)openAdmin()
 else if(Math.abs(target-Date.now())>14000)readLetter(me)
}
$('boarding').onsubmit=async ev=>{
 ev.preventDefault()
 if(busy||me)return
 let who=normalize($('guest').value)
 if(!who&&hosted){
  busy=true
  try{roster((await (await requestLake('/lake/scene')).json()).roster);who=normalize($('guest').value)}catch(e){showSetup(e);return}finally{busy=false}
 }
 if(who==='Renze'){$('error').textContent='Renze, sign in with renze1.';return}
 if(!who){$('error').textContent='Enter your name as it appears on the guest list.';return}
 busy=true;$('enter').disabled=true;$('error').textContent='Opening the lake…'
 audio()
 try{
  if(who==='Renze1'){
   const owner=true,info={}
   pendingName=who
   $('lockTitle').textContent=who+' · '+(info.setup?'Set password':'Sign in')
   $('lockInfo').textContent=info.setup?'Create a new password just for this site. Use at least 12 characters. Never enter your Gmail password.':owner?'Use your Midnight Wishes password.':'Sign in with the account Renze1 assigned to you and use the site password they sent you.'
   $('accountEmail').value=info.email||''
   $('emailLabel').hidden=!bridge&&!owner
   if(bridge){$('accountEmail').readOnly=false;$('accountEmail').required=true;$('lockInfo').textContent='Use the account email and password assigned to '+who+'.'}
   $('pass').autocomplete=info.setup?'new-password':'current-password'
   $('pass').value='';$('repeat').value='';$('repeatLabel').hidden=!info.setup
   $('repeat').required=!!info.setup
   $('lockError').textContent='';$('continue').textContent=info.setup?'Set password & enter':'Sign in'
   present('unlock');$('pass').focus()
  }else{
   code='';await arrive(who)
  }
 }catch(e){showSetup(e)}
 finally{busy=false;$('enter').disabled=false;if($('error').textContent==='Opening the lake…')$('error').textContent=''}
}
$('unlockForm').onsubmit=async ev=>{
 ev.preventDefault()
 if(busy||!pendingName)return
 busy=true;$('continue').disabled=true
 const name=pendingName
 try{
  if(name!=='Renze1')return
  if(bridge)await bridge.login($('accountEmail').value.trim(),$('pass').value)
  else if(name==='Renze1'){
   const password=$('pass').value
   if(!$('repeatLabel').hidden&&password!==$('repeat').value)throw Error('Your two passwords don’t match.')
   ownerToken=(await unlockRequest({password,confirm:$('repeat').value})).token
  }else code=$('pass').value.trim().toLowerCase()
  if($('unlock').open)await arrive(name);else if(bridge)bridge.logout()
 }catch(e){if(bridge)bridge.logout();$('pass').value='';$('lockError').textContent=e.message}
 finally{busy=false;$('continue').disabled=false}
}
$('unlock').addEventListener('close',()=>{pendingName='';$('pass').value='';$('repeat').value='';$('accountEmail').value=''})
$('guest').oninput=()=>{$('error').textContent=''}
$('switch').onclick=leave
$('mine').onclick=()=>readLetter(admin?'Renze':me)
$('myAdmin').onclick=openAdmin
$('joinLake').onclick=()=>$('letter').close()
for(const close of document.querySelectorAll('.dismiss'))close.onclick=()=>close.closest('dialog').close()
setInterval(async()=>{
 if(!hosted||!me||me==='Preview'||busy||document.hidden)return
 try{await lake(null,admin);$('connection').hidden=true}catch{$('connection').hidden=false}
},6000)
function loadEditor(){
 fleetStats()
 const n=$('recipient').value,final=n==='@finale'
 $('avatarLabel').hidden=final
 if(!final)$('avatarEdit').value=avatarFor(n)
 clearInvite();$('issue').hidden=true
 $('specialEmailLabel').hidden=$('issue').hidden
 $('specialEmail').value=specialAccounts.find(item=>item.name===n)?.email||''
 $('instructions').textContent=final?'One phrase per line · up to 20 lines of 65 characters':'New Year wish'
 $('messageEdit').maxLength=final?1320:500
 $('messageEdit').value=final?verses.map(v=>v[1]).join('\n'):wishes[n][0]
 $('quoteLabel').hidden=final;$('remove').hidden=final||n===me||n==='Renze'
 $('quoteEdit').value=final?'':wishes[n][1]
 $('remove').textContent=blocked.includes(n)?'Restore access':'Block access'
 $('adminNote').textContent=''
}
function fillShow(value){
 $('editWelcome').value=value.welcome;$('editTitle').value=value.title;$('editPalette').value=value.palette
 for(const key of ['cloud','water','tempo']){
  const input=$(key+'Rate')
  input.value=value[key]
  input.oninput=()=>$(key+'Level').textContent=input.value+'%'
  input.oninput()
 }
}
$('defaults').onclick=()=>fillShow(originalScene)
$('saveShow').onclick=async()=>{
 if(!admin||busy)return
 const next={welcome:$('editWelcome').value.trim(),title:$('editTitle').value.trim(),palette:$('editPalette').value}
 if(!next.title||!next.welcome){$('showStatus').textContent='Fill in both text fields.';return}
 for(const k of ['cloud','water','tempo'])next[k]=Number($(k+'Rate').value)
 busy=true;$('showStatus').textContent='Saving…'
 try{await lake({action:'scene',scene:next},true);$('showStatus').textContent='Saved for everyone.'}
 catch(e){$('showStatus').textContent=e.message}finally{busy=false}
}
function adminPanel(id){
 if(!admin)return
 for(const button of document.querySelectorAll('#manage .tools button')){
  const panel=$(button.getAttribute('aria-controls')),current=panel.id===id
  panel.hidden=!current
  if(panel.tagName==='DETAILS')panel.open=current
  button.setAttribute('aria-pressed',String(current))
 }
 if(id==='schedulePanel'){
  if(!$('invitation').value)$('invitation').value='Happy New Year, everyone! ✨ Join me on the lake for the countdown and fireworks at midnight Philippine time. '+location.origin+location.pathname
  if(!$('plannedAt').value)$('plannedAt').value=[philippineTime(Date.now()+660000),'2026-12-31T23:50'].sort().pop()
  $('timerInstall').open=document.documentElement.dataset.wishTimer!=='2'
  refreshQueue()
 }else closeSchedule()
 $('manage').scrollTop=0
}
for(const button of document.querySelectorAll('#manage .tools button')){
 button.onclick=()=>adminPanel(button.getAttribute('aria-controls'))
}
function openAdmin(){
 if(!admin)return
 $('seatsPanel').open=true;$('newPanel').open=false;selectedSeat=0;seatChart()
 $('showPanel').open=false;fillShow(scene);$('showStatus').textContent=''
 $('settingsPanel').open=false
 $('announcementEdit').value=settings.announcement
 $('pauseBoard').checked=!!settings.paused
 $('findGuest').value=$('searchStatus').textContent=$('boardSaved').textContent=''
 const select=$('recipient');select.replaceChildren()
 for(const name of ['@finale',...people])select.add(new Option(name==='@finale'?'Fireworks message':name,name))
 loadEditor();adminPanel('seatsPanel');present('manage')
}

$('findGuest').oninput=()=>{
 const q=$('findGuest').value.trim().toLowerCase()
 const hit=q?people.find(n=>n.toLowerCase().startsWith(q))||people.find(n=>n.toLowerCase().includes(q)):'@finale'
 $('searchStatus').textContent=hit?'':'No matching name'
 if(hit&&hit!==$('recipient').value){$('recipient').value=hit;loadEditor()}
}
$('saveBoard').onclick=async()=>{
 if(!admin||busy)return
 busy=true;$('boardSaved').textContent='Saving…'
 try{
  await lake({action:'settings',announcement:$('announcementEdit').value,paused:$('pauseBoard').checked},true)
  $('boardSaved').textContent='Board settings saved.'
 }catch(e){$('boardSaved').textContent=e.message}
 finally{busy=false}
}
$('recipient').onchange=loadEditor
async function editLake(remove){
 if(!admin||busy)return
 const name=$('recipient').value,final=name==='@finale'
 const action=remove?(blocked.includes(name)?'restore':'remove'):final?'finale':'save'
 if(action==='remove'&&!confirm('Remove '+name+' from the lake and prevent re-entry until you restore access?'))return
 const raw=$('messageEdit').value.trim(),message=final?raw.split(/\n/).map(x=>x.trim()).filter(Boolean):raw,quote=$('quoteEdit').value.trim()
 if(!remove&&(!raw||(!final&&!quote)||(final&&(message.length>20||message.some(x=>x.length>65))))){$('adminNote').textContent='Check the length and fill in each field.';return}
 busy=true;$('adminNote').textContent='Saving…'
 try{await lake({action,name,message,quote,avatar:$('avatarEdit').value},true);loadEditor();$('adminNote').textContent='Saved to the shared lake.'}
 catch(e){$('adminNote').textContent=e.message}
 finally{busy=false}
}
$('publishEdit').onclick=()=>editLake(false)
$('remove').onclick=()=>editLake(true)

let code='',boardVersion=null,checking=false
const deviceKeys=new Map()
function deviceKey(name){
 if(!deviceKeys.has(name)){
  const key='midnight:'+location.pathname+':'+name
  let token=''
  try{token=localStorage.getItem(key)}catch{}
  if(!/^[a-f0-9]{64}$/.test(token)){
   token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
   try{localStorage.setItem(key,token)}catch{$('ownership').textContent='Storage unavailable. You can delete your own notes until you reload.'}
  }
  deviceKeys.set(name,token)
 }
 return deviceKeys.get(name)
}
function authHeaders(profile){
 return profile==='Renze1'?{'X-Lake-Profile':profile,'X-Lake-Lock':ownerToken}:{'X-Lake-Profile':profile,'X-Lake-Code':code,'X-Lake-Device':deviceKey(profile)}
}
function clearInvite(){
 $('issued').value='';$('inviteBox').hidden=true
}
$('manage').addEventListener('close',clearInvite)
let voice=null,rec=null,take=0,listenId=0,recordClock
const voiceHelp='Up to 20 seconds. Everyone on the board can listen after you pin it.'
function playClip(player,bytes){
 const header=new ArrayBuffer(44),d=new DataView(header)
 for(const [i,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let n=0;n<str.length;n++)d.setUint8(i+n,str.charCodeAt(n))
 for(const [i,v] of [[4,36+bytes.length],[16,16],[24,16000],[28,32000],[40,bytes.length]])d.setUint32(i,v,true)
 for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])d.setUint16(i,v,true)
 player.src=URL.createObjectURL(new Blob([header,bytes],{type:'audio/wav'}))
 player.hidden=false
}
function freeClip(player){
 if(player.src){player.pause();URL.revokeObjectURL(player.src);player.removeAttribute('src');player.load()}
 player.hidden=true
}
function micIdle(){
 clearInterval(recordClock);rec=null
 $('record').disabled=false;$('record').textContent='● Record voice'
 $('record').setAttribute('aria-pressed','false')
 $('pin').disabled=false
 music.volume=.55
}
function clearTake(){
 take++;$('record').hidden=false
 if(rec){if(rec.state==='recording')rec.stop();rec.stream.getTracks().forEach(track=>track.stop())}
 micIdle();voice=null;freeClip($('previewClip'));$('discard').hidden=true
 $('micHint').textContent=voiceHelp
}
$('discard').onclick=clearTake
$('record').onclick=async()=>{
 if(rec){if(rec.state==='recording')rec.stop();return}
 clearTake()
 const id=take
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder||!window.OfflineAudioContext){
  $('micHint').textContent='Voice recording needs a supported browser. Open the live site directly in Safari or Chrome.';return
 }
 $('pin').disabled=$('record').disabled=true
 $('micHint').textContent='Waiting for microphone permission…'
 let stream
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
  if(id!==take){stream.getTracks().forEach(track=>track.stop());return}
  const recorder=rec=new MediaRecorder(stream),parts=[]
  recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  recorder.onstop=async()=>{
   stream.getTracks().forEach(track=>track.stop())
   if(id!==take)return
   clearInterval(recordClock);$('record').disabled=true;$('micHint').textContent='Preparing preview…'
   try{
    const ctx=new OfflineAudioContext(1,320000,16000)
    const decoded=await ctx.decodeAudioData(await new Blob(parts).arrayBuffer())
    if(id!==take)return
    const n=Math.min(decoded.length,320000),pcm=new Uint8Array(n*2),view=new DataView(pcm.buffer)
    if(n<1600)throw Error()
    const samples=decoded.getChannelData(0)
    for(let i=0;i<n;i++)view.setInt16(i*2,Math.max(-1,Math.min(1,samples[i]))*32767,true)
    let raw=''
    for(let i=0;i<pcm.length;i+=8192)raw+=String.fromCharCode(...pcm.subarray(i,i+8192))
    playClip($('previewClip'),pcm)
    voice=btoa(raw);$('record').hidden=true;$('discard').hidden=false
    $('micHint').textContent='Listen before pinning · '+Math.ceil(n/16000)+'s · shared with everyone here'
   }catch{$('micHint').textContent='Couldn’t prepare that clip. Please try recording again.'}
   finally{if(id===take)micIdle()}
  }
  music.volume=0
  recorder.start()
  $('record').disabled=false;$('record').setAttribute('aria-pressed','true')
  $('record').textContent='■ Stop recording'
  const start=Date.now()
  $('micHint').textContent='Recording · 20s left'
  recordClock=setInterval(()=>{
   const remaining=20-Math.floor((Date.now()-start)/1000)
   $('micHint').textContent='Recording · '+remaining+'s left'
   if(remaining<=0&&recorder.state==='recording')recorder.stop()
  },200)
 }catch{
  stream?.getTracks().forEach(track=>track.stop())
  if(id===take){micIdle();$('micHint').textContent='Microphone unavailable. Allow access in your browser or leave a written note.'}
 }
}
function clearListen(){listenId++;freeClip($('listen'));$('listenHint').textContent=''}
async function listenTo(row){
 clearListen()
 if(!row.seconds)return
 const id=listenId
 $('listenHint').textContent='Loading voice message…'
 try{
  const res=await requestLake('/lake/board?voice='+encodeURIComponent(row.id),{headers:authHeaders(me),cache:'no-store'})
  if(!res.ok)throw Error()
  const raw=atob((await res.json()).voice)
  if(id!==listenId)return
  playClip($('listen'),Uint8Array.from(raw,c=>c.charCodeAt(0)))
  $('listenHint').textContent='Voice message · '+row.seconds+'s'
 }catch{if(id===listenId)$('listenHint').textContent='Recording unavailable. Reopen the note to retry.'}
}
for(const player of [$('previewClip'),$('listen')]){
 player.onplay=()=>{music.volume=.06}
 player.onpause=()=>{if(!rec)music.volume=.55}
}
$('reader').addEventListener('close',clearListen)
$('board').addEventListener('close',clearTake)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec?.state==='recording')rec.stop()})
function compose(on){
 clearTake()
 $('postNote').hidden=!on;$('wall').hidden=on
 $('byline').textContent='From '+(admin?'Renze':me)+' · visible to everyone here'
 $('counter').textContent=$('draft').value.length+' / 500'
 if(on)$('draft').focus()
}
$('write').onclick=()=>compose(true)
$('cancelNote').onclick=()=>compose(false)
$('draft').oninput=()=>{$('counter').textContent=$('draft').value.length+' / 500'}
$('refresh').onclick=()=>{boardVersion=null;loadBoard()}
$('toWall').onclick=()=>$('reader').close()
function boardDisplay(rows){
 const version=rows.map(r=>r.id).join(',')
 if(version===boardVersion)return
 boardVersion=version
 $('notes').replaceChildren()
 for(const row of rows){
  const post=document.createElement('button'),by=document.createElement('strong'),text=document.createElement('span')
  post.className='paper'
  by.textContent='From '+row.author
  text.textContent=(row.seconds?'▶ '+row.seconds+'s · ':'')+row.body;post.append(text,by)
  post.onclick=()=>{
   $('readerText').textContent=row.body
   $('fromName').textContent='From '+row.author
   $('stamp').textContent=new Date(row.created).toLocaleString('en-PH',{timeZone:'Asia/Manila',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})+' PHT'
   $('deleteNote').hidden=!(admin||row.mine)
   $('deleteNote').onclick=()=>{if((admin||row.mine)&&confirm('Remove this note from the wish board?')){$('reader').close();loadBoard({action:'delete',id:row.id})}}
   present('reader');listenTo(row)
  }
  $('notes').append(post)
 }
}
async function loadBoard(change){
 if(!me||!hosted||(!change&&checking))return
 const person=me,session=boardSession
 const requestId=++boardRequest
 checking=true
 if(change)$('pin').disabled=true
 try{
  const headers=authHeaders(person)
  const resp=await requestLake('/lake/board',change?{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(change)}:{headers,cache:'no-store'})
  if(session!==boardSession||person!==me||requestId!==boardRequest)return
  if(resp.status===403&&change?.action==='delete')throw Error('You can remove only your own notes from this browser.')
  if(resp.status===401||resp.status===403){leave();return}
  if(resp.status===409)throw Error('New notes are paused. Your draft is still here.')
  if(resp.status===429)throw Error('Please wait ten seconds between notes.')
  if(!resp.ok)throw Error('Could not reach the board. Please try again.')
  const state=await resp.json()
  if(session!==boardSession||person!==me||requestId!==boardRequest)return
  settings=state.settings
  $('pinned').hidden=!settings.announcement
  $('pinned').textContent='From your host · '+settings.announcement
  $('write').hidden=!!settings.paused
  boardDisplay(state.notes)
  if(change?.action==='post'){$('draft').value='';compose(false);$('notes').scrollTop=0}
  $('boardStatus').textContent=settings.paused?'New notes are paused. Tap a note to read it.':state.notes.length?'Tap a note to read it. Everyone here can see this board.':'Leave a written wish or a voice note for everyone.'
 }catch(e){if(session===boardSession)$('boardStatus').textContent=e.message}
 finally{if(requestId===boardRequest){checking=false;if(change)$('pin').disabled=false}}
}
let boardSession=0,boardRequest=0
$('boardButton').onclick=$('shoreButton').onclick=()=>{
 if(!hosted||me==='Preview'){
  $('privateHint').textContent='Enter your name at the entrance to open the wish board.'
  $('privateHint').hidden=false;clearTimeout(hintTimeout);hintTimeout=setTimeout(()=>$('privateHint').hidden=true,2800);return
 }
 if(!me){$('guest').focus();$('error').textContent='Enter your name to open the wish board.';return}
 compose(false);boardVersion=null;present('board');loadBoard()
}
$('postNote').onsubmit=event=>{
 event.preventDefault()
 const body=$('draft').value.trim()
 if((body||voice)&&!$('pin').disabled)loadBoard({action:'post',body:body||'Voice message',voice})
 else if(!body&&!voice)$('micHint').textContent='Write a wish or record a voice message first.'
}
setInterval(()=>{if(!document.hidden&&$('board').open&&$('postNote').hidden&&!$('reader').open)loadBoard()},5000)

tick()
function showSetup(e){
 if(me)return
 $('error').textContent=e.message==='Failed to fetch'?'Can’t connect to Supabase. Check your connection and reload.':e.message
 $('localShow').hidden=false
}
$('error').textContent=''
$('exitShow').onclick=leave
$('localShow').onclick=()=>{
 if(busy||me)return
 $('exitShow').hidden=false

 audio();$('gate').hidden=true;me='Preview';seating={1:'Renze',2:'Sarah'};refreshBoats()
 if(!live)begin(5)
 else if(!realShow||t-start>3.3)begin(0)
}
if(hosted)requestLake('/lake/scene',{cache:'no-store'}).then(r=>r.json()).then(v=>{
 if(!me){applyScene(v?.scene);roster(v?.roster)}
 if(v?.version!==4)showSetup(Error('Update Supabase using the included supabase.sql file.'))
}).catch(showSetup)
else showSetup(Error('Check that config.js is beside index.html.'))
const note=msg=>$('note').textContent=msg
$('view').onclick=()=>{
 if(cleanFinish){clearLake();return}
 const hide=document.body.classList.toggle('clear')
 if(hide)hiddenAt=t
 else if(hiddenAt!==null){messageStart+=t-hiddenAt;hiddenAt=null}
 $('end').inert=hide;$('view').textContent=hide?'Show message':'Hide message'
}
$('share').onclick=()=>{if(admin)$('plan').showModal()}
$('close').onclick=()=>$('plan').close()
music.addEventListener('playing',()=>$('sound').dataset.on='true')
music.addEventListener('pause',()=>$('sound').dataset.on='false')
function group(){
 const input=$('chat').value.trim()
 if(!input)return 'https://www.facebook.com/messages/'
 try{
 const u=new URL(input)
 if(u.protocol==='https:'&&!u.username&&!u.password&&
 (/^(www\.)?messenger\.com$/.test(u.hostname)&&/^\/(t|e2ee\/t)\//.test(u.pathname)||/^(www\.|m\.)?facebook\.com$/.test(u.hostname)&&u.pathname.startsWith('/messages/')||u.hostname==='m.me'))return u.href
 }catch{}
 note('Enter a Messenger chat link, or leave the link blank to open your inbox.')
}
$('openChat').onclick=()=>{const url=group();if(url)window.open(url,'_blank','noopener,noreferrer')}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('words').value);note('Message copied. Paste it in your group chat.')}
 catch{$('words').select();note('Select Copy on your device, then paste the message in your chat.')}
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function calendar(time,url,message){
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
 const escape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1')
 const fold=s=>{let n=0,out='';for(const ch of s){let len=new TextEncoder().encode(ch).length;if(n+len>72){out+='\r\n ';n=1}n+=len;out+=ch}return out}
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Midnight Wishes//EN','BEGIN:VEVENT','UID:'+time.getTime()+'-midnight-wishes@local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(time),'DTEND:'+stamp(new Date(+time+300000)),'SUMMARY:Send Midnight Wishes to the group','URL:'+url,'DESCRIPTION:'+escape(message+'\n\nShare the lake link in Messenger.\n'+url),'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Send your New Year greeting in Messenger','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n')
}
$('calendar').onclick=()=>{
 const time=new Date($('when').value+':00+08:00')
 if(!(time>Date.now()))return note('Choose a future date and time in the Philippines.')
 const url=group();if(!url)return
 download(new Blob([calendar(time,url,$('words').value)],{type:'text/calendar;charset=utf-8'}),'Midnight-Reminder.ics')
 note('Open the .ics file and add it to your calendar. Send the greeting manually when the reminder appears.')
}
$('save').onclick=async()=>{
 if(!admin)return
 try{await navigator.clipboard.writeText(location.origin+location.pathname);note('Link copied. Share the link with your guests.')}
 catch{note(location.origin+location.pathname)}
}



/* Local Messenger companion. Admin tickets are single-use and expire quickly. */
let scheduleEpoch=0
const queueState=msg=>$('queueState').textContent=msg
function closeSchedule(){
 scheduleEpoch++
 $('jobList').replaceChildren();$('invitation').value='';$('plannedAt').value='';$('folderResult').textContent='';queueState('')
}
$('manage').addEventListener('close',closeSchedule)
function philippineTime(value){
 return new Date(value+8*3600000).toISOString().slice(0,16)
}
async function sendCommand(request){
 if(!admin||me!=='Renze1')throw Error('Sign in as Renze1.')
 if(document.documentElement.dataset.wishTimer!=='2')throw Error('WishTimer isn’t connected. Follow the setup steps below.')
 const proof=await bridge.timerTicket()
 if(!admin||!$('manage').open||$('schedulePanel').hidden)throw Error('Schedule closed.')
 const id=crypto.randomUUID()
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(null,'No response. Refresh to check the schedule before retrying.'),13000)
  function finish(value,error){
   clearTimeout(timer);window.removeEventListener('message',receive)
   if(error)reject(Error(error));else resolve(value)
  }
  function receive(e){
   if(e.origin!==location.origin||e.source!==window||e.data?.source!=='wish-reply'||e.data.id!==id)return
   const r=e.data.response
   finish(r,r?.ok?'':r?.error||'Extension unavailable. Reload the site.')
  }
  window.addEventListener('message',receive)
  window.postMessage({source:'wish-request',id,request:{...request,proof}},location.origin)
 })
}
async function refreshQueue(command=null){
 if(!admin||$('schedulePanel').hidden)return
 const epoch=++scheduleEpoch
 $('reloadQueue').disabled=true;$('jobList').inert=true
 queueState(command?'Saving…':'Checking this computer…')
 try{
  if(command)await sendCommand(command)
  if(epoch!==scheduleEpoch)return
  const result=await sendCommand({op:'list'})
  if(epoch!==scheduleEpoch||!admin)return
  $('jobList').replaceChildren()
  for(const job of result.jobs)renderJob(job)
  const count=result.jobs.filter(j=>j.state==='Scheduled').length
  queueState(result.jobs.length?count+' scheduled · '+result.jobs.filter(j=>j.state==='Linked').length+' ready to schedule':'Connected. Link a draft in Messenger to get started.')
  if(!command)$('prepareDraft').open=!result.jobs.length
 }catch(e){
  if(epoch===scheduleEpoch)queueState(e.message)
 }finally{
  if(epoch===scheduleEpoch){$('reloadQueue').disabled=false;$('jobList').inert=false}
 }
}
function renderJob(job){
 const card=document.createElement('article')
 const add=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;card.append(node);return node}
 add('strong',job.title)
 add('p',job.state+(job.time?' · '+philippineTime(job.time).replace('T',' ')+' PHT':''))
 const queued=job.state==='Scheduled'
 if(job.text){
  add('pre',job.text)
  const label=add('label','Send time in the Philippines')
  const input=document.createElement('input');input.type='datetime-local'
  input.min=philippineTime(Date.now()+91000)
  input.value=job.time?philippineTime(job.time):$('plannedAt').value
  label.append(input)
  add('button',queued?'Reschedule':'Schedule send').onclick=()=>{
   const time=Date.parse(input.value+':00+08:00')
   if(!(time>Date.now()+30000))return queueState('Choose a future time at least 30 seconds ahead.')
   if(confirm('Automatically send to '+job.title+' on '+input.value.replace('T',' ')+' Philippine time?\n\n'+job.text+'\n\nCheck the correct account, recipient and text-only draft before confirming.'))
    refreshQueue({op:'schedule',id:job.id,previous:job.time,time,title:job.title,text:job.text})
  }
 }
 if(job.state!=='Checking draft'){
  const action=queued?'Cancel send':job.text?'Unlink draft':'Dismiss'
  add('button',action).onclick=()=>{
   if(!job.text||confirm(action+' for '+job.title+'? The Messenger draft will stay in the chat.'))refreshQueue({op:'remove',id:job.id})
  }
 }
 $('jobList').append(card)
}
$('reloadQueue').onclick=()=>refreshQueue()
$('manualPlan').onclick=()=>{if(admin)present('plan')}
$('copyDraft').onclick=async()=>{
 if(!admin)return
 try{await navigator.clipboard.writeText($('invitation').value);queueState('Copied. Paste it into your Messenger group.')}
 catch{$('invitation').select();queueState('Copy the selected invitation.')}
}
$('visitMessenger').onclick=()=>{if(admin)window.open('https://www.facebook.com/messages/','_blank','noopener,noreferrer')}

$('goSchedule').onclick=()=>{
 if(!admin)return
 $('plan').close()
 if(!$('manage').open)openAdmin()
 adminPanel('schedulePanel')
}

// The administrator may export the local companion to an empty directory.
// No remote installer or archived download is needed.
$('getTimer').onclick=async()=>{
 if(!admin||me!=='Renze1'||!$('manage').open)return
 const button=$('getTimer'),msg=$('folderResult')
 if(!window.showDirectoryPicker){msg.textContent='Use desktop Chrome over HTTPS, or load ChromeHelper from the complete project.';return}
 button.disabled=true
 try{
  const dir=await window.showDirectoryPicker({mode:'readwrite'})
  for await(const name of dir.keys()){
   msg.textContent='Please select an empty folder. No files were changed.'
   return
  }
  const files={"manifest.json": "{\n  \"name\": \"Midnight Wishes \\u00b7 Send Later\",\n  \"version\": \"2.0.0\",\n  \"manifest_version\": 3,\n  \"minimum_chrome_version\": \"120\",\n  \"description\": \"Schedule a prepared Messenger draft from this tab in Philippine time.\",\n  \"permissions\": [\n    \"activeTab\",\n    \"scripting\",\n    \"alarms\",\n    \"storage\"\n  ],\n  \"action\": {\n    \"default_popup\": \"panel.html\",\n    \"default_title\": \"Midnight Wishes \\u00b7 Send Later\"\n  },\n  \"background\": {\n    \"service_worker\": \"worker.js\"\n  },\n  \"host_permissions\": [\n    \"https://khxasgammljgpwmblmnq.supabase.co/*\"\n  ],\n  \"content_scripts\": [\n    {\n      \"matches\": [\n        \"https://hoshi-hikarin2208.github.io/newyear/*\"\n      ],\n      \"js\": [\n        \"bridge.js\"\n      ]\n    }\n  ]\n}", "panel.html": "<!doctype html>\n<html lang=\"en\"><meta charset=\"utf-8\"><title>Midnight Wishes</title>\n<style>\n*{box-sizing:border-box}body{margin:0;width:380px;padding:22px;background:radial-gradient(ellipse at top right,#403250,transparent 65%),#0b132b;color:#fff5dd;font:14px/1.5 system-ui}h1{font:30px Georgia;margin:6px 0 14px}small{color:#ffdb9d;letter-spacing:2px;font-size:10px}p{color:#d2dcf3;font-size:13px}article,pre{border:1px solid #ffe0ae44;padding:13px;border-radius:12px;background:#040b2166;overflow-wrap:anywhere}article{margin-top:9px}pre{white-space:pre-wrap;font:15px/1.45 Georgia;max-height:120px;overflow:auto}button,input{border-radius:12px;padding:11px;font:600 13px system-ui;cursor:pointer;border:1px solid #e4e1ff44;color:inherit;background:#ffffff09}input[type=datetime-local],#arm{width:100%;margin:7px 0 11px;color-scheme:dark}#arm{background:#ffdfa8;color:#182139}button:disabled{opacity:.45;cursor:default}button:hover{border-color:#ffdf9c}label{display:block;font-size:13px}#status{color:#ffdb9d}strong{display:block}h2{margin-top:20px;font-size:15px}#room{overflow-wrap:anywhere}article button{margin-top:8px;padding:7px 13px}a{color:#ffdfa8}\n</style>\n<small>\u2726 MIDNIGHT WISHES / PHT</small>\n<h1>Link a draft</h1>\n<div id=\"info\"><p>Open one Messenger conversation in this tab. Type or paste your text without sending it, then reopen this extension.</p>\n<button id=\"copy\">Copy New Year invitation</button></div>\n<section hidden id=\"ready\">\n<strong id=\"room\"></strong><pre id=\"preview\"></pre>\n<label><input type=\"checkbox\" id=\"confirm\"> Share this text-only draft and chat title with my Midnight Wishes admin panel on this computer.</label>\n<button id=\"arm\" disabled>Link to admin panel</button>\n</section>\n<p><a target=\"_blank\" rel=\"noopener\" href=\"https://hoshi-hikarin2208.github.io/newyear/\">Open Midnight Wishes</a> \u2192 Admin \u2192 Schedule</p><div id=\"status\" role=\"status\"></div>\n<p>Leave this chat open and unchanged. Keep Chrome running and the computer awake and online. Check Messenger to confirm delivery.</p>\n<h2>On this computer</h2>\n<div id=\"list\"></div>\n<script src=\"panel.js\"></script></html>\n", "worker.js": "// Injected only after the user opens the extension on the selected tab.\nfunction inspectChat(action,expected,deadline){\n const fail=error=>({error})\n if(location.protocol!=='https:'||!(/^(www\\.)?messenger\\.com$/.test(location.hostname)&&/^\\/(e2ee\\/)?t\\/[\\w.-]+\\/?$/.test(location.pathname)||\n /^(www\\.)?facebook\\.com$/.test(location.hostname)&&/^\\/messages\\/(e2ee\\/)?t\\/[\\w.-]+\\/?$/.test(location.pathname)))return fail('Open a specific Messenger chat in its own tab.')\n const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[aria-hidden=true],[inert]')\n const many=sel=>Array.from(document.querySelectorAll(sel)).filter(visible)\n if(many('[role=dialog],[aria-modal=true]').length)return fail('Close any open dialogs first.')\n const boxes=many('[contenteditable=true][role=textbox]').filter(e=>!e.closest('[role=search]'))\n if(boxes.length!==1)return fail('Expected exactly one message box.')\n const box=boxes[0]\n if(box.querySelector('img,video,audio,[contenteditable=false]'))return fail('Only plain text is supported.')\n const text=box.innerText.replace(/\\r/g,'').trim()\n if(!text)return fail('Type a draft in Messenger first. Leave it unsent.')\n if(text.length>2000)return fail('Keep the draft under 2,000 characters.')\n const buttons=many('button[aria-label],[role=button][aria-label]').filter(b=>/^(Send|Send message)( \\(Enter\\))?$/i.test(b.getAttribute('aria-label').trim())&&!b.disabled&&b.getAttribute('aria-disabled')!=='true')\n if(buttons.length!==1)return fail('No unambiguous Send button. Use Messenger in English with one conversation open.')\n const button=buttons[0]\n const rect=box.getBoundingClientRect(),send=button.getBoundingClientRect()\n if(Math.abs((rect.bottom+rect.top-send.top-send.bottom)/2)>Math.max(86,rect.height)||Math.min(Math.abs(rect.right-send.left),Math.abs(rect.left-send.right))>320)return fail('Send button is too far from the draft.')\n const title=document.title.replace(/^\\s*\\(\\d+\\)\\s*/,'').trim()\n if(!title||/^(messenger|facebook|messenger [|\u2013-] facebook)$/i.test(title))return fail('The chat name must be visible in the tab title.')\n const url=location.origin+location.pathname\n if(action==='inspect')return {title,url,text}\n if(title!==expected.title||url!==expected.url||text!==expected.text)return fail('Chat or draft changed.')\n if(action==='arm'){\n  const guard={box,button,changed:false}\n  const update=()=>{guard.changed=true}\n  box.addEventListener('input',update,{once:true})\n  document.addEventListener('visibilitychange',()=>{if(location.origin+location.pathname!==url)update()})\n  window.__wishGuard=guard\n  return {armed:true}\n }\n const guard=window.__wishGuard\n if(!guard||guard.changed||guard.button!==button||guard.box!==box)return fail('Composer changed or the page reloaded.')\n if(!navigator.onLine||Date.now()>deadline||Date.now()<deadline-60000)return fail('Offline or outside the send window.')\n window.__wishGuard=null\n button.click()\n return {clicked:true}\n}\nconst store=chrome.storage.session\nconst prefix='wish-'\nconst jobs=async()=>Object.values(await store.get(null)).filter(j=>j?.id?.startsWith(prefix))\nconst save=j=>store.set({[j.id]:j})\nasync function run(tab,action,expected=null,deadline=0){\n const target=expected?{tabId:tab,documentIds:[expected.documentId]}:{tabId:tab}\n const [res]=await chrome.scripting.executeScript({target,func:inspectChat,args:[action,expected,deadline]})\n if(!res?.result||res.result.error)throw Error(res?.result?.error||'Cannot check this conversation.')\n return {...res.result,tab,documentId:res.documentId}\n}\nconst key='sb_publishable_eDLD6Z8XT5U1nbj_rFwa-A_f8Tii-nD'\nasync function authorized(proof){\n if(typeof proof!=='string'||proof.length!==36)return false\n const r=await fetch('https://khxasgammljgpwmblmnq.supabase.co/rest/v1/rpc/wish_timer_verify',{\n  method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({ticket:proof}),\n  signal:AbortSignal.timeout(7500),redirect:'error'\n })\n return r.ok&&(await r.json())===true\n}\nasync function processRequest(m,web){\n if(!web&&m.op==='inspect')return {draft:await run(m.tab,'inspect')}\n if(m.op==='list')return {jobs:(await jobs()).map(j=>({id:j.id,title:j.title,time:j.time,state:j.state,text:web?j.draft?.text:undefined})).sort((a,b)=>a.time-b.time)}\n if(!web&&m.op==='link'){\n  const d=m.draft\n  if((await jobs()).some(j=>j.draft&&(j.draft.tab===d.tab||j.draft.url===d.url)))throw Error('Already linked. Unlink or cancel the previous draft first.')\n  await run(d.tab,'arm',d)\n  const id=prefix+crypto.randomUUID()\n  await save({id,title:d.title,time:null,draft:d,state:'Linked'})\n  return {}\n }\n if(typeof m.id!=='string'||!m.id.startsWith(prefix))throw Error('Invalid draft.')\n const j=(await store.get(m.id))[m.id]\n if(!j||j.state==='Checking draft')throw Error('Refresh the schedule and check Messenger.')\n if(web&&m.op==='schedule'){\n  if(!j.draft||m.previous!==j.time||m.text!==j.draft.text||m.title!==j.title)throw Error('The draft or time changed. Refresh before scheduling.')\n  if(!Number.isFinite(m.time)||m.time<Date.now()+30000)throw Error('Select a time at least 30 seconds in the future.')\n  await run(j.draft.tab,'arm',j.draft)\n  await chrome.alarms.create(j.id,{when:m.time})\n  j.time=m.time;j.state='Scheduled'\n  await save(j)\n  return {}\n }\n if(m.op==='remove'){\n  await chrome.alarms.clear(j.id);await store.remove(j.id);return {}\n }\n throw Error('Unknown operation.')\n}\nasync function deliver(id){\n const j=(await store.get(id))[id]\n if(!j||j.state!=='Scheduled')return\n if(Date.now()<j.time){await chrome.alarms.create(id,{when:j.time});return}\n const d=j.draft\n delete j.draft\n j.state='Checking draft';await save(j)\n try{\n  if(Date.now()>j.time+60000)j.state='Expired \u00b7 no send attempted'\n  else{\n   const result=await run(d.tab,'send',d,j.time+60000)\n   j.state=result.clicked?'Send clicked \u00b7 verify in Messenger':'Check Messenger'\n  }\n }catch{j.state='Could not confirm send \u00b7 check the chat before trying again'}\n await save(j)\n await chrome.action.setBadgeText({text:'!'})\n}\nlet queue=Promise.resolve()\nfunction enqueue(task){\n const next=queue.then(task)\n queue=next.catch(()=>{})\n return next\n}\nchrome.runtime.onMessage.addListener((m,sender,reply)=>{\n const web=sender.frameId===0 && /^https:\\/\\/hoshi-hikarin2208\\.github\\.io\\/newyear\\/(?:index\\.html)?(?:[?#].*)?$/.test(sender.url||'')\n if(!web&&sender.url!==chrome.runtime.getURL('panel.html'))return false\n ;(async()=>{\n  if(web&&!(await authorized(m.proof)))throw Error('Admin check failed. Sign in again or check scheduler.sql.')\n  return enqueue(()=>processRequest(m,web))\n })().then(data=>reply({ok:true,...data}),e=>reply({ok:false,error:e.message}))\n return true\n})\nchrome.alarms.onAlarm.addListener(a=>{if(a.name.startsWith(prefix))enqueue(()=>deliver(a.name))})\nchrome.tabs.onRemoved.addListener(tab=>enqueue(async()=>{\n for(const j of await jobs())if(j.draft?.tab===tab){\n  await chrome.alarms.clear(j.id);delete j.draft;j.state='Tab closed \u00b7 canceled';await save(j)\n }\n}))\n", "panel.js": "const $=id=>document.getElementById(id)\nconst say=s=>$('status').textContent=s\nconst call=async data=>{\n const result=await chrome.runtime.sendMessage(data)\n if(!result?.ok)throw Error(result?.error||'Could not reach scheduler.')\n return result\n}\nlet current\nconst pht=n=>new Date(n+8*3600000).toISOString().slice(0,16)\n$('copy').onclick=async()=>{\n try{await navigator.clipboard.writeText('Happy New Year, everyone! \u2728 Join me on the lake for the countdown and fireworks at midnight Philippine time. https://hoshi-hikarin2208.github.io/newyear/');say('Copied. Paste it into Messenger and reopen this extension.')}\n catch{say('Copy your invitation from the website\u2019s Share menu.')}\n}\nasync function refresh(){\n const {jobs}=await call({op:'list'})\n $('list').replaceChildren()\n if(!jobs.length)$('list').textContent='No linked drafts.'\n for(const job of jobs){\n  const card=document.createElement('article'),title=document.createElement('strong')\n  title.textContent=job.title\n  card.append(title,job.time?pht(job.time).replace('T',' ')+' PHT':'No send time yet',document.createElement('br'),job.state)\n  if(job.state!=='Checking draft'){\n   const b=document.createElement('button')\n   b.textContent=job.state==='Scheduled'?'Cancel send':job.state==='Linked'?'Unlink':'Dismiss'\n   b.onclick=async()=>{try{await call({op:'remove',id:job.id});await refresh()}catch(e){say(e.message)}}\n   card.append(document.createElement('br'),b)\n  }\n  $('list').append(card)\n }\n}\nasync function init(){\n await refresh()\n const [tab]=await chrome.tabs.query({active:true,currentWindow:true})\n const result=await call({op:'inspect',tab:tab.id})\n if(!result.draft)return\n current=result.draft\n $('info').hidden=true;$('ready').hidden=false\n $('room').textContent=current.title\n $('preview').textContent=current.text\n}\n$('confirm').onchange=()=>{$('arm').disabled=!$('confirm').checked}\n$('arm').onclick=async()=>{\n $('arm').disabled=true\n try{\n  if(!$('confirm').checked||!current)return\n\n  await call({op:'link',draft:current})\n  $('ready').hidden=true;say('Linked. Set the send time under Admin \u2192 Schedule on the website.')\n  await refresh()\n }catch(e){say(e.message);$('confirm').checked=false}\n}\ninit().catch(e=>say(e.message))\nchrome.action.setBadgeText({text:''})\n", "bridge.js": "// Content script in the isolated extension world, on the exact website only.\nif(window===top && /^\\/newyear\\/(index\\.html)?$/.test(location.pathname)){\n document.documentElement.dataset.wishTimer='2'\n window.addEventListener('message',async event=>{\n  if(event.source!==window||event.origin!==location.origin||event.data?.source!=='wish-request')return\n  const {id,request}=event.data\n  let response\n  try{response=await chrome.runtime.sendMessage(request)}\n  catch{response={ok:false,error:'Reload the website after installing the updated extension.'}}\n  window.postMessage({source:'wish-reply',id,response},location.origin)\n })\n}\n"}
  for(const [name,text] of Object.entries(files)){
   if(!admin||me!=='Renze1'||!$('manage').open||$('schedulePanel').hidden)return
   const file=await dir.getFileHandle(name,{create:true})
   if((await file.getFile()).size)throw Error('File already exists')
   const stream=await file.createWritable()
   await stream.write(text)
   await stream.close()
  }
  msg.textContent='Saved in '+dir.name+'. Load this folder in Chrome using the steps below.'
 }catch(e){msg.textContent=e.name==='AbortError'?'Folder selection canceled.':'Could not finish saving. Use a new empty folder, or load the included ChromeHelper folder.'}
 finally{button.disabled=false}
}
