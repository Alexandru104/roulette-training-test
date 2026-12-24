// La perspective change la projection, jamais les clés des mises.
const playingSurfaces='#felt,#picTable,#orderBoard,#seriesFelt,#liveBoard,#track,#seriesTrack,#liveTrack'
// Safari peut décaler les textes SVG si leur pivot dépend de transform-box.
// Utiliser les coordonnées du tapis, y compris pour les montants dans un groupe.
function orientLabels(svg){
 for(const text of svg.querySelectorAll('text')){
  if(text.closest('.pile'))continue
  const x=Number(text.getAttribute('x'))
  const y=Number(text.getAttribute('y'))-parseFloat(text.style.fontSize)*.34
  text.setAttribute('transform','rotate(180 '+x+' '+y+')')
 }
}
function drawSurface(svg,markup){
 svg.innerHTML=markup
 if(svg.matches(playingSurfaces))orientLabels(svg)
}
function viewCoord(value,extent=1120){
 return extent-value
}
const answerFeedback=(()=>{
 const toggle=document.getElementById('soundToggle')
 const glow=document.getElementById('answerGlow')
 let pulse
 function update(){
  const caption=tableSound.enabled?'Son activé':'Son coupé'
  toggle.querySelector('span').textContent=caption
  toggle.setAttribute('aria-label',caption)
  toggle.title=caption
  toggle.setAttribute('aria-pressed',String(tableSound.enabled))
 }
 update()
 toggle.onclick=()=>{
  tableSound.toggle()
  update()
 }
 return (correct,milestone=false,step=0)=>{
  progress.record(correct)
  if(glow.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   pulse?.cancel()
   glow.style.color=correct?'#38ec94':'#ff5263'
   pulse=glow.animate([{opacity:0},{opacity:.38,offset:.22},{opacity:0}],420)
  }
  if(milestone)tableSound.milestone()
  else if(correct)tableSound.correct(step)
  else tableSound.wrong()
 }
})()
function createStreak(page,onContinue){
 const root=document.getElementById(page)
 const badge=document.createElement('i')
 badge.className='streakBadge'
 root.querySelector('header a').after(badge)
 const panel=document.createElement('div')
 panel.className='streakPanel'
 panel.hidden=true
 panel.innerHTML=`<div class="streakMedal">10<small>/10</small></div>
  <div role="status"><b>Félicitations !</b><p></p></div>
  <div class="streakActions"><button type="button">Continuer</button><button type="button"></button>
  <button type="button" class="stayAlways">Rester et ne plus me demander</button></div>`
 root.querySelector('header').after(panel)
 const [stay,advance,always]=panel.querySelectorAll('button')
 const muted=new Set()
 let promptKey
 let count=0,clean=true,completed=false
 function update(){
  badge.textContent=(count%10|| (count?10:0))+'/10'
  badge.title='Manches réussies sans erreur : '+count
  badge.setAttribute('aria-label',badge.title)
  badge.style.setProperty('--done',count%10||(count?10:0))
 }
 function close(){
  panel.hidden=true
  root.classList.remove('celebrating')
 }
 function reset(){count=0;update();close()}
 function begin(){
  close();clean=true;completed=false
  if(count&&count%10===0){badge.textContent='0/10';badge.style.setProperty('--done',0)}
 }
 function miss(){clean=false;reset()}
 function complete(level,next){
  if(completed||!clean)return false
  completed=true
  count++
  update()
  nudge(badge,'pop')
  const key='rouletteBest-'+page+'-'+level
  let best=count
  try{
   best=Math.max(Number(localStorage.getItem(key))||0,count)
   localStorage.setItem(key,String(best))
  }catch{}
  if(count%10)return false
  promptKey='rouletteStay:'+new URL('.',document.baseURI).pathname+':'+page+':'+level
  if(next){
   try{if(localStorage.getItem(promptKey)==='1')muted.add(promptKey)}catch{}
   if(muted.has(promptKey))return false
  }
  const text=panel.querySelector('p')
  text.textContent=count+' manches réussies sans erreur.'
  if(!next)text.textContent+=' Record : '+best+'.'
  stay.textContent=next?'Rester à ce niveau':'Continuer'
  advance.hidden=always.hidden=!next
  if(next)advance.textContent='Passer au niveau '+next+' →'
  panel.hidden=false
  root.classList.add('celebrating')
  panel.scrollIntoView({block:'nearest'})
  stay.focus({preventScroll:true})
  chipBurst(panel.querySelector('.streakMedal'))
  return true
 }
 stay.onclick=()=>onContinue(false)
 always.onclick=()=>{
  muted.add(promptKey)
  try{localStorage.setItem(promptKey,'1')}catch{}
  onContinue(false)
 }
 advance.onclick=()=>{reset();onContinue(true)}
 update()
 return {begin,reset,miss,assist(){clean=false},complete}
}
const wheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
const color=n=>!n?'#008558':wheel.indexOf(n)%2?'#be2837':'#111b21'
const zone=i=>i>=11&&i<=22?'Tiers du cylindre':i<=7||i>=28?'Voisins du Zéro':'Orphelins'
const rect=(x,y,w,h,c,s='#ffffffaa',t=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${s}" stroke-width="${t}"/>`
const label=(x,y,v,size=24,c='white')=>`<text x="${x}" y="${y+size*.34}" style="font-size:${size}px" fill="${c}">${v}</text>`
let bets=[],base='',total,timer
function add(x,y,name,...nums){bets.push({x,y,name,nums,pay:36/nums.length-1})}
function cell(x,y,w,h,v,c='none'){base+=rect(x,y,w,h,c)+label(x+w/2,y+h/2,v)}
function monogram(x,y,h,ink='#efc568'){
 return '<g transform="translate('+x+' '+y+') scale('+h/244+') translate(-85 -122)" fill="'+ink+'"><path fill-rule="evenodd" d="M43 0H99C179 0 181 82 112 93C193 104 189 200 102 200C160 195 155 95 96 95H80Q44 95 43 130ZM71 2V91H95C150 91 150 2 95 2Z"/><path d="M43 155Q45 198 87 200Q45 202 43 244Q41 202 0 200Q41 198 43 155Z"/></g>'
}
function zeroCell(active=false){
 return '<path d="M92 44 A78 114 0 0 0 92 272 Z" fill="'+(active?'none':color(0))+'" stroke="'+(active?'#ffda72':'#ffffffaa')+'" stroke-width="'+(active?5:1)+'"/>'
}
base+=zeroCell()+label(53,158,0);add(53,158,'Plein',0)
for(let i=0;i<12;i++){
 let a=i*3+1,x=92+i*78
 for(let j=0;j<3;j++){
 let n=a+j,y=196-76*j
 cell(x,y,78,76,n,color(n));add(x+39,y+38,'Plein',n)
 add(x,y+38,'Cheval',i?n-3:0,n)
 if(j<2){add(x+39,y,'Cheval',n,n+1)
 if(i)add(x,y,'Carré',n-3,n-2,n,n+1)
 else add(x,y,'Trio',0,n,n+1)}
 }
 add(x+39,272,'Transversale pleine',a,a+1,a+2)
 if(i)add(x,272,'Sixain',a-3,a-2,a-1,a,a+1,a+2)
 else add(x,272,'Quatre premiers',0,1,2,3)
}
for(let i=0;i<3;i++)cell(1028,44+76*i,78,76,'2:1')
base+='<g class="outsideBets">'
for(let i=0;i<3;i++)cell(92+312*i,272,312,54,['1ʳᵉ','2ᵉ','3ᵉ'][i]+' douzaine')
;['Manque','PAIR','','','IMPAIR','Passe'].forEach((v,i)=>cell(92+156*i,326,156,50,v,i===2?color(1):i===3?color(2):'none'))
base+='</g>'

function chip(x,y,k,c){
 let s='<g transform="translate('+x+' '+y+')"><g class="pile"><ellipse rx="19" ry="14" fill="#0007" cy="3"/>'
 const depth=Math.min(k,5), step=Math.min(3,11/Math.max(1,depth-1))
 for(let i=0;i<depth;i++)s+=`<g transform="translate(0 ${-step*i}) scale(1 .72)"><circle r="17" fill="${c}" stroke="#161819"/><circle r="15" fill="none" stroke="white" stroke-width="3" stroke-dasharray="5 6.78"/><circle r="11" fill="none" stroke="#ffffff99"/></g>`
 const top=-step*(depth-1)
 return s+'<ellipse cy="'+top+'" rx="13" ry="9.3" fill="#11252a"/>'+label(0,top,k,k>99?11:16)+'</g></g>'
}


function race(n,target=track,seriesName=null,overlay=null){
 const R=52,L=848,step=2*(L+Math.PI*R)/37, gold='#ffdb86'
 // Align the 25/17 and 22/9 boundaries without moving either curved end.
 const arc=Math.PI*R/2
 const join=8.5*step-arc
 function straight(d,edge){
  return 96+(d<=edge?join*d/edge:join+(L-join)*(d-edge)/(L-edge))
 }
 function point(i,r=R){
  let d=((i+0.5)%37)*step-arc
  if(d<0)return [96+r*Math.sin(d/R),78-r*Math.cos(d/R)]
  if(d<L)return [straight(d,8*step-arc),78-r]
  d-=L
  if(d<Math.PI*R)return [944+r*Math.sin(d/R),78-r*Math.cos(d/R)]
  d-=Math.PI*R
  if(d<L)return [straight(L-d,9*step-arc),78+r]
  d-=L
  return [96-r*Math.sin(d/R),78+r*Math.cos(d/R)]
 }
 const idx=wheel.indexOf(n)
 const selected=seriesName||(idx>=0?zone(idx):null)

 let s='<rect x="24" y="6" width="992" height="144" rx="72" fill="#063e32"/>',highlight=''
 wheel.forEach((v,i)=>{
  const edge=(r,sign)=>Array.from({length:17},(_,k)=>point(i+sign*(k/16-.5),r)).join(' L')
  const shape='M'+edge(72,1)+' L'+edge(32,-1)+' Z'
  s+='<path d="'+shape+'" fill="'+color(v)+'" stroke="#cbb888" stroke-width="1"/>'
  if(seriesName&&zone(i)!==selected)s+='<path d="'+shape+'" fill="#071516" opacity=".68"/>'
  if(seriesName&&zone(i)===selected)highlight+='<path d="'+shape+'" fill="none" stroke="'+gold+'" stroke-width="2.6"/>'
  if(v===n)highlight='<path d="'+shape+'" fill="none" stroke="'+gold+'" stroke-width="3.5"/>'
  s+=label(...point(i),v,22,v===n||seriesName&&zone(i)===selected?gold:'white')
 })
 const x=i=>point(i)[0]
 for(const i of [7.5,10.5]){
  const a=x(i),b=x(i===7.5?27.5:22.5),mid=(a+b)/2
  s+='<path d="M'+a+' 46 L'+b+' 110" stroke="#d7bc83" stroke-width="1.3"/>'
  s+='<circle cx="'+mid+'" cy="78" r="15" fill="#063e32"/>'+'<g class="trackLogo">'+monogram(mid,78,24)+'</g>'
 }
 for(const [cx,name,on] of [[275,'Voisins du Zéro',selected===zone(0)],[588,'Orphelins',selected===zone(8)],[850,'Tiers du cylindre',selected===zone(11)]]){
  s+=label(cx,78,name,20,on?gold:'white')
 }
 drawSurface(target,s+highlight+(overlay?overlay(point):""))
 target.trackPoint=point
 if(idx>=0&&target.matches('#track,#liveTrack'))target.insertAdjacentHTML('beforeend',ballMarkup(point(idx,restingBall)))
 if(target===track||target.id==='seriesTrack'){
  target.dataset.focusX=idx>=0?point(idx)[0]:[275,588,850][[zone(0),zone(8),zone(11)].indexOf(selected)]
  centerTrack(target)
 }
}
function centerTrack(svg){
 const box=svg.parentElement
 box.scrollLeft=viewCoord(Number(svg.dataset.focusX||520),1040)*svg.clientWidth/1040-box.clientWidth/2
}
// Estomper les chiffres coupés, sans masquer les extrémités accessibles du tapis.
for(const id of ['scroll','orderScroll','seriesScroll','liveScroll']){
 const box=document.getElementById(id)
 const updateEdges=()=>{
  const left=box.scrollLeft
  const right=box.scrollWidth-box.clientWidth-left
  box.classList.toggle('more-left',left>1)
  box.classList.toggle('more-right',right>1)
 }
 box.addEventListener('scroll',updateEdges,{passive:true})
 const resize=new ResizeObserver(updateEdges)
 resize.observe(box)
 resize.observe(box.querySelector('svg'))
}
function bindZoom(svg,action){
 svg.onclick=action
 svg.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault()
   if(!e.repeat)action()
  }
 }
}
for(const oval of [track,document.getElementById('seriesTrack')]){
 oval.setAttribute('aria-pressed','false')
 bindZoom(oval,()=>{
  const zoom=oval.parentElement.classList.toggle('magnified')
  oval.setAttribute('aria-pressed',String(zoom))
  centerTrack(oval)
 })
 new ResizeObserver(()=>centerTrack(oval)).observe(oval.parentElement)
}
let active=0
// Relative weights per family, independent of the number of eligible positions.
const frequencies={
 1:[51,36,8,4,1],
 3:[45,39,10,4,2],
 5:[44,40,10,4,2]
}
const family={'Plein':0,'Cheval':1,'Carré':2,'Quatre premiers':2,'Transversale pleine':3,'Trio':3,'Sixain':4}
function drawBet(pool,levelValue){
 const groups=frequencies[levelValue].map(()=>[])
 for(const b of pool)groups[family[b.name]].push(b)
 const weights=groups.map((group,i)=>group.length?frequencies[levelValue][i]:0)
 let ticket=Math.random()*weights.reduce((a,b)=>a+b,0)
 let index=0
 while(ticket>=weights[index])ticket-=weights[index++]
 const choices=groups[index]
 const pick=choices[Math.floor(Math.random()*choices.length)]
 pool.splice(pool.indexOf(pick),1)
 return pick
}
const difficulty={1:[3,10],3:[11,25],5:[26,50],custom:[10,30]}
function randomInt(min,max){return min+Math.floor(Math.random()*(max-min+1))}
function chipLimit(bet){
 return ({1:20,2:40,3:60,4:80,6:120})[bet.nums.length]??Infinity
}
function capacity(pool){return pool.reduce((sum,b)=>sum+chipLimit(b),0)}
function stacks(levelValue,pool){
 const [low,high]=difficulty[levelValue]
 const count=randomInt(low,Math.min(high,capacity(pool)))
 if(levelValue==="custom")levelValue=3
 const limit=Math.min(count,pool.length)
 const roll=Math.random()
 const fullChance={1:.04,3:.08,5:.12}[levelValue]
 let size
 if(limit<=2||roll<fullChance)size=limit
 else if(roll<{1:.86,3:.76,5:.64}[levelValue])size=randomInt(2,Math.min(4,limit))
 else size=randomInt(Math.min(5,limit),limit)
 const chosen=[]
 while(chosen.length<size||capacity(chosen)<count)chosen.push(drawBet(pool,levelValue))
 const piles=chosen.map(b=>({b,k:1}))
 const open=piles.slice()
 for(let i=piles.length;i<count;i++){
  const j=randomInt(0,open.length-1)
  if(++open[j].k===chipLimit(open[j].b))open.splice(j,1)
 }
 return piles
}
let enabled=new Set([0,1,2,3,4])
// Par défaut, la première douzaine. Une sélection vide garde le tirage libre.
// Le filtre vise uniquement le gagnant.
const firstDozen=Array.from({length:12},(_,i)=>i+1)
let selectedWinners=[...firstDozen],winnerBag=[]
function nextWinner(numbers){
 if(!selectedWinners.length)return numbers[randomInt(0,numbers.length-1)]
 if(!winnerBag.length){
  winnerBag=[...selectedWinners]
  for(let i=winnerBag.length-1;i>0;i--){
   const j=randomInt(0,i)
   ;[winnerBag[i],winnerBag[j]]=[winnerBag[j],winnerBag[i]]
  }
  const last=winnerBag.length-1
  if(last>0&&winnerBag[last]===Number(winner.textContent)){
   const j=randomInt(0,last-1)
   ;[winnerBag[last],winnerBag[j]]=[winnerBag[j],winnerBag[last]]
  }
 }
 return winnerBag.pop()
}
function eligible(types=enabled,minimum=difficulty[savedLevel][0]){
 const allowed=bets.filter(b=>types.has(family[b.name]))
 const numbers=Array.from(new Set(allowed.flatMap(b=>b.nums))).filter(n=>capacity(allowed.filter(b=>b.nums.includes(n)))>=minimum)
 return {allowed,numbers}
}
let lastRound=null,returnRound=null
let roundPiles=[]
const calcDetail=document.getElementById('calcDetail')
const payNames={35:'Plein',17:'Cheval',11:'Transversale',8:'Carré',5:'Sixain'}
// Le raisonnement du croupier : regrouper par rapport, additionner, puis convertir.
function explain(unit){
 const terms=Object.keys(payNames).map(Number).sort((a,b)=>b-a).flatMap(pay=>{
  const count=roundPiles.reduce((sum,p)=>sum+(p.pay===pay?p.k:0),0)
  return count?['<span><small>'+payNames[pay]+'</small>'+count+' × '+pay+' = <b>'+count*pay+'</b></span>']:[]
 })
 const money=n=>n.toLocaleString('fr-FR')
 calcDetail.innerHTML=terms.join('<i>+</i>')+'<i>=</i><span class="sum"><small>Total</small><b>'+money(total)+'</b> jetons</span>'
  +(unit>1?'<i>→</i><span class="sum"><small>Couleur à '+unit+' €</small>'+money(total)+' × '+unit+' = <b>'+money(total*unit)+' €</b></span>':'')
 calcDetail.hidden=false
}
const backButton=document.getElementById('previous')
function snapshot(){
 return {n:Number(winner.textContent),board:felt.innerHTML,total,active,piles:roundPiles,
 fields:payments.map(({form,input,message,ok,skip})=>({
 state:form.className,value:input.value,locked:input.disabled,
 message:message.textContent,ok:ok.textContent,skip:skip.textContent
 }))}
}
function restore(saved){
 clearTimeout(timer)
 const {n}=saved
 total=saved.total
 roundPiles=saved.piles
 calcDetail.hidden=true
 winner.textContent=n;winner.style.background=color(n)
 sector.textContent=zone(wheel.indexOf(n));race(n)
 drawSurface(felt,saved.board)
 payments.forEach(({form,input,message,ok,skip,hint},i)=>{
  const f=saved.fields[i]
  form.className=f.state;input.value=f.value;message.textContent=f.message
  ok.textContent=f.ok;skip.textContent=f.skip
  input.disabled=ok.disabled=hint.disabled=skip.disabled=form.hidden||f.locked
 })
 activate(saved.active>=0&&!payments[saved.active].form.hidden?saved.active:payments.findIndex(p=>!p.input.disabled))
 focusWinner()
}
backButton.onclick=()=>{
 if(!lastRound||returnRound)return
 clearTimeout(timer)
 returnRound=snapshot()
 restore(lastRound)
 backButton.disabled=true
}
function round(){
 const remote=sprint.running?sprint.layout():null
 if(returnRound){
  restore(returnRound)
  returnRound=null
  backButton.disabled=false
  return
 }
 if(!sprint.running&&felt.innerHTML){lastRound=snapshot();backButton.disabled=false}
 if(!sprint.running)calcStreak.begin()

 const {allowed,numbers}=sprint.running?eligible(new Set([0,1,2,3,4]),3):eligible()
 let n=remote?.n??nextWinner(numbers),pool=allowed.filter(b=>b.nums.includes(n)),s=base
 winner.textContent=n;winner.style.background=color(n);sector.textContent=zone(wheel.indexOf(n));race(n)
 const pos=bets.find(b=>b.nums.length===1&&b.nums[0]===n);s+=n===0?zeroCell(true):rect(pos.x-36,pos.y-35,72,70,'none','#ffda72',5)
 total=0
 roundPiles=[]
 calcDetail.hidden=true
 for(const {b,k} of remote?.piles??stacks(sprint.running?sprint.level():savedLevel,pool)){
 total+=k*b.pay
 roundPiles.push({pay:b.pay,k})
 s+=chip(b.x,b.y,k,'#ff91ad')
 }

 drawSurface(felt,s)
 dealChips(felt)
 rollBall(track,n)
 clearTimeout(timer)
 for(const {form,input,ok,skip,message,hint} of payments){
  form.className=''
  input.value=message.textContent=''
  input.disabled=ok.disabled=hint.disabled=skip.disabled=form.hidden
  ok.textContent='OK';skip.textContent='Passer'
 }
 activate(0)
 focusWinner()
}


