const homeView=document.getElementById('home')
const exerciseView=document.getElementById('exercise')
function showView(){
 sprint.leave()
 const diceOpen=crapsSchool.route(location.hash)

 const callsOpen=location.hash==='#annonces'
 document.getElementById('calls').hidden=!callsOpen
 if(callsOpen)document.getElementById('calls').dispatchEvent(new Event('exercise-open'))
 const playing=location.hash==='#calcul'
 const picture=location.hash==='#pictures'
 const series=location.hash==='#series'
 document.getElementById('seriesPage').hidden=!series
 const order=location.hash==='#ordre'
 document.getElementById('orderPage').hidden=!order
 if(order)centerOrder()
 homeView.hidden=diceOpen||callsOpen||playing||picture||order||series
 if(!homeView.hidden)progress.refresh()
 document.getElementById('pictures').hidden=!picture
 if(!picture)clearTimeout(pictureTimer)
 exerciseView.hidden=!playing
 document.title=homeView.hidden?(callsOpen?'Les annonces':series?'Les séries':order?'Ordre de paiement':picture?'Les figures':'Calcul des paiements')+' · Roulette européenne':'Roulette européenne'
 if(diceOpen)document.title=crapsSchool.title()+' · Craps'
 else if(!homeView.hidden)document.title=homeView.querySelector('h1').textContent
 if(!playing){
  if(menu.open)menu.close()
  clearTimeout(timer)
 }else{
  if(returnRound)round()
  round()
 }
 if(location.hash==='#defi'){document.title='Challenge 104 · Roulette européenne';sprint.open()}
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',showView)
showView()

// Le rotor et la bille tournent en sens opposés. Les coordonnées sont celles du monogramme.
function rouletteIntro(){
 const repeat=(count,shape)=>Array.from({length:count},(_,i)=>
  `<g transform="rotate(${i*360/count})">${shape(i)}</g>`).join('')
 const pockets=repeat(wheel.length,i=>{
  const ink=color(wheel[i])
  return `<path d="M-14.3 -168H14.3L11.8 -139H-11.8Z" fill="${ink}"/>
   <path d="M-11.8 -139H11.8L8.7 -102H-8.7Z" fill="${ink}" opacity=".72"/>
   <path d="M0 -169V-102" transform="rotate(${-180/wheel.length})" stroke="#f8dfa7" stroke-width="1"/>
   <path d="M0 -138V-103" transform="rotate(${-180/wheel.length})" stroke="#cfac6b" stroke-width="2.6"/>
   <text y="-148" fill="#fffdf5" style="font:650 16px system-ui,sans-serif;font-variant-numeric:tabular-nums">${wheel[i]}</text>`
 })
 const pins=repeat(8,()=>'<path d="M0 -191L5 -182L0 -176L-5 -182Z" fill="url(#rimGold)" stroke="#fff1b1" stroke-width=".6"/>')
 const arms=repeat(4,()=>`<rect x="-3.5" y="-62" width="7" height="49" rx="3.5" fill="url(#satin)"/>
   <rect x="-5" y="-65" width="10" height="15" rx="4" fill="url(#satin)"/>`)
 return `<defs>
  <linearGradient id="rimGold" x2="1" y2=".24">
   <stop stop-color="#805325"/><stop offset=".13" stop-color="#ffebae"/><stop offset=".29" stop-color="#b58642"/><stop offset=".48" stop-color="#fff5c8"/><stop offset=".66" stop-color="#b98437"/><stop offset=".79" stop-color="#68431f"/><stop offset=".93" stop-color="#ffdf91"/><stop offset="1" stop-color="#93622d"/>
  </linearGradient>
  <radialGradient id="introLacquer">
   <stop stop-color="#041718"/><stop offset=".73" stop-color="#0b302c"/><stop offset=".79" stop-color="#020e12"/><stop offset=".88" stop-color="#183331"/><stop offset=".91" stop-color="#05171b"/><stop offset=".97" stop-color="#15473e"/><stop offset="1" stop-color="#021011"/>
  </radialGradient>
  <linearGradient id="satin">
   <stop stop-color="#76664f"/><stop offset=".32" stop-color="#e8dcc3"/><stop offset=".62" stop-color="#c1b092"/><stop offset="1" stop-color="#807059"/>
  </linearGradient>
  <linearGradient id="glass" x1="0" y1=".15" x2="1" y2=".67">
   <stop stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#ffefd0" stop-opacity=".17"/><stop offset=".39" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".22"/><stop offset=".91" stop-color="#fff9d8" stop-opacity=".12"/><stop offset="1" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="introIvory" cx=".34" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".56" stop-color="#fffcf2"/><stop offset="1" stop-color="#bba378"/></radialGradient>
  <radialGradient id="introGlow"><stop stop-color="#fff6ce"/><stop offset="1" stop-color="#ffbf52" stop-opacity="0"/></radialGradient>
  <radialGradient id="rimShadow"><stop offset=".72" stop-color="#000" stop-opacity=".72"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
 </defs>
 <g transform="translate(85 122)">
  <g id="introWheel" transform="scale(1 .84)">
   <ellipse rx="262" ry="250" cy="27" fill="url(#rimShadow)"/>
   <circle r="223" cy="14" fill="#02090b" stroke="url(#rimGold)" stroke-width="2"/>
   <circle r="222" cy="8" fill="#0b1718" stroke="#8f6a38"/>
   <circle r="221" fill="url(#introLacquer)" stroke="url(#rimGold)" stroke-width="6"/>
   <circle r="214" fill="none" stroke="#ffedbf" stroke-width=".9"/>
   <circle r="209" fill="none" stroke="#071a16" stroke-width="7" stroke-dasharray="1 3"/>
   <circle r="202" fill="none" stroke="url(#rimGold)" stroke-width="3"/>
   <circle r="197" fill="none" stroke="#d7bb7f" stroke-opacity=".45"/>
   ${pins}
   <g id="introRotor">
    <circle r="170" fill="#05090b" stroke="url(#rimGold)" stroke-width="4"/>
    ${pockets}
   </g>
   <circle r="139" fill="none" stroke="url(#rimGold)" stroke-width="2.4"/>
   <circle r="102" fill="url(#introLacquer)" stroke="url(#rimGold)" stroke-width="5"/>
   <circle r="93" fill="none" stroke="#ffd98c" stroke-opacity=".65"/>
   <circle r="83" fill="none" stroke="url(#rimGold)" stroke-width="4" stroke-dasharray="1 4"/>
   <circle r="218" fill="url(#glass)"/>
   <path d="M-201 -87A219 219 0 0 1 -42 -215 M183 120A219 219 0 0 1 43 215" fill="none" stroke="#fff8d8" stroke-width="2"/>
   <ellipse cy="7" rx="40" ry="35" fill="url(#rimShadow)"/>
   <circle r="30" fill="#0b1c1b" stroke="url(#satin)" stroke-width="2"/>
   <g transform="translate(0 -6)"><g id="introArms">${arms}</g></g>
   <circle cy="-6" r="19" fill="url(#satin)"/>
   <circle cy="-8" r="15" fill="#102927" stroke="#dac6a4" stroke-width="1.5"/>
   <circle cy="-8" r="7" fill="url(#satin)"/>
  </g>
  <g id="introComet">
   <ellipse fill="#0009" rx="11" ry="7"/>
   <g id="introTrail" fill="none" stroke-linecap="round" stroke="#ffe0a2">
    ${Array.from({length:14},(_,i)=>`<path stroke-width="${.7+i*.39}" opacity="${.045+i*.055}"/>`).join('')}
   </g>
   <g id="introBall"><circle r="20" fill="url(#introGlow)" opacity=".55"/><circle r="9" fill="url(#introIvory)"/>
    <path d="M-3 -14Q-2 -4 7 -3Q-2 -2 -3 6Q-4 -2 -13 -3Q-4 -4 -3 -14" fill="#ffffec"/>
   </g>
  </g>
  <g id="introSpark"><circle r="62" fill="url(#introGlow)"/><path d="M0 -52Q3 -3 44 0Q3 3 0 52Q-3 3 -44 0Q-3 -3 0 -52" fill="#fffbe7"/></g>
 </g>`
}

// Projection oblique. Les rebonds rapprochent la bille du centre plutôt
// que de la faire passer au-dessus de la bordure extérieure.
function introPosition(t){
 const clamp=x=>Math.max(0,Math.min(1,x))
 const arc=(start,duration)=>{
  const f=clamp((t-start)/duration)
  return 4*f*(1-f)
 }
 const u=clamp(t/1.16),v=clamp((t-1.16)/.5)
 const angle=2.74+8.45*u-2.22*u*u
 const radius=183-63*clamp((u-.48)/.52)**2
 const z=arc(0,.35)*46+arc(.83,.33)*24+arc(1.16,.5)*59
 const r=radius-z*.82
 const x=r*Math.cos(angle)*(1-v)-42*v
 const y=.84*r*Math.sin(angle)*(1-v)+78*v
 const lift=z*.56
 return {x,y:y-lift,shadowY:y+4,scale:1+z/155}
}

function spinIntro(intro){
 const [rim,rotor,arms,comet,ball,spark]=['Wheel','Rotor','Arms','Comet','Ball','Spark'].map(id=>intro.querySelector('#intro'+id))
 const trail=comet.querySelectorAll('#introTrail path')
 const clamp=t=>Math.max(0,Math.min(1,t))
 const start=performance.now()
 let frame
 function tick(now){
  const t=Math.max(0,(now-start)/1000)
  const angle=-112.5*t+25.2*t*t
  rotor.setAttribute('transform','rotate('+angle+')')
  arms.setAttribute('transform','rotate('+(angle-32)+')')
  const zoom=1.14+.09*clamp(t/1.5)
  rim.setAttribute('transform','scale('+zoom+' '+(.84*zoom)+')')
  rim.style.opacity=clamp(t*6)*clamp((1.52-t)/.41)
  comet.style.opacity=clamp(t*9)*clamp((1.7-t)*12)
  const project=time=>{
   const p=introPosition(time)
   const scale=1+(zoom-1)*clamp((1.66-time)/.5)
   return {x:p.x*scale,y:p.y*scale,shadowY:p.shadowY*scale,scale:p.scale*scale}
  }
  let p=project(t)
  comet.firstElementChild.setAttribute('transform','translate('+p.x+' '+p.shadowY+')')
  ball.setAttribute('transform','translate('+p.x+' '+p.y+') scale('+p.scale+')')
  for(let i=trail.length-1;i>=0;i--){
   const prev=project(Math.max(0,t-(trail.length-i)*.008))
   trail[i].setAttribute('d','M'+p.x+' '+p.y+'L'+prev.x+' '+prev.y)
   p=prev
  }
  const flash=Math.sin(Math.PI*clamp((t-1.55)/.49))
  spark.setAttribute('transform','translate(-42 78) scale('+flash+')')
  spark.style.opacity=flash
  if(t<2.05)frame=requestAnimationFrame(tick)
  else rim.parentElement.remove()
 }
 tick(start)
 return ()=>cancelAnimationFrame(frame)
}

if(!homeView.hidden && !location.hash && matchMedia('(prefers-reduced-motion: no-preference)').matches){
 const intro=document.createElement('div')
 intro.id='atelierIntro'
 intro.setAttribute('aria-hidden','true')
 intro.innerHTML='<svg viewBox="-35 -28 240 300"><defs><linearGradient id="introGold" x2="1" y2="1"><stop stop-color="#ab7424"/><stop offset=".38" stop-color="#ffedb9"/><stop offset=".7" stop-color="#daaa50"/><stop offset="1" stop-color="#fff1bd"/></linearGradient></defs>'+monogram(85,122,244,'url(#introGold)')+'</svg>'
 intro.insertAdjacentHTML('beforeend','<span>LE CLUB</span><span>BARRIÈRE</span><span>PARIS 104 CHAMPS-ÉLYSÉES</span>')
 const logo=intro.querySelector('svg')
 logo.lastElementChild.classList.add('introMark')
 logo.lastElementChild.insertAdjacentHTML('beforebegin',rouletteIntro())
 homeView.prepend(intro)
 const stop=spinIntro(intro)
 const dismiss=()=>{
  stop()
  clearTimeout(timeout)
  intro.remove()
  window.removeEventListener('keydown',dismiss)
  window.removeEventListener('hashchange',dismiss)
 }
 intro.onclick=dismiss
 window.addEventListener('keydown',dismiss)
 window.addEventListener('hashchange',dismiss)
 const timeout=setTimeout(dismiss,3900)
 // L'étoile brille à 1,65 s. Si le navigateur bloque le son, l'entrée reste muette.
 const shown=performance.now()
 if(tableSound.enabled)tableSound.allowed().then(ready=>{
  const delay=1.65-(performance.now()-shown)/1000
  if(ready&&delay>0&&intro.isConnected)tableSound.sparkle(delay)
 })
}

function menuChip(x,y,r){
 return '<g transform="translate('+x+' '+y+')"><circle cy="3" r="'+r+'" fill="#542534"/><circle r="'+r+'" fill="#ff91ad" stroke="#461c32" stroke-width="2"/><circle r="'+(r-3)+'" fill="none" stroke="#fff5ed" stroke-width="4" stroke-dasharray="6 6" pathLength="96"/><circle r="'+(r-7)+'" fill="#d95681"/></g>'
}
function menuSample(){
 let grid=''
 for(let n=1;n<=9;n++){
  const x=3+78*Math.floor((n-1)/3),y=3+78*(2-(n-1)%3)
  grid+=rect(x,y,78,78,color(n),'#fff2d5',3)+label(x+39,y+39,n,38)
 }
 for(const [x,y] of [[120,81],[81,120],[159,120],[120,159],[120,120]])grid+=menuChip(x,y,18)
 document.getElementById('picSample').innerHTML=grid

}
menuSample()
