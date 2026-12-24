const seriesGroups=[
  {name:zone(0),positions:[['0-2-3',2],['4-7',1],['12-15',1],['18-21',1],['19-22',1],['25-26-28-29',2],['32-35',1]]},
  {name:zone(8),positions:[['1',1],['6-9',1],['14-17',1],['17-20',1],['31-34',1]]},
  {name:zone(11),positions:[['5-8',1],['10-11',1],['13-16',1],['23-24',1],['27-30',1],['33-36',1]]}
 ]
;(()=>{
 const groups=seriesGroups
 const board=document.getElementById('seriesFelt')
 const buttons=document.getElementById('seriesButtons')
 const info=document.getElementById('seriesInfo')
 const positions=new Map(bets.map(b=>[b.nums.join('-'),b]))
 const ui=id=>document.getElementById('series'+id)
 const viewport=ui('Scroll'),zones=ui('Zones')
 const centers=[190,443,677,911]
 let sectionIndex=0
 function markSection(index){
  sectionIndex=index
  Array.from(zones.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(index===i)))
 }
 function focusSection(index){
  markSection(index)
  if(zones.hidden)return
  viewport.scrollLeft=viewCoord(centers[index])*board.clientWidth/1120-viewport.clientWidth/2
  viewport.scrollTop=viewCoord(158,390)*board.clientHeight/390-viewport.clientHeight/2
 }
 function setZoom(on){
  viewport.classList.toggle('enlarged',on)
  ui('Zoom').setAttribute('aria-pressed',String(on))
  ui('Zoom').textContent=on?'Zoom −':'Zoom +'
  zones.hidden=!on
  if(on)focusSection(sectionIndex)
  else viewport.scrollLeft=0
 }
 Array.from(zones.children).forEach((btn,i)=>btn.onclick=()=>focusSection(i))
 viewport.addEventListener('scroll',()=>{
  if(zones.hidden||!board.clientWidth)return
  const x=viewCoord((viewport.scrollLeft+viewport.clientWidth/2)*1120/board.clientWidth)
  const nearest=centers.reduce((best,c,i)=>Math.abs(c-x)<Math.abs(centers[best]-x)?i:best,0)
  if(nearest!==sectionIndex)markSection(nearest)
 })
 new ResizeObserver(()=>{
  if(!viewport.clientWidth)return
  focusSection(sectionIndex)
 }).observe(viewport)
 let selected=groups[0],target=null,queue=[],timerId,locked=false,testing=false
 const placed=new Map(),history=[]
 function chips(entries){
  return Array.from(entries,([key,qty])=>{
   const {x,y}=positions.get(key)
   return '<g data-position="'+key+'" data-count="'+qty+'"><title>'+key+' · '+qty+'</title>'+chip(x,y,qty,'#ff91ad')+'</g>'
  }).join('')
 }
 function display(group){
  selected=group
  for(const button of buttons.children)button.setAttribute('aria-pressed',String(button.textContent===group.name))
  race(null,document.getElementById('seriesTrack'),group.name)
  const count=group.positions.reduce((s,p)=>s+p[1],0)
  drawSurface(board,base+chips(group.positions))
  info.textContent=group.name+' · '+count+' jetons sur '+group.positions.length+' positions'
 }
 for(const group of groups){
  const button=document.createElement('button')
  button.textContent=group.name
  button.onclick=()=>{display(group);dealChips(board)}
  buttons.append(button)
 }
 function drawTest(){
  info.textContent=''
  info.removeAttribute('class')
  ui('Undo').disabled=!history.length
  ui('Clear').disabled=!placed.size
  ui('Check').disabled=locked
  board.querySelector('.placed').innerHTML=chips(placed)
 }
 function begin(){
  clearTimeout(timerId)
  if(!queue.length){
   const pool=groups.slice()
   while(pool.length)queue.push(pool.splice(randomInt(0,pool.length-1),1)[0])
   if(queue[0]===target)[queue[0],queue[1]]=[queue[1],queue[0]]
  }
  target=queue.shift()
  placed.clear()
  history.length=0
  locked=false
  ui('Target').textContent=target.name
  race(null,ui('Track'),target.name)
  board.innerHTML=base+'<g class="placed"></g>'+Array.from(positions,([key,b])=>
   '<rect data-spot="'+key+'" x="'+(b.x-19.5)+'" y="'+(b.y-19)+'" width="39" height="38" fill="transparent" role="button" tabindex="0" aria-label="'+key+'"/>'
  ).join('')
  orientLabels(board)
  focusSection(0)
  drawTest()
 }
 function put(e){
  const key=e.target.dataset.spot
  if(!testing||locked||!key)return
  history.push(new Map(placed))
  const qty=(placed.get(key)||0)+1
  if(qty>2)placed.delete(key)
  else placed.set(key,qty)
  drawTest()
  if(qty>2)tableSound.lift()
  else dropPile(board.querySelector('.placed [data-position="'+key+'"] .pile'))
 }
 board.onclick=put
 board.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();put(e)}}
 ui('Undo').onclick=()=>{
  if(locked||!history.length)return
  placed.clear()
  history.pop().forEach((qty,key)=>placed.set(key,qty))
  drawTest()
 }
 ui('Clear').onclick=()=>{
  if(locked)return
  history.push(new Map(placed))
  placed.clear()
  drawTest()
 }
 ui('Check').onclick=()=>{
  if(locked)return
  const correct=placed.size===target.positions.length&&target.positions.every(([key,qty])=>placed.get(key)===qty)
  answerFeedback(correct)
  info.textContent=correct?'Correct':'Incorrect'
  info.className=correct?'right':'wrong'
  if(correct){
   locked=true
   for(const id of ['Check','Undo','Clear'])ui(id).disabled=true
   timerId=setTimeout(begin,1100)
  }
 }
 function mode(test){
  if(testing===test)return
  testing=test
  clearTimeout(timerId)
  ui('View').setAttribute('aria-pressed',String(!test))
  ui('Test').setAttribute('aria-pressed',String(test))
  ui('Target').hidden=ui('Actions').hidden=!test
  buttons.hidden=test
  ui('Page').classList.toggle('testing',test)
  info.removeAttribute('class')
  sectionIndex=0
  setZoom(test&&phoneLayout.matches)
  if(test)begin()
  else display(selected)
 }
 ui('Zoom').onclick=()=>setZoom(zones.hidden)
 ui('View').onclick=()=>mode(false)
 ui('Test').onclick=()=>mode(true)
 window.addEventListener('hashchange',()=>{
  clearTimeout(timerId)
  if(location.hash==='#series'&&testing&&locked)begin()
 })
 display(groups[0])
 const icon=document.getElementById('seriesIcon')
 icon.setAttribute('viewBox','0 -4 479 164')
 race(null,icon,groups[0].name)
 icon.querySelectorAll('.trackLogo').forEach(logo=>logo.remove())
 icon.querySelectorAll('text').forEach(t=>{
  if(t.textContent===groups[1].name||t.textContent===groups[2].name)t.remove()
  if(t.textContent===groups[0].name){
   t.setAttribute('x',258)
   t.setAttribute('y',87)
   t.style.fontSize='27px'
  }
 })
})()
