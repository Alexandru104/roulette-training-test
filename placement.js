;(()=>{
 const ui=id=>document.getElementById('live'+id)
 const unitMenu=document.getElementById('callUnit')
 let unit=Number(unitMenu.value),currentRound
 const limits=[30,20,40]
 const positions=new Map(bets.map(b=>[b.nums.join('-'),b]))
 const expected=new Map(),placed=new Map(),moves=[]
 const board=ui('Board')
 let previous=null,locked=false,advanceTimer
 const streak=createStreak('calls',promote=>{
  if(promote)ui('Level').selectedIndex++
  start(generate())
 })
 const units=group=>group.positions.reduce((sum,[,qty])=>sum+qty,0)
 const novice=[[1,2,4,6,8,10],[1,2,4,6,8],[1,2,4,6,8,10]]
 function take(list){return list.splice(randomInt(0,list.length-1),1)[0]}
 function generate(level=Number(ui('Level').value)){
  const index=previous===null?randomInt(0,2):(previous+randomInt(1,2))%3
  const group=seriesGroups[index]
  const winner=take(wheel.filter((_,i)=>zone(i)===group.name))
  const count=level===0?1:level===1?randomInt(1,2):randomInt(2,4)
  const misses=level===2?randomInt(0,Math.min(2,count-1)):0
  const hits=[-2,-1,0,1,2].map(d=>wheel[(wheel.indexOf(winner)+d+37)%37])
  // Each call extends two pockets either side. Keep the nearest covered pocket 1–2 steps away.
  const outside=[-4,-3,3,4].map(d=>wheel[(wheel.indexOf(winner)+d+wheel.length)%wheel.length])
  const centers=[]
  const reserved=Array(37).fill(0)
  for(let i=0;i<count;i++){
   const number=take(i<misses?outside:hits)
   const covered=[-2,-1,0,1,2].map(d=>wheel[(wheel.indexOf(number)+d+37)%37])
   for(const n of covered)reserved[n]++
   centers.splice(randomInt(0,centers.length),0,{number,covered})
  }
  // Reserve one chip per announced straight before sizing the series.
  const maxUnits=Math.min(limits[index]/(level===1?2:1),...group.positions.map(([key,m])=>{
   const b=positions.get(key)
   const used=b.nums.length===1?reserved[b.nums[0]]:0
   return Math.floor((chipLimit(b)-used)/m)
  }))
  const seriesUnits=level===0?take(novice[index].filter(a=>a<=maxUnits)):randomInt(1,maxUnits)
  const stake=units(group)*seriesUnits*unit
  for(const [key,m] of group.positions){
   const b=positions.get(key)
   if(b.nums.length===1)reserved[b.nums[0]]+=m*seriesUnits
  }
  const neighbors=centers.map(({number,covered})=>{
   const room=Math.min([2,10,20][level]-1,...covered.map(n=>chipLimit(positions.get(String(n)))-reserved[n]))
   const extra=randomInt(0,room)
   for(const n of covered)reserved[n]+=extra
   return [number,5*unit*(1+extra)]
  })
  return {index,winner,stake,neighbors}
 }
 function add(key,qty){expected.set(key,(expected.get(key)||0)+qty)}
 function solve(series,winner,stake,neighbors){
  expected.clear()
  for(const [key,qty] of series.positions){
   if(positions.get(key).nums.includes(winner))add(key,stake*qty/(units(series)*unit))
  }
  for(const [n,amount] of neighbors){
   const i=wheel.indexOf(n)
   if([-2,-1,0,1,2].some(d=>wheel[(i+d+37)%37]===winner))add(String(winner),amount/(5*unit))
  }
 }
 function marker(x,y,amount,ink){
  return '<g class="callAmount" transform="translate('+x+' '+y+')"><rect x="-42" y="-19" width="84" height="40" rx="19" fill="#061b1c"/><rect x="-42" y="-21" width="84" height="38" rx="19" fill="'+ink+'" stroke="#fffbef" stroke-width="2"/>'+label(0,-2,amount+' €',amount>=1000?18:21,'#102226')+'</g>'
 }
 function start({index,winner,stake,neighbors}){
  clearTimeout(advanceTimer)
  streak.begin()
  currentRound={index,winner,stake,neighbors}
  document.querySelector('.liveHeading h2').textContent='Où placer les jetons de '+unit+' € ?'
  previous=index
  const series=seriesGroups[index]
  solve(series,winner,stake,neighbors)
  placed.clear()
  moves.length=0
  locked=false
  showing=false
  ui('Check').disabled=false
  const number=document.querySelector('.liveHeading b')
  number.textContent=winner
  number.style.background=color(winner)
  document.querySelector('.liveBets').innerHTML=[[series.name,stake],...neighbors.map(([n,a])=>[n+' et ses voisins',a])].map(([name,a])=>'<div>'+name+' <strong>'+a+' €</strong></div>').join('')
  const track=ui('Track')
  race(winner,track,null,point=>{
   const marks=neighbors.map(([n,a])=>{
    const [x,y]=point(wheel.indexOf(n))
    return {x,y,a,side:y<78?-1:1,mx:Math.max(46,Math.min(994,x))}
   }).sort((a,b)=>a.x-b.x)
   // Keep the labels in wheel order and separate adjacent amounts.
   for(const side of [-1,1]){
    const row=marks.filter(m=>m.side===side)
    row.forEach((m,i)=>{
     m.mx=Math.min(994-96*(row.length-i-1),Math.max(m.mx,i?row[i-1].mx+96:46))
    })
   }
   const top=marks.some(m=>m.side<0)?-58:0
   const bottom=marks.some(m=>m.side>0)?214:156
   track.setAttribute('viewBox','0 '+top+' 1040 '+(bottom-top))
   return marks.map(({x,y,a,side,mx})=>{
    const my=side<0?-30:186
    return '<path d="M'+mx+' '+my+' L'+x+' '+(y+side*16)+'" stroke="#ff91ad" stroke-width="3"/>'+marker(mx,my,a,'#ff91ad')
   }).join('')
  })
  const name=Array.from(track.querySelectorAll('text')).find(t=>t.textContent===series.name)
  const cx=Number(name.getAttribute('x'))
  name.setAttribute('y',71)
  name.setAttribute('style','font-size:18px')
  name.insertAdjacentHTML('afterend','<g class="seriesStake" transform="translate('+cx+' 94) scale(1 .75)">'+marker(0,0,stake,'#ffda88')+'</g>')
  orientLabels(track)
  const center=positions.get(String(winner))
  const outline=winner===0?zeroCell(true):rect(center.x-36,center.y-35,72,70,'none','#ffda72',5)
  board.innerHTML=base+outline+'<g class="liveChips"></g>'+Array.from(positions,([key,b])=>
  '<rect x="'+(b.x-19.5)+'" y="'+(b.y-19)+'" width="39" height="38" data-spot="'+key+'" fill="transparent" role="button" aria-label="'+key+'" tabindex="0"/>').join('')
  orientLabels(board)
  render()
  centerView()
  rollBall(track,winner)
 }
 function centerView(){
  const num=Number(document.querySelector('.liveHeading b').textContent)
  const box=ui('Scroll'),oval=ui('Oval')
  if(!box.clientWidth)return
  const spot=positions.get(String(num))
  box.scrollLeft=viewCoord(spot.x)*board.clientWidth/1120-box.clientWidth/2
  box.scrollTop=viewCoord(spot.y,390)*board.clientHeight/390-box.clientHeight/2
  // Keep the winning pocket, neighbour amounts and series stake together when possible.
  const track=ui('Track')
  const markers=[...track.querySelectorAll('.callAmount')]
  const pocket=Array.from(track.querySelectorAll('text')).find(t=>t.textContent===String(num))
  const bounds=track.getBoundingClientRect()
  const areas=[pocket,...markers].map(el=>el.getBoundingClientRect())
  const left=Math.min(...areas.map(r=>r.left)),right=Math.max(...areas.map(r=>r.right))
  const center=right-left<=oval.clientWidth-10?(left+right)/2:areas[0].left+areas[0].width/2
  oval.scrollLeft=center-bounds.left-oval.clientWidth/2
 }
 new ResizeObserver(centerView).observe(ui('Scroll'))
 window.addEventListener('resize',centerView)
 const result=ui('Result')
 let showing=false
 function render(){
  board.querySelector('.liveChips').innerHTML=Array.from(showing?expected:placed,([key,qty])=>{
   const {x,y}=positions.get(key)
   return chip(x,y,qty,'#ff91ad')
  }).join('')
  ui('Undo').disabled=showing||!moves.length
  ui('Reset').disabled=showing||!placed.size
  ui('Check').disabled=showing
  ui('Hint').disabled=false
  ui('Hint').setAttribute('aria-pressed',String(showing))
  ui('Hint').setAttribute('aria-label',showing?'Masquer la solution':'Afficher la solution')
  result.style.color=''
  result.textContent=showing?'Solution · '+Array.from(expected,([key,k])=>{
   const type=positions.get(key).name.replace('Trio','Transversale')
   return type+' '+key+' : '+k+' jeton'+(k>1?'s':'')+' ('+(unit*k)+' €)'
  }).join(' · '):''
 }
 ui('Hint').onclick=()=>{
  if(locked)return
  showing=!showing
  render()
  if(showing){streak.assist();centerView();dealChips(board)}
 }
 function change(e){
  const key=e.target.dataset.spot
  if(showing||locked||!key)return
  const k=(placed.get(key)||0)+1
  if(k>100)return
  moves.push(new Map(placed))
  placed.set(key,k)
  render()
  dropPile(board.querySelectorAll('.liveChips .pile')[[...placed.keys()].indexOf(key)])
 }
 board.onclick=change
 board.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();change(e)}}


 ui('Undo').onclick=()=>{
  if(locked||!moves.length)return
  placed.clear()
  moves.pop().forEach((qty,key)=>placed.set(key,qty))
  render()
 }
 ui('Reset').onclick=()=>{if(locked)return;moves.push(new Map(placed));placed.clear();render()}
 ui('Check').onclick=()=>{
  if(locked)return
  const ok=placed.size===expected.size&&Array.from(expected).every(([key,k])=>placed.get(key)===k)
  if(!ok)streak.miss()
  const level=ui('Level').value
  const milestone=ok&&streak.complete(level,['intermédiaire','avancé'][level])
  answerFeedback(ok,milestone)
  result.textContent=ok?'Correct !':'Incorrect · Réessayez'
  if(ok){
   locked=true
   ui('Hint').disabled=ui('Check').disabled=ui('Undo').disabled=ui('Reset').disabled=true
   if(!milestone)advanceTimer=setTimeout(()=>start(generate()),1100)
  }
  result.style.color=ok?'#78efaa':'#ff9194'
 }
 ui('Skip').onclick=()=>start(generate())
 ui('Level').onchange=()=>{streak.reset();start(generate())}
 unitMenu.addEventListener('change',()=>{
  const old=unit
  streak.reset()
  unit=Number(unitMenu.value)
  const {index,winner,stake,neighbors}=currentRound
  start({index,winner,stake:stake/old*unit,neighbors:neighbors.map(([n,cash])=>[n,cash/old*unit])})
 })
 document.getElementById('calls').addEventListener('exercise-open',()=>{
  start(generate())
  result.textContent='Touchez les stations gagnantes. Chaque touche ajoute un jeton.'
 })
 window.addEventListener('hashchange',()=>{
  if(location.hash!=='#annonces')clearTimeout(advanceTimer)
 })
})()