const payments=Array.from(document.querySelectorAll('.payments form'),(form,i)=>{
 const input=form.querySelector('input'),ok=form.querySelector('button')
 const skip=form.querySelector('.skip'),message=form.querySelector('output')
 const hint=form.querySelector('.hint')
 const answer=()=>total*Number(form.dataset.unit)
 hint.onclick=()=>{
  if(input.disabled)return
  if(sprint.running)return
  if(!returnRound)calcStreak.assist()
  activate(i)
  form.className='revealed'
  message.textContent='Réponse : '+answer().toLocaleString('fr-FR')+(i?' €':' jetons')
  explain(Number(form.dataset.unit))
 }
 function finish(pass){
  if(input.disabled)return
  const correct=Number(input.value)===answer()
  if(sprint.running){if(!pass&&input.value)sprint.submit();return}
  if(pass&&!returnRound)calcStreak.assist()
  if(!pass&&!correct){
   if(!returnRound)calcStreak.miss()
   answerFeedback(false)
   form.className='wrong';message.textContent='Réessayez'
   nudge(form,'shake')
   input.focus();input.select()
   return
  }
  form.className=pass?'skipped':'correct'
  if(!pass)nudge(form,'pop')
  if(pass)input.value=''
  ok.textContent=pass?'—':'✓ OK'
  message.textContent=pass?'Passé':'Correct';skip.textContent=pass?'Passé':'✓ OK'
  input.disabled=ok.disabled=hint.disabled=skip.disabled=true
  const pending=payments.map((_,d)=>(i+d+1)%payments.length).find(j=>!payments[j].input.disabled)
  let milestone=false
  if(pending===undefined){
   activate(-1)
   if(!returnRound&&!pass)milestone=calcStreak.complete(savedLevel,calcPromotion()?.name)
   if(!milestone)timer=setTimeout(round,1100)
  }
  else activate(pending)
  if(!pass)answerFeedback(true,milestone)
 }
 input.onfocus=()=>activate(i)
 input.onclick=()=>activate(i)
 input.oninput=()=>{form.className='';message.textContent=''}
 form.onsubmit=e=>{e.preventDefault();finish(false)}
 skip.onclick=()=>finish(true)
 return {form,input,ok,skip,message,hint}
})
function activate(i){
 active=i
 if(document.activeElement?.tagName==='INPUT'&&document.activeElement!==payments[i]?.input)document.activeElement.blur()
 payments.forEach((p,j)=>p.form.toggleAttribute('data-active',j===i))
 revealActive()
}
function revealActive(){
 const field=payments[active]?.form
 if(!field)return
 const row=field.parentElement
 row.scrollLeft=field.offsetLeft+(field.offsetWidth-row.clientWidth)/2
}
function enterKey(key){
 const p=payments[active]
 if(!p||p.input.disabled)return
 const {input,form}=p
 if(key!=='OK')tableSound.tap()
 if(key==='OK'){
  if(input.value)form.requestSubmit()
  return
 }
 if(key==='⌫')input.value=input.value.slice(0,-1)
 else if(form.className==='wrong')input.value=key
 else if(input.value.length<7)input.value+=key
 input.oninput()
}
document.querySelectorAll('#pad button').forEach(btn=>{
 btn.onmousedown=e=>e.preventDefault()
 btn.onclick=()=>enterKey(btn.textContent)
})
document.addEventListener('keydown',e=>{
 if(document.getElementById("sprintPanel").open||document.getElementById("exercise").hidden||e.ctrlKey||e.metaKey||e.altKey||menu.open||e.target.tagName==='SELECT')return
 if(e.key==='Enter'&&e.target.tagName==='BUTTON'&&!e.target.closest('#pad'))return
 const key=({Enter:'OK',Backspace:'⌫'})[e.key]||e.key
 if(/^[0-9]$/.test(key)||key==='OK'||key==='⌫'){
  e.preventDefault();enterKey(key)
 }
})
const phoneLayout=matchMedia('(max-width:900px),(pointer:coarse),(max-height:600px)')
function focusWinner(zoom=phoneLayout.matches){
 const box=felt.parentElement
 box.classList.toggle('zoom',zoom)
 felt.setAttribute('aria-pressed',String(zoom))
 const n=Number(winner.textContent)
 const compact=zoom&&phoneLayout.matches
 // Laisser de la place au sommet des piles sur la ligne des transversales.
 const offset=compact?6:0
 let top=compact?38+offset:0,bottom=compact?294+offset:390
 // A short landscape viewport can omit a distant row only if it has no chips.
 if(compact&&matchMedia('(orientation:landscape) and (max-height:600px)').matches&&n){
  const ys=Array.from(felt.querySelectorAll(':scope > g[transform]'),g=>g.transform.baseVal.getItem(0).matrix.f)
  const middle=234-76*((n-1)%3)
  if(Math.min(middle,...ys)>=158)top=113
  else if(Math.max(middle,...ys)<=158)bottom=204
 }
 felt.style.setProperty('--fit',1120/(bottom-top))
 felt.setAttribute('viewBox','0 '+top+' 1120 '+(bottom-top))
 const x=n?131+78*Math.floor((n-1)/3):53
 box.scrollLeft=zoom?viewCoord(x)*felt.clientWidth/1120-box.clientWidth/2:0
}
bindZoom(felt,()=>focusWinner(!felt.parentElement.classList.contains('zoom')))
window.addEventListener('resize',()=>{
 if(!document.getElementById('exercise').hidden){
  focusWinner(felt.parentElement.classList.contains('zoom'))
  revealActive()
 }
})
const valueOptions=Array.from(menu.querySelectorAll('#values input'))
function applyValues(){
 const chosen=valueOptions.filter(item=>item.checked).map(item=>item.value)
 payments.forEach(({form},i)=>form.hidden=i>0&&!chosen.includes(form.dataset.unit))
 const row=payments[0].form.parentElement
 row.style.setProperty('--columns',Math.min(3,chosen.length+1))
}
applyValues()
next.onclick=round
const filters=Array.from(menu.querySelectorAll('.filters input'))
let savedLevel=level.value
function calcPromotion(){
 const target={1:{id:'3',name:'intermédiaire'},3:{id:'5',name:'avancé'}}[savedLevel]
 if(!target)return
 const {numbers}=eligible(enabled,difficulty[target.id][0])
 if(numbers.length&&selectedWinners.every(n=>numbers.includes(n)))return target
}
const calcStreak=createStreak('exercise',promote=>{
 if(promote){
  savedLevel=level.value=calcPromotion().id
  lastRound=returnRound=null
  backButton.disabled=true
  felt.innerHTML=''
 }
 round()
})
const rangeBox=document.getElementById('rangeBox')
const lowCount=document.getElementById('lowCount'),highCount=document.getElementById('highCount')
function syncRange(){
 rangeBox.hidden=rangeBox.disabled=level.value!=='custom'
 highCount.setCustomValidity(!rangeBox.disabled&&highCount.value&&highCount.valueAsNumber<lowCount.valueAsNumber?'Le maximum doit être supérieur ou égal au minimum.':'')
}
function resetRange(){
 ;[lowCount.value,highCount.value]=difficulty.custom
 syncRange()
}
level.onchange=lowCount.oninput=highCount.oninput=syncRange
resetRange()
function updateFilters(){
 const count=filters.filter(f=>f.checked).length
 filters.forEach(f=>f.disabled=count===1&&f.checked)
}
filters.forEach(f=>f.onchange=updateFilters)
const picker=document.getElementById('numberPanel')
const gridNumbers=document.getElementById('numberGrid')
const numberZoom=document.getElementById('numberZoom')
const numberViewport=document.getElementById('numberViewport')
function zoomNumbers(on){
 numberZoom.setAttribute('aria-pressed',String(on))
 numberZoom.textContent=on?'Zoom −':'Zoom +'
 numberViewport.classList.toggle('magnified',on)
 if(on){
  const target=gridNumbers.querySelector('[aria-pressed=true]')||gridNumbers.lastElementChild
  const cell=target.getBoundingClientRect(),box=numberViewport.getBoundingClientRect()
  numberViewport.scrollLeft+=cell.left-box.left+(cell.width-box.width)/2
 }else numberViewport.scrollLeft=0
}
numberZoom.onclick=()=>zoomNumbers(!numberViewport.classList.contains('magnified'))
const chooseNumbers=document.getElementById('chooseNumbers')
const numberSummary=document.getElementById('numberSummary')
let draftWinners=[...selectedWinners],picks=new Set()
function describeWinners(numbers){
 if(!numbers.length)return 'Tous les numéros'
 return numbers.join()===firstDozen.join()?'1ʳᵉ douzaine · 1 à 12':numbers.join(' · ')
}
numberSummary.textContent=describeWinners(draftWinners)
function updateNumberPanel(){
 for(const button of gridNumbers.querySelectorAll('button')){
  button.setAttribute('aria-pressed',String(picks.has(Number(button.value))))
 }
 const all=!picks.size||picks.size===37
 document.getElementById('numberCount').textContent=all?'Tous les numéros':picks.size+' / 37'
 document.getElementById('confirmNumbers').textContent=all?'Utiliser tous les numéros':'Valider la sélection'
 document.getElementById('clearNumbers').disabled=!picks.size
}
function numberButton(n){
 const button=document.createElement('button')
 button.type='button'
 button.value=button.textContent=String(n)
 button.style.backgroundColor=color(n)
 button.onclick=()=>{
  if(picks.has(n))picks.delete(n)
  else picks.add(n)
  updateNumberPanel()
 }
 return button
}
for(const start of [34,22,10]){
 const dozen=document.createElement('div')
 for(let row=0;row<3;row++){
  for(let col=0;col<4;col++)dozen.append(numberButton(start+row-3*col))
 }
 gridNumbers.append(dozen)
}
gridNumbers.append(numberButton(0))
function toggleNumberPanel(open){
 picker.hidden=!open
 menu.classList.toggle('choosing',open)
 menu.setAttribute('aria-labelledby',open?'numberTitle':'difficultyTitle')
 menu.scrollTop=0
 if(open){
  zoomNumbers(false)
  picks=new Set(draftWinners)
  updateNumberPanel()
  document.getElementById('cancelNumbers').focus()
 }else{
  numberSummary.textContent=describeWinners(draftWinners)
  if(menu.open)chooseNumbers.focus()
 }
}
chooseNumbers.onclick=()=>toggleNumberPanel(true)
document.getElementById('cancelNumbers').onclick=()=>toggleNumberPanel(false)
document.getElementById('clearNumbers').onclick=()=>{picks.clear();updateNumberPanel()}
document.getElementById('confirmNumbers').onclick=()=>{
 draftWinners=picks.size===37?[]:[...picks].sort((a,b)=>a-b)
 clearLimitError()
 toggleNumberPanel(false)
}
menu.addEventListener('cancel',e=>{
 if(!picker.hidden){e.preventDefault();toggleNumberPanel(false)}
})
menu.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const types=new Set(filters.filter(f=>f.checked).map(f=>Number(f.value)))
 const minimum=level.value==='custom'?lowCount.valueAsNumber:difficulty[level.value][0]
 const {numbers}=eligible(types,minimum)
 if(!numbers.length){
  const allowed=eligible(types,1).allowed
  const max=Math.max(...wheel.map(n=>capacity(allowed.filter(b=>b.nums.includes(n)))))
  const error=document.getElementById('limitError')
  error.textContent='Maximum possible avec ces paris : '+max+' jetons. Diminuez le minimum ou ajoutez un type de pari.'
  error.scrollIntoView({block:'nearest'})
  return
 }
 const unavailable=draftWinners.filter(n=>!numbers.includes(n))
 if(unavailable.length){
  const error=document.getElementById('limitError')
  error.textContent='Numéros incompatibles avec ces paris ou ce minimum : '+unavailable.join(', ')+'. Modifiez la sélection ou les paramètres.'
  error.scrollIntoView({block:'nearest'})
  return
 }
 calcStreak.reset()
 const changedNumbers=selectedWinners.join()!==draftWinners.join()
 if(changedNumbers){
  selectedWinners=[...draftWinners]
  winnerBag=[]
  returnRound=lastRound=null
  backButton.disabled=true
  felt.innerHTML=''
 }else if(returnRound){
  restore(returnRound)
  returnRound=null
 }
 savedLevel=level.value
 if(savedLevel==='custom')difficulty.custom=[lowCount.valueAsNumber,highCount.valueAsNumber]
 enabled=types
 applyValues()
 menu.close()
 round()
}
function clearLimitError(){document.getElementById('limitError').textContent=''}
menu.addEventListener('input',clearLimitError)
menu.onclose=()=>{
 draftWinners=[...selectedWinners]
 toggleNumberPanel(false)
 clearLimitError()
 valueOptions.forEach((item,i)=>item.checked=!payments[i+1].form.hidden)
 level.value=savedLevel
 resetRange()
 filters.forEach(f=>f.checked=enabled.has(Number(f.value)))
 updateFilters()
}





