// Progression et page d'accueil. Le journal reste dans ce navigateur, rien n'est envoyé.
const progress=(()=>{
 const key='rouletteJournal'
 const cards={calcul:'startCalc',pictures:'startPictures',ordre:'startOrder',series:'startSeries',annonces:'startCalls',defi:'startDefi'}
 let journal={}
 try{journal=JSON.parse(localStorage.getItem(key))||{}}catch{}
 function dayKey(back=0){
  const d=new Date()
  d.setHours(12)
  d.setDate(d.getDate()-back)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 }
 const sum=(days,id)=>days.reduce(([ok,ko],day)=>{
  for(const [name,[a,b]] of Object.entries(journal[day]||{}))if(!id||name===id){ok+=a;ko+=b}
  return [ok,ko]
 },[0,0])
 const percent=([ok,ko])=>Math.round(100*ok/(ok+ko))
 function record(correct){
  const id=location.hash.slice(1)
  if(!cards[id])return
  const today=journal[dayKey()]??={}
  const score=today[id]??=[0,0]
  score[correct?0:1]++
  for(const old of Object.keys(journal).sort().slice(0,-60))delete journal[old]
  try{localStorage.setItem(key,JSON.stringify(journal))}catch{}
 }
 function refresh(){
  const days=Object.keys(journal),strip=document.getElementById('progressStrip')
  const today=sum([dayKey()]),total=sum(days)
  let streak=0
  for(let back=journal[dayKey()]?0:1;journal[dayKey(back)];back++)streak++
  let weakest=null
  for(const [id,card] of Object.entries(cards)){
   const link=document.getElementById(card),score=sum(days,id),count=score[0]+score[1]
   link.querySelector('.cardRate')?.remove()
   // Le Challenge a son classement : pas de jeton de réussite sur sa carte.
   if(count&&id!=='defi'){
    const rate=document.createElement('em')
    rate.className=score[1]?'cardRate':'cardRate full'
    // Un jeton : le bord est vert pour les réponses justes, rouge pour les erreurs.
    const value=percent(score)
    rate.style.setProperty('--ok',value)
    rate.innerHTML='<i></i><b>'+value+'<small>%</small></b>'
    rate.title='Taux de réussite : '+value+' % · '+score[0]+(score[0]>1?' justes':' juste')+' sur '+count
    rate.setAttribute('role','img')
    rate.setAttribute('aria-label',rate.title)
    link.querySelector(':scope>b').after(rate)
   }
   if(count>=10&&percent(score)<85&&(!weakest||percent(score)<weakest.rate))weakest={name:link.querySelector(':scope>b').textContent,rate:percent(score),id}
  }
  if(!total[0]&&!total[1]){
   strip.innerHTML='<p>Choisissez un exercice. Vos résultats s’afficheront ici dès la première réponse.</p>'
   return
  }
  const answered=score=>score[0]+score[1]>0
  const plural=(n,word)=>word+(n>1?'s':'')
  strip.innerHTML='<div><b>'+(answered(today)?percent(today)+' %':'–')+'</b><span>de réponses justes aujourd’hui</span></div>'
   +'<div><b>'+streak+'</b><span>'+plural(streak,'jour')+' d’affilée</span></div>'
   +(weakest?'<a href="#'+weakest.id+'">À retravailler : '+weakest.name+' ('+weakest.rate+' %<i> de réussite</i>) →</a>':'')
 }

 // Le grand cylindre de l'accueil : un disque fixe et un rotor sur son propre calque.
 function drawWheel(){
  const host=document.getElementById('homeWheel')
  const turn=(count,shape)=>Array.from({length:count},(_,i)=>'<g transform="rotate('+(i*360/count)+')">'+shape(i)+'</g>').join('')
  const pockets=turn(37,i=>'<path d="M-15.7 -184H15.7L12.6 -148H-12.6Z" fill="'+color(wheel[i])+'"/><path d="M-12.6 -148H12.6L9 -106H-9Z" fill="'+color(wheel[i])+'" opacity=".7"/><text y="-159" style="font:700 17px system-ui" fill="#fffdf5">'+wheel[i]+'</text>')
  const frets=turn(37,()=>'<path d="M0 -185V-104" transform="rotate('+(180/37)+')" stroke="#e8cc8f" stroke-width="1.3"/>')
  const pins=turn(8,()=>'<path d="M0 -217L5 -207L0 -197L-5 -207Z" fill="#f3d590"/>')
  const arms=turn(4,()=>'<rect x="-4" y="-70" width="8" height="56" rx="4" fill="url(#hwMetal)"/><circle cy="-70" r="8" fill="url(#hwMetal)"/>')
  host.innerHTML='<svg viewBox="-245 -245 490 490"><defs><linearGradient id="hwGold" x2="1" y2="1"><stop stop-color="#8d6129"/><stop offset=".3" stop-color="#ffe9af"/><stop offset=".55" stop-color="#b98740"/><stop offset=".8" stop-color="#f7d58d"/><stop offset="1" stop-color="#7a5222"/></linearGradient><radialGradient id="hwWood"><stop offset=".78" stop-color="#143a33"/><stop offset=".9" stop-color="#0a211f"/><stop offset="1" stop-color="#1c4c42"/></radialGradient></defs><circle r="238" fill="url(#hwWood)" stroke="url(#hwGold)" stroke-width="8"/>'+pins+'</svg>'
   +'<svg class="rotor" viewBox="-245 -245 490 490"><defs><linearGradient id="hwMetal" x2="1" y2="1"><stop stop-color="#fff1c9"/><stop offset=".5" stop-color="#b78e4d"/><stop offset="1" stop-color="#f1d79c"/></linearGradient><radialGradient id="hwCone"><stop stop-color="#1f5a4b"/><stop offset="1" stop-color="#0a2422"/></radialGradient></defs><circle r="189" fill="#07100f" stroke="#e2c078" stroke-width="5"/>'+pockets+frets+'<circle r="148" fill="none" stroke="#e2c078" stroke-width="2"/><circle r="105" fill="url(#hwCone)" stroke="#e2c078" stroke-width="4"/><circle r="92" fill="none" stroke="#e2c07866" stroke-width="1.5"/>'+arms+'<circle r="21" fill="url(#hwMetal)"/><circle r="12" fill="#12332d"/><circle r="6" fill="url(#hwMetal)"/><g transform="rotate('+(5*360/37)+')"><circle cy="-126" r="8.5" fill="#0008"/><circle cy="-128" r="7.5" fill="#fffdf3"/></g></svg>'
  const rotor=host.querySelector('.rotor')
  if(!rotor.animate||calmMotion.matches)return
  const spin=rotor.animate([{transform:'rotate(0)'},{transform:'rotate(-360deg)'}],{duration:80000,iterations:Infinity})
  let boost=0
  host.onclick=()=>{
   tableSound.ball(1500)
   const idle=!boost
   boost=34
   if(!idle)return
   let last=performance.now()
   requestAnimationFrame(function slow(now){
    boost*=.5**((now-last)/420)
    last=now
    if(boost<.05)boost=0
    spin.playbackRate=1+boost
    if(boost)requestAnimationFrame(slow)
   })
  }
 }
 drawWheel()
 return {record,refresh}
})()
