const paymentOrder=[["0-1-2-3","0-1-2","0-2-3","0-1","0-2","0-3","0"],["1-2-3-4-5-6","0-1-2-3","1-2-3","0-1-2","1-2-4-5","1-4","1-2","0-1","1"],["1-2-3-4-5-6","0-1-2-3","1-2-3","0-1-2","0-2-3","1-2-4-5","2-3-5-6","2-5","1-2","2-3","0-2","2"],["1-2-3-4-5-6","0-1-2-3","1-2-3","0-2-3","2-3-5-6","3-6","2-3","0-3","3"],["4-5-6-7-8-9","1-2-3-4-5-6","4-5-6","4-5-7-8","1-2-4-5","4-7","4-5","1-4","4"],["4-5-6-7-8-9","1-2-3-4-5-6","4-5-6","4-5-7-8","5-6-8-9","1-2-4-5","2-3-5-6","5-8","4-5","5-6","2-5","5"],["4-5-6-7-8-9","1-2-3-4-5-6","4-5-6","5-6-8-9","2-3-5-6","6-9","5-6","3-6","6"],["7-8-9-10-11-12","4-5-6-7-8-9","7-8-9","7-8-10-11","4-5-7-8","7-10","7-8","4-7","7"],["7-8-9-10-11-12","4-5-6-7-8-9","7-8-9","7-8-10-11","8-9-11-12","4-5-7-8","5-6-8-9","8-11","7-8","8-9","5-8","8"],["7-8-9-10-11-12","4-5-6-7-8-9","7-8-9","8-9-11-12","5-6-8-9","9-12","8-9","6-9","9"],["10-11-12-13-14-15","7-8-9-10-11-12","10-11-12","10-11-13-14","7-8-10-11","10-13","10-11","7-10","10"],["10-11-12-13-14-15","7-8-9-10-11-12","10-11-12","10-11-13-14","11-12-14-15","7-8-10-11","8-9-11-12","11-14","10-11","11-12","8-11","11"],["10-11-12-13-14-15","7-8-9-10-11-12","10-11-12","11-12-14-15","8-9-11-12","12-15","11-12","9-12","12"],["13-14-15-16-17-18","10-11-12-13-14-15","13-14-15","13-14-16-17","10-11-13-14","13-16","13-14","10-13","13"],["13-14-15-16-17-18","10-11-12-13-14-15","13-14-15","13-14-16-17","14-15-17-18","10-11-13-14","11-12-14-15","14-17","13-14","14-15","11-14","14"],["13-14-15-16-17-18","10-11-12-13-14-15","13-14-15","14-15-17-18","11-12-14-15","15-18","14-15","12-15","15"],["16-17-18-19-20-21","13-14-15-16-17-18","16-17-18","16-17-19-20","13-14-16-17","16-19","16-17","13-16","16"],["16-17-18-19-20-21","13-14-15-16-17-18","16-17-18","16-17-19-20","17-18-20-21","13-14-16-17","14-15-17-18","17-20","16-17","17-18","14-17","17"],["16-17-18-19-20-21","13-14-15-16-17-18","16-17-18","17-18-20-21","14-15-17-18","18-21","17-18","15-18","18"],["19-20-21-22-23-24","16-17-18-19-20-21","19-20-21","19-20-22-23","16-17-19-20","19-22","19-20","16-19","19"],["19-20-21-22-23-24","16-17-18-19-20-21","19-20-21","19-20-22-23","20-21-23-24","16-17-19-20","17-18-20-21","20-23","19-20","20-21","17-20","20"],["19-20-21-22-23-24","16-17-18-19-20-21","19-20-21","20-21-23-24","17-18-20-21","21-24","20-21","18-21","21"],["22-23-24-25-26-27","19-20-21-22-23-24","22-23-24","22-23-25-26","19-20-22-23","22-25","22-23","19-22","22"],["22-23-24-25-26-27","19-20-21-22-23-24","22-23-24","22-23-25-26","23-24-26-27","19-20-22-23","20-21-23-24","23-26","22-23","23-24","20-23","23"],["22-23-24-25-26-27","19-20-21-22-23-24","22-23-24","23-24-26-27","20-21-23-24","24-27","23-24","21-24","24"],["25-26-27-28-29-30","22-23-24-25-26-27","25-26-27","25-26-28-29","22-23-25-26","25-28","25-26","22-25","25"],["25-26-27-28-29-30","22-23-24-25-26-27","25-26-27","25-26-28-29","26-27-29-30","22-23-25-26","23-24-26-27","26-29","25-26","26-27","23-26","26"],["25-26-27-28-29-30","22-23-24-25-26-27","25-26-27","26-27-29-30","23-24-26-27","27-30","26-27","24-27","27"],["28-29-30-31-32-33","25-26-27-28-29-30","28-29-30","28-29-31-32","25-26-28-29","28-31","28-29","25-28","28"],["28-29-30-31-32-33","25-26-27-28-29-30","28-29-30","28-29-31-32","29-30-32-33","25-26-28-29","26-27-29-30","29-32","28-29","29-30","26-29","29"],["28-29-30-31-32-33","25-26-27-28-29-30","28-29-30","29-30-32-33","26-27-29-30","30-33","29-30","27-30","30"],["31-32-33-34-35-36","28-29-30-31-32-33","31-32-33","31-32-34-35","28-29-31-32","31-34","31-32","28-31","31"],["31-32-33-34-35-36","28-29-30-31-32-33","31-32-33","31-32-34-35","32-33-35-36","28-29-31-32","29-30-32-33","32-35","31-32","32-33","29-32","32"],["31-32-33-34-35-36","28-29-30-31-32-33","31-32-33","32-33-35-36","29-30-32-33","33-36","32-33","30-33","33"],["31-32-33-34-35-36","34-35-36","31-32-34-35","34-35","31-34","34"],["31-32-33-34-35-36","34-35-36","31-32-34-35","32-33-35-36","34-35","35-36","32-35","35"],["31-32-33-34-35-36","34-35-36","32-33-35-36","35-36","33-36","36"]]
function centerOrder(){
 const board=document.getElementById('orderBoard')
 if(document.querySelector('#orderPage.visualisation:not(.zoomed)')){
  board.parentElement.scrollTo(0,0)
  return
 }
 const n=Number(board.dataset.winner)
 // The top chips and the sixains span y=63…291 on the SVG.
 board.parentElement.scrollTop=viewCoord(177,390)*board.clientHeight/390-board.parentElement.clientHeight/2
 board.parentElement.scrollLeft=viewCoord(n?131+78*Math.floor((n-1)/3):53)*board.clientWidth/1120-board.parentElement.clientWidth/2
}
;(()=>{
 const el=id=>document.getElementById('order'+id)
 const board=el('Board'),series=el('Ranges'),status=el('Status')
 new ResizeObserver(centerOrder).observe(board.parentElement)
 const seq=paymentOrder.map(row=>row.map(k=>bets.find(b=>b.nums.join('-')===k)))
 const palette=[['Rose','#ff87bd'],['Bleu','#5594ff'],['Jaune','#ffda45'],['Violet','#bf8aff'],['Orange','#ff963c'],['Gris','#e0e6eb'],['Cyan','#34e6ec']]
 const ranges=[[0,3],[4,33],[34,36]]
 const enabled=new Set([0,1,2])
 let advanceTimer
 function allowed(){return ranges.some(([lo,hi],i)=>enabled.has(i)&&lo<=n&&n<=hi)}
 function pickWinner(previous){
  const tickets=[0,1,1,2].filter(i=>enabled.has(i))
  const [lo,hi]=ranges[tickets[randomInt(0,tickets.length-1)]]
  if(previous<lo||previous>hi)return randomInt(lo,hi)
  return lo+(previous-lo+randomInt(1,hi-lo))%(hi-lo+1)
 }
 let visible=[]
 let n=20,test=false,targets=[],step=0,errors=0
 function shuffled(items){
  const copy=items.slice()
  for(let i=copy.length-1;i>0;i--){
   const j=randomInt(0,i)
   ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
 }
 function start(){
  clearTimeout(advanceTimer)
  el('Page').classList.toggle('visualisation',!test)
  step=errors=0
  const count=randomInt(4,Math.min(7,seq[n].length))
  visible=shuffled(palette).slice(0,count)
  const colors=shuffled(visible)
  targets=test?shuffled(seq[n]).slice(0,count).sort((a,b)=>seq[n].indexOf(a)-seq[n].indexOf(b)).map((bet,i)=>({bet,color:colors[i]})):[]
  for(const id of ['List','Colors','Status','Prompt','Next','Winner','Undo'])el(id).hidden=!test
  series.hidden=!test
  board.dataset.winner=String(n)
  el('Winner').textContent='N° '+n
  el('Learn').setAttribute('aria-pressed',String(!test))
  el('Test').setAttribute('aria-pressed',String(test))
  el('Prompt').textContent=test?'Touchez les jetons ou les couleurs dans l’ordre de paiement.':'Touchez un numéro sur le tapis pour afficher l’ordre de paiement.'
  status.textContent=''
  draw();centerOrder()
 }
 function describe(b){
  const nums=b.nums
  const title=nums.length===3?'Transversale':b.name
  const abbreviated=b.name==='Sixain'||(nums.length===3&&nums[0]!==0)
  return title+' '+(abbreviated?[nums[0],nums[nums.length-1]]:nums).join('-')
 }
 function draw(){
  const pos=seq[n].find(b=>b.name==='Plein')
  let svg=base+(n===0?zeroCell(true):rect(pos.x-36,pos.y-35,72,70,'none','#ffda72',5))
  if(!test){
   seq[n].forEach((b,i)=>{
    svg+='<circle cx="'+b.x+'" cy="'+b.y+'" r="15.5" stroke="#fff2ce" fill="#f6cf82"/>'+label(b.x,b.y,i+1,17,'#102122')
   })
   for(const b of bets.filter(b=>b.nums.length===1)){
    const v=b.nums[0]
    svg+='<rect role="button" tabindex="0" aria-label="Numéro '+v+'" data-number="'+v+'" x="'+(b.x-39)+'" y="'+(v?b.y-38:44)+'" width="78" height="'+(v?76:228)+'" fill="transparent"/>'
   }
  }else{
   for(const [name,c] of visible){
    const i=targets.findIndex(t=>t.color[0]===name)
    const {x,y}=targets[i].bet
    svg+='<g role="button" tabindex="0" aria-label="'+name+'" data-color="'+name+'"><circle cx="'+x+'" cy="'+y+'" r="18" fill="'+c+'" stroke="'+(i<step?'#52ef90':'white')+'" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="14" fill="none" stroke="#132226" stroke-dasharray="5 6" stroke-width="2"/>'+label(x,y,i<step?i+1:name[0],16,'#0b2023')+'</g>'
   }
  }
  drawSurface(board,svg)
  for(const group of board.querySelectorAll('[data-color]')){
   const chip=group.querySelector('circle')
   group.insertAdjacentHTML('afterbegin',rect(+chip.getAttribute('cx')-19.5,+chip.getAttribute('cy')-19,39,38,'transparent','none'))
  }
  el('Undo').disabled=!step
  el('Colors').innerHTML=test?visible.map(([name,c])=>{
   const paid=targets.slice(0,step).some(t=>t.color[0]===name)
   return '<button data-color="'+name+'" style="--ink:'+c+'" '+(paid?'disabled':'')+'>'+name+'</button>'
  }).join(''):''
  const rows=test?targets.slice(0,step).map(t=>t.color[0]+' · '+describe(t.bet)):[]
  el('List').innerHTML=rows.map(s=>'<li>'+s+'</li>').join('')
 }
 function choose(e){
  const hit=e.target.closest('[data-number],[data-color]')
  if(!hit)return
  if(!test){n=Number(hit.dataset.number);start();return}
  const name=hit.dataset.color
  if(step>=targets.length||targets.slice(0,step).some(t=>t.color[0]===name))return
  const ok=targets[step].color[0]===name
  answerFeedback(ok,false,step)
  status.style.color=ok?'#77efac':'#ff8989'
  if(!ok){errors++;status.textContent='Pas encore · Réessayez';return}
  step++
  if(step===targets.length)scheduleNext()
  status.textContent=step===targets.length?'Terminé · '+(errors?errors+' erreur(s)':'Sans faute !'):'Correct · '+step+' / '+targets.length
  draw()
  board.querySelector('g[data-color="'+name+'"]')?.classList.add('paid')
 }
 el('Undo').onclick=()=>{
  if(!test||!step)return
  clearTimeout(advanceTimer)
  step--
  status.style.color=''
  status.textContent=step?step+' / '+targets.length:''
  draw()
 }
 board.onclick=el('Colors').onclick=choose
 board.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(e)}}
 function nextNumber(){
  n=pickWinner(n)
  start()
 }
 function scheduleNext(){
  clearTimeout(advanceTimer)
  advanceTimer=setTimeout(()=>{
   if(test&&location.hash==='#ordre'&&step===targets.length)nextNumber()
  },1100)
 }
 function setZoom(on){
  el('Page').classList.toggle('zoomed',on)
  el('Zoom').textContent=on?'Zoom −':'Zoom +'
  el('Zoom').setAttribute('aria-pressed',String(on))
  centerOrder()
 }
 el('Zoom').onclick=()=>setZoom(!el('Page').classList.contains('zoomed'))
 window.addEventListener('hashchange',()=>{
  clearTimeout(advanceTimer)
  if(location.hash==='#ordre')el('Learn').click()
 })
 series.innerHTML=ranges.map(([lo,hi])=>'<button type="button" aria-pressed="true">'+lo+'–'+hi+'</button>').join('')
 Array.from(series.children).forEach((button,i)=>{
  button.onclick=()=>{
   if(enabled.has(i)){
    if(enabled.size===1)return
    enabled.delete(i)
   }else enabled.add(i)
   Array.from(series.children).forEach((item,j)=>{
    item.setAttribute('aria-pressed',String(enabled.has(j)))
    item.setAttribute('aria-disabled',String(enabled.size===1&&enabled.has(j)))
   })
   if(!allowed())nextNumber()
  }
 })
 el('Learn').onclick=()=>{test=false;el('Zoom').hidden=false;start();setZoom(false)}
 el('Test').onclick=()=>{
  if(test)return
  el('Zoom').hidden=true
  setZoom(false)
  test=true
  if(allowed())start()
  else nextNumber()
 }
 el('Next').onclick=nextNumber
 start()
})()