const sprint=(()=>{
 const el=id=>document.getElementById(id)
 const panel=el('sprintPanel'),btn=el('sprintBtn'),page=el('exercise'),clock=el('spClock')
 const save=el('spSave')
 let lastTick=0
 let running=false,start,end,hits,errors,tick,free,result
 const level=()=>hits<4?1:hits<8?3:5
 const bonus=()=>hits<=4?10:hits<=8?15:20
 const offline=el('spOffline'),bar=el('spBar'),scoresKey='rouletteHorsLigne'
 function localScores(){
  try{return JSON.parse(localStorage.getItem(scoresKey))||[]}catch{return []}
 }
 // Mêmes fréquences que le challenge : le 5 une fois sur deux, 4 et 6 pour 35 %, 0 à 3 pour 15 %.
 function localWinner(){
  const ticket=Math.random()
  return ticket<.5?5:ticket<.675?4:ticket<.85?6:randomInt(0,3)
 }
 function saveLocal(){
  const entry={hits,errors,seconds:result.seconds,at:Date.now()}
  const list=[...localScores(),entry].sort((a,b)=>b.hits-a.hits||a.errors-b.errors||a.seconds-b.seconds).slice(0,10)
  try{localStorage.setItem(scoresKey,JSON.stringify(list))}catch{}
  return list[0].at===entry.at
 }
 function flash(text,good){
  clock.querySelector('em')?.remove()
  const note=document.createElement('em')
  note.className=good?'gain':'loss'
  note.textContent=text
  clock.append(note)
  setTimeout(()=>note.remove(),900)
 }
 const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 const endpoint='https://shuqgpzsmvbsaujzplds.supabase.co/rest/v1/rpc/roulette_chrono'
 const publishable='sb_publishable_eNzmlcDkIfVksItXOmbLRA_Aa74R9tv'
 let session=null,waiting=false,epoch=0,period='day',request=0
 const status=el('spStatus'),play=el('spStart')
 async function rpc(cmd,args={}){
  const controller=new AbortController()
  const abort=setTimeout(()=>controller.abort(),6000)
  try{
   const res=await fetch(endpoint,{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({cmd,...args}),signal:controller.signal})
   if(!res.ok)throw Error('Supabase '+res.status)
   return await res.json()
  }finally{clearTimeout(abort)}
 }
 function display(data){
  const list=el('spBoard')
  list.replaceChildren()
  if(!data.length)list.textContent='Aucun score enregistré.'
  data.forEach((x,i)=>{
   const row=document.createElement('div')
   for(const v of [i+1,x.name,'✓ '+x.hits,'✗ '+x.errors,time(x.seconds)]){
    const cell=document.createElement('span')
    cell.textContent=v
    row.append(cell)
   }
   list.append(row)
  })
 }
 async function board(){
  const id=++request
  for(const button of el('spTabs').children)button.setAttribute('aria-pressed',String(period===button.value))

  el('spBoard').textContent='Chargement…'
  el('spBoardTitle').textContent='Classement · Top 10'
  el('spNotice').hidden=false
  try{
   const data=await rpc(period)
   if(request===id){display(data);offline.hidden=true}
  }catch{
   if(request!==id)return
   const scores=localScores()
   offline.hidden=false
   if(!scores.length){
    el('spBoard').textContent='Classement indisponible. Retouchez la période pour réessayer.'
    return
   }
   el('spBoardTitle').textContent='Vos scores hors ligne · cet appareil'
   el('spNotice').hidden=true
   display(scores.map(x=>({...x,name:new Date(x.at).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})})))
  }
 }
 for(const button of el('spTabs').children)button.onclick=()=>{period=button.value;board()}
 function layout(){
  if(!session)return null
  if(session.local)return {n:localWinner()}
  const {n,places,chips}=session.board
  return {n,piles:places.map((nums,i)=>({b:bets.find(b=>b.nums.join()===nums.join()),k:chips[i]}))}
 }
 function validateLocal(){
  const correct=Number(payments[0].input.value)===total
  if(correct){
   hits++
   end+=bonus()*1000
   flash('+'+bonus()+' s',true)
   answerFeedback(true,hits===4||hits===8)
   round()
  }else{
   errors++
   end-=5000
   if(end>performance.now())mistake()
   else answerFeedback(false)
  }
  update()
 }
 async function validate(){
  const id=epoch,guess=Number(payments[0].input.value),attempt=hits+errors
  waiting=true
  payments[0].input.disabled=true
  payments[0].message.textContent='Validation…'
  try{
   const data=await rpc('answer',{ticket:session.ticket,attempt,guess})
   if(epoch!==id)return
   const correct=data.hits>hits
   session=data
   hits=data.hits
   errors=data.errors
   end=performance.now()+data.ms
   payments[0].input.disabled=false
   if(correct){
    flash('+'+bonus()+' s',true)
    answerFeedback(true,hits===4||hits===8)
    round()
   }else if(data.ms>0)mistake()
  }catch{
   if(epoch!==id)return
   payments[0].input.disabled=false
   payments[0].message.textContent='Connexion perdue · Réessayez'
  }finally{
   if(epoch===id){waiting=false;update()}
  }
 }
 function mistake(){
  answerFeedback(false)
  payments[0].form.className='wrong'
  payments[0].message.textContent='−5 s · Réessayez'
  flash('−5 s',false)
  nudge(payments[0].form,'shake')
  payments[0].input.value=''
 }
 function show(done){
  status.textContent=''
  play.disabled=false
  if(done){

   el('spPrivacy').textContent=!hits?'Il faut au moins une bonne réponse pour enregistrer un score.':'En enregistrant, vous publiez votre pseudo et votre score. Utilisez un pseudonyme.'
   save.querySelector('button').disabled=false
  }
  el('spIntro').hidden=done
  el('spEnd').hidden=!done
  el('spStart').textContent=done?'Rejouer':'Démarrer'
  el('spTitle').textContent=done?'Temps écoulé':'Challenge 104'
  if(done){
   el('spSummary').textContent='✓ '+hits+(hits>1?' corrects':' correct')+' · ✗ '+errors+(errors>1?' erreurs':' erreur')+' · '+time(result.seconds)
   save.hidden=!hits||result.local
   save.reset()
   if(result.local){
    const top=hits>0&&saveLocal()
    el('spPrivacy').textContent=(top?'Nouveau record sur cet appareil ! ':'')+'Partie hors ligne : le score reste sur cet appareil et n’entre pas dans le classement.'
   }
   tableSound.finish()
  }
  offline.hidden=!(done&&result.local)
  offline.textContent=done?'Rejouer hors ligne':'S’entraîner hors ligne'
  board()
  panel.showModal()
  panel.scrollTop=0
 }
 function stop(){
  epoch++;session=null;waiting=false
  running=false
  clearInterval(tick)
  clock.hidden=bar.hidden=true
  page.hidden=true
  el('home').hidden=false
  page.querySelector('header span').textContent='Calcul des paiements'
  page.classList.remove('timed')
  payments.forEach((p,i)=>p.form.hidden=free.hidden[i])
  payments[0].form.parentElement.style.setProperty('--columns',free.columns)
  returnRound=free.returnRound
  if(free.saved)restore(free.saved)
  else felt.replaceChildren()
  backButton.disabled=free.disabled

 }
 function update(){
  if(!running)return
  const now=performance.now()
  if(now>=end){
   if(waiting)return
   result={hits,errors,local:Boolean(session?.local),ticket:session?.ticket,seconds:session?.seconds??Math.ceil((end-start)/1000)}
   stop()
   show(true)
   return
  }
  const left=Math.ceil((end-now)/1000)
  if(left<=10&&left!==lastTick)tableSound.tick()
  lastTick=left
  bar.style.setProperty('--left',Math.min(1,(end-now)/90000))
  bar.classList.toggle('urgent',left<=10)
  clock.firstElementChild.textContent=time(left)
  clock.children[1].textContent='✓ '+hits+' · '+({1:'Novice',3:'Intermédiaire',5:'Avancé'})[level()]
  clock.classList.toggle('urgent',end-now<=10000)
 }
 function submit(){
  if(!waiting&&session&&performance.now()<end)return session.local?validateLocal():validate()
  update()
 }
 btn.onclick=()=>{if(running){stop();show(false)}}
 panel.onclose=()=>{
  if(!running&&!panel.open&&location.hash==='#defi')location.hash='#exercices'
 }
 el('spClose').onclick=()=>panel.close()
 play.onclick=async()=>{
  const id=++epoch
  play.disabled=true
  {
   status.textContent='Connexion au serveur…'
   try{
    const data=await rpc('start')
    if(epoch!==id||!panel.open)return
    session=data
   }catch{
    if(epoch!==id)return
    status.textContent='Serveur indisponible. Réessayez, ou entraînez-vous hors ligne.'
    offline.hidden=false
    play.disabled=false
    return
   }
  }
  begin()
 }
 offline.onclick=()=>{
  epoch++
  session={local:true,ms:90000}
  begin()
 }
 function begin(){
  panel.close()
  el('home').hidden=true
  page.hidden=false
  page.querySelector('header span').textContent='Challenge 104'
  window.scrollTo(0,0)
  const row=payments[0].form.parentElement
  free={saved:felt.innerHTML?snapshot():null,hidden:payments.map(p=>p.form.hidden),columns:row.style.getPropertyValue('--columns'),returnRound,disabled:backButton.disabled}
  returnRound=null
  running=true
  hits=errors=0
  payments.forEach((p,i)=>p.form.hidden=i!==0)
  row.style.setProperty('--columns',1)
  page.classList.add('timed')

  clock.hidden=bar.hidden=false
  round()
  start=performance.now()
  end=start+session.ms
  tick=setInterval(update,100)
  update()
 }
 save.onsubmit=async e=>{
  e.preventDefault()
  const name=save.querySelector('input').value.trim()
  if(!name||!result)return
  if(result.ticket){
   const current=result,button=save.querySelector('button')
   button.disabled=true
   status.textContent='Enregistrement…'
   try{
    await rpc('save',{ticket:current.ticket,pseudo:name})
    if(result!==current||!panel.open)return
    result=null
    save.hidden=true
    el('spPrivacy').textContent=''
    status.textContent='Score enregistré · '+name
    board()
   }catch{
    if(result===current)status.textContent='Échec de l’enregistrement. Réessayez.'
   }finally{button.disabled=false}
   return
  }
 }
 return {open(){period='day';show(false)},get running(){return running},layout,level,submit,leave(){if(running)stop();if(panel.open)panel.close()}}
})()
