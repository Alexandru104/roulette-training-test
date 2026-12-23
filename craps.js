// Tapis pédagogique français, barème de l'article 55-8. Les gains excluent la mise.
const crapsSchool=(()=>{
 const $=id=>document.getElementById(id)
 const root=$('diceSchool'),choices=$('crapsChoices'),games=$('gameChoices')
 const points=[4,5,6,8,9,10],hard=[4,6,8,10]
 const pick=list=>list[randomInt(0,list.length-1)]
 const euros=n=>n.toLocaleString('fr-FR')+' €'
 const pips=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
 function die(n,green=false){
  return `<span class="die ${green?'jade':''}" role="img" aria-label="Dé : ${n}">${pips[n].map(i=>'<i style="grid-area:'+(1+Math.floor(i/3))+'/'+(1+i%3)+'"></i>').join('')}</span>`
 }
 const dice=(a,b)=>'<div class="dicePair">'+die(a)+die(b,true)+'</div>'
 const modes={
  tapis:['Le tapis','Explorez les zones et leurs paiements.','guide'],
  point:['Le cabochon','Suivez le point au fil des lancers.','puck'],
  decision:['Le sort des mises','Payer, ramasser ou laisser en jeu ?','choice'],
  calcul:['Calcul des paiements','Calculez le gain hors mise.','pay'],
  table:['Lecture de table','Repérez les gagnants et calculez le total.','service']
 }
 const symbols={guide:'4  5  6  8',puck:'ON',choice:'WIN',pay:'7 : 6',service:'FIELD'}
 const caution='Ces exercices restent à valider. Vérifiez les règles et les paiements avec votre formateur.'
 function makeGames(){
 const wheelArt=rouletteIntro().split('<g id="introComet">')[0].replace('translate(85 122)','translate(0 0)')+'</g>'
 games.innerHTML=`<a href="#exercices"><div class="gameArt"><svg viewBox="-238 -207 476 445" aria-hidden="true">${wheelArt.replaceAll('id="intro','id="pick').replaceAll('#intro','#pick').replaceAll('rimGold','pickRim').replaceAll('rimShadow','pickShadow').replaceAll('id="glass','id="pickGlass').replaceAll('#glass','#pickGlass')}</svg></div><b>Roulette européenne</b><span>6 exercices <em>→</em></span></a>
 <a href="#craps"><div class="gameArt"><span class="cpBadge">En développement</span>${dice(5,3)}</div><b>Craps</b><small class="cpWarning">${caution}</small><span>Guide et 4 exercices <em>→</em></span></a>`
 }
 choices.innerHTML='<p class="cpWarning"><strong>En développement</strong> · '+caution+'</p>'+Object.entries(modes).map(([key,[name,desc,icon]],i)=>`<a href="#craps-${key}"><small>${i?'EXERCICE 0'+i:'DÉCOUVERTE'}</small><i class="art-${icon}">${symbols[icon]}</i><b>${name}</b><span>${desc}</span></a>`).join('')
 const families=['Chances simples','Place bets','Chances multiples','Chances associées']
 const rules={}
 function bet(id,name,group,ratio,description,zone=id){
  rules[id]={id,name,group,ratio,description,zone}
 }
 const even=[1,1]
 const win='7 ou 11 gagne, 2, 3 ou 12 perd. Sinon, le total devient le point. Il faut le refaire avant le 7.'
 const dont='2 ou 3 gagne, 7 ou 11 perd, 12 fait coup nul. Une fois le point établi, le 7 doit sortir avant ce point.'
 bet('win','Win · Pass Line',0,even,'Au premier jet, '+win)
 bet('dont','Don’t Win · Don’t Pass',0,even,'Au premier jet, '+dont)
 bet('come','Come',0,even,'Après le premier jet, cette mise suit son propre point. '+win)
 bet('dc','Don’t Come',0,even,'Après le premier jet, cette mise suit son propre point. '+dont)
 bet('field','Field',0,even,'Un seul jet. 3, 4, 9, 10 et 11 paient à égalité. 2 et 12 paient double. Les autres totaux perdent.')
 for(const n of [6,8])bet('big'+n,'Big '+n,0,even,'Le '+n+' doit sortir avant le 7. À distinguer du Place '+n+', payé 7 pour 6.')
 for(const [id,name,side] of [['under','Under 7','inférieur'],['over','Over 7','supérieur']])bet(id,name,0,even,'Le prochain total doit être strictement '+side+' à 7. Le 7 perd.')
 for(const n of points){
  const k=Math.min(n,14-n)-4
  bet('place'+n,'Place '+n+' · Right',1,[[9,5],[7,5],[7,6]][k],'Sur la ligne du '+n+'. Le '+n+' gagne, le 7 perd. La mise reste en jeu sur tout autre total.')
  bet('wrong'+n,'Wrong '+n,1,[[5,11],[5,8],[4,5]][k],'Dans la case arrière avec la contremarque Wrong Bet. Le 7 gagne, le '+n+' perd. Sinon, la mise reste en jeu.','place'+n)
  for(const id of ['win','dont','come','dc']){
   const against=id==='dont'||id==='dc'
   const odds=[[2,1],[3,2],[6,5]][k]
   bet(id+'Odds'+n,rules[id].name.split(' ·')[0]+' · Odds '+n,3,against?odds.reverse():odds,'Mise associée au point '+n+'. '+(against?'Le 7 gagne, le point perd.':'Le point gagne, le 7 perd.')+' Tout autre total est non décisif.',id==='come'||id==='dc'?'place'+n:id)
  }
 }
 for(const n of hard)bet('hard'+n,'Hard '+n,2,[n===4||n===10?7:9,1],'Seul le double '+n/2+' + '+n/2+' gagne. Le 7 ou le '+n+' sans double perd. Sinon, la mise reste en jeu.')
 for(const [id,name,targets,multiple] of [
  ['seven','Any Seven',[7],4],['eleven','Onze',[11],15],['any','Any Craps',[2,3,12],7],
  ['two','Craps 2',[2],30],['three','Craps 3',[3],15],['twelve','Craps 12',[12],30],['horn','Horn',[2,3,11,12],4]
 ]){
  bet(id,name,2,[multiple,1],'Un seul jet. Totaux gagnants : '+targets.join(', ')+'. Tout autre total perd.'+(id==='horn'?' Paiement forfaitaire français.':''))
  rules[id].targets=targets
 }
 const list=Object.values(rules)
 const names={pay:'Payer',lose:'Ramasser',wait:'Laisser en jeu',push:'Coup nul',move:'Déplacer la mise',set:'Établir le point'}
 const value=(r,sum)=>r.id==='field'&&[2,12].includes(sum)?[2,1]:r.ratio
 const ratio=r=>r.id==='field'?'1:1 · 2:1 sur 2 et 12':r.ratio.join(':')
 function decide(r,a,b,point=0){
  const sum=a+b,id=r.id
  if(r.targets)return r.targets.includes(sum)?'pay':'lose'
  if(id==='field')return [2,3,4,9,10,11,12].includes(sum)?'pay':'lose'
  if(id==='under'||id==='over')return (id==='under'?sum<7:sum>7)?'pay':'lose'
  if(['win','come','dont','dc'].includes(id)&&!point){
   if(points.includes(sum))return id==='win'||id==='dont'?'set':'move'
   if(id==='dont'||id==='dc')return sum===12?'push':sum<=3?'pay':'lose'
   return sum===7||sum===11?'pay':'lose'
  }
  const n=Number(id.match(/\d+$/)?.[0]||point)
  if(id.startsWith('hard'))return sum===n&&a===b?'pay':sum===7||sum===n?'lose':'wait'
  const against=/^(wrong|dont|dc)/.test(id)
  return sum===n?(against?'lose':'pay'):sum===7?(against?'pay':'lose'):'wait'
 }
 const rolls=Array.from({length:36},(_,i)=>[1+Math.floor(i/6),i%6+1])
 let mode='',level=0,phase=0,round,correct=0,attempted=0,streak=0
 let chosenRule='win',lastId=''
 const levels=['Novice','Intermédiaire','Avancé']
 function route(hash){
  if(!games.childElementCount)makeGames()
  mode=hash.startsWith('#craps-')?hash.slice(7):''
  if(!Object.hasOwn(modes,mode))mode=''
  const roulette=hash==='#exercices'||hash==='#defi',craps=hash==='#craps'
  games.hidden=roulette||craps
  choices.hidden=!craps
  document.querySelector('#home .catalog').hidden=!roulette
  $('gameHeading').querySelector('a').hidden=!games.hidden
  $('gameHeading').querySelector('h1').textContent=roulette?'Roulette européenne':craps?'Craps':'Entraînement croupier'
  root.hidden=!mode
  if(mode)open()
  else root.replaceChildren()
  return !!mode
 }
 function open(){
  phase=correct=attempted=streak=0
  lastId=''
  const guide=mode==='tapis',graded=['decision','calcul','table'].includes(mode)
  root.innerHTML=`<header><a href="#craps">← Craps</a><h2>${modes[mode][0]}</h2>${graded?'<select id="cpLevel" aria-label="Niveau">'+levels.map((n,i)=>'<option value="'+i+'" '+(level===i?'selected':'')+'>'+n+'</option>').join('')+'</select>':''}</header>
  ${guide?'':'<div class="cpStats"><span id="cpScore"></span><span id="cpRun"></span><button id="cpSkip">Passer →</button></div>'}
  <div class="cpBody"><div id="cpScene"></div><div id="cpControls"></div></div>`
  if(graded)$('cpLevel').onchange=e=>{level=+e.target.value;open()}
  if(guide)explore()
  else{
   $('cpSkip').onclick=()=>{if(!round.done)streak=0;if(mode==='point')phase=round.after;next()}
   next()
  }
 }
 function table(active=''){
  const zone=(id,text)=>`<button data-zone="${id}" class="${id===active?'focusBet':''}">${text}</button>`
  return `<div class="cpFelt">
   <div class="cpNumbers">${points.map(n=>zone('place'+n,n)).join('')}</div>
   <div class="cpMid"><div>
   ${zone('dc','DON’T COME · BAR 12')}${zone('come','COME')}${zone('field','<b>FIELD</b>② 3 4 9 10 11 ⑫')}
   <div class="cpSide">${zone('big6','BIG 6')}${zone('big8','BIG 8')}${zone('under','&lt; 7')}${zone('over','&gt; 7')}</div>
   </div><div class="cpCenter">
   ${zone('seven','ANY SEVEN')}${hard.map(n=>zone('hard'+n,'HARD '+n)).join('')}
   ${['two','three','eleven','twelve'].map((id,i)=>zone(id,[2,3,11,12][i])).join('')}
   ${zone('horn','HORN')}${zone('any','ANY CRAPS')}</div></div>
   ${zone('dont','DON’T WIN · BAR 12')}${zone('win','WIN · PASS LINE')}
  </div>`
 }
 function explore(){
  const r=rules[chosenRule]
  $('cpScene').innerHTML=table(r.zone)+'<p class="cpNote">Demi-table simplifiée · Touchez une zone pour découvrir le pari.</p>'
  $('cpControls').innerHTML=`<label class="cpLabel" for="cpRule">Répertoire des paris</label>
   <select id="cpRule">${families.map((f,k)=>'<optgroup label="'+f+'">'+list.filter(x=>x.group===k).map(x=>'<option value="'+x.id+'" '+(x===r?'selected':'')+'>'+x.name+'</option>').join('')+'</optgroup>').join('')}</select>
   <div class="cpInfo"><small>${families[r.group]}</small><h3>${r.name}</h3><b>${ratio(r)}</b><p>${r.description}</p>
   <div>Exemple · ${euros(r.ratio[1]*5)} misés → ${euros(r.ratio[0]*5)} de gain${r.id==='field'?' sur un 9':''}.</div></div>
   <a class="cpGo" href="#craps-point">Travailler le point →</a>`
  $('cpRule').onchange=e=>{chosenRule=e.target.value;explore()}
  $('cpScene').querySelectorAll('button').forEach(button=>button.onclick=()=>{
   chosenRule=button.dataset.zone
   explore()
   if(innerWidth<740)$('cpControls').scrollIntoView({block:'nearest'})
  })
 }
 function pool(){
  return list.filter(r=>level===2||r.group<=level+1&&!r.id.startsWith('wrong'))
 }
 function stake(r,sum){
  const [p,d]=value(r,sum),units=pick([[5,10,20],[3,5,8,12,15,20],[7,11,15,19,25,30,45]][level])
  return {r,amount:d*units,gain:p*units,math:r.name+' · '+euros(d*units)+' × '+p+'/'+d+' = '+euros(p*units)}
 }
 function generate(){
  let [a,b]=pick(rolls),target,detail='',prompt='',content='',after=phase,items=[]
  if(mode==='point'){
   const n=a+b
   after=phase?(n===7||n===phase?0:phase):points.includes(n)?n:0
   target=String(after)
   content=phase?'Point avant le jet · '+phase:'Premier jet · OFF'
   prompt='Où placer le cabochon ?'
   detail=phase?(after?'Le '+n+' ne change pas le point.':n===7?'Sept sortant. Fin de la série.':'Point réalisé. Nouveau premier jet.'):(after?'Le '+n+' devient le point.':'Aucun point établi. Nouveau premier jet.')
  }else if(mode==='table'){
   const point=pick(points)
   const all=pool().filter(r=>r.group!==3&&!['come','dc'].includes(r.id))
   const pays=r=>decide(r,a,b,point)==='pay'
   const used=new Set()
   function add(filter){
    const r=pick(all.filter(x=>!used.has(x.zone)&&filter(x)))
    used.add(r.zone)
    items.push(stake(r,a+b))
   }
   add(pays)
   add(r=>!pays(r))
   while(items.length<3+level)add(()=>true)
   for(let i=items.length-1;i>0;i--){
    const j=randomInt(0,i)
    ;[items[i],items[j]]=[items[j],items[i]]
   }
   items.forEach(item=>item.wins=pays(item.r))
   const winners=items.filter(x=>x.wins)
   target=String(winners.reduce((s,x)=>s+x.gain,0))
   content='Point · '+point+' · Mises actives'
   prompt='Sélectionnez toutes les mises gagnantes.'
   detail=winners.map(x=>x.math).join('<br>')+'<br>Total hors mises · '+euros(+target)
  }else{
   const r=pick(pool().filter(x=>x.id!==lastId))
   lastId=r.id
   const line=['win','dont','come','dc'].includes(r.id)
   const point=line?pick([0,pick(points)]):0
   const outcome=([x,y])=>decide(r,x,y,point)
   const action=mode==='calcul'?'pay':pick([...new Set(rolls.map(outcome))])
   ;[a,b]=pick(rolls.filter(pair=>outcome(pair)===action))
   content=r.name+(line?(point?' · Point de la mise : '+point:['come','dc'].includes(r.id)?' · Nouvelle mise':' · Premier jet'):'')
   if(mode==='decision'){
    target=action
    prompt='Quelle décision prendre ?'
    detail=names[action]+(action==='move'?' sur le '+(a+b):action==='set'?' à '+(a+b):'')+'. '+r.description
   }else{
    const item=stake(r,a+b)
    content+=' <strong>'+euros(item.amount)+'</strong>'
    target=String(item.gain)
    prompt=r.group===3?'Gain de la mise associée seule, hors mise ?':'Quel gain payer, hors mise ?'
    detail=item.math
   }
  }
  return {a,b,target,detail,prompt,content,after,items,input:'',selected:new Set(),clean:true,done:false}
 }
 function stats(){
  $('cpScore').textContent='Réussite · '+correct+' / '+attempted
  $('cpRun').textContent='Série · '+streak
 }
 function next(){
  round=generate()
  window.scrollTo(0,0)
  stats()
  $('cpSkip').textContent='Passer →'
  const {a,b,content,prompt,items}=round
  $('cpScene').innerHTML='<div class="cpThrow"><h3>'+content+'</h3>'+dice(a,b)+'<div>'+a+' + '+b+' = <b>'+(a+b)+'</b></div></div>'+
   items.map(({r,amount},i)=>'<button class="cpStake" aria-pressed="false" data-item="'+i+'"><i></i>'+r.name+'<strong>'+euros(amount)+'</strong></button>').join('')
  if(mode==='point')puck(phase)
  $('cpScene').querySelectorAll('button').forEach(el=>el.onclick=()=>{
   if(round.done||round.counting)return
   const i=+el.dataset.item,s=round.selected
   if(s.has(i))s.delete(i)
   else s.add(i)
   el.setAttribute('aria-pressed',String(s.has(i)))
  })
  $('cpControls').innerHTML='<h3 id="cpQuestion">'+prompt+'</h3><div id="cpInput"></div><div class="cpBottom"><button id="cpHint" aria-label="Voir la solution">?</button><div role="status" id="cpResult"></div></div>'
  $('cpHint').onclick=()=>finish(true)
  if(mode==='calcul')keypad()
  else if(mode==='table'){
   $('cpInput').innerHTML='<button class="cpGold">Valider la sélection</button>'
   $('cpInput').firstChild.onclick=()=>{
    if(round.done)return
    if(items.some((item,i)=>item.wins!==round.selected.has(i)))return miss()
    round.counting=true
    $('cpQuestion').textContent='Total à payer aux gagnants, hors mises ?'
    feedback('Sélection correcte.','good')
    keypad()
    if(innerWidth<=740)$('cpControls').scrollIntoView({block:'nearest'})
   }
  }else{
   const options=mode==='point'?['0',...points.map(String)]:Object.keys(names)
   $('cpInput').innerHTML='<div class="cpActions">'+options.map(key=>'<button data-answer="'+key+'">'+(names[key]||(key==='0'?'OFF':key))+'</button>').join('')+'</div>'
   $('cpInput').querySelectorAll('button').forEach(el=>el.onclick=()=>check(el.dataset.answer))
  }
 }
 function puck(n){
  $('cpPuck')?.remove()
  $('cpScene').insertAdjacentHTML('beforeend','<div id="cpPuck">'+[0,...points].map(x=>'<span>'+(x===n?'<i>'+(x?'ON':'OFF')+'</i>':'')+(x||'')+'</span>').join('')+'</div>')
 }
 function keypad(){
  $('cpInput').innerHTML='<output id="cpValue">— €</output><div class="cpKeys">'+[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>'<button>'+k+'</button>').join('')+'</div>'
  $('cpInput').querySelectorAll('button').forEach(el=>el.onclick=()=>type(el.textContent))
 }
 function type(k){
  if(round.done)return
  if(k==='OK'){if(round.input)check(round.input);return}
  if(k==='⌫')round.input=round.input.slice(0,-1)
  else if(round.input.length<6)round.input=(round.input+k).replace(/^0+(?=\d)/,'')
  $('cpValue').textContent=(round.input||'—')+' €'
 }
 document.addEventListener('keydown',e=>{
  if(!mode||!$('cpValue')||e.target.tagName==='SELECT'||e.ctrlKey||e.altKey||e.metaKey)return
  if(/^(\d|Backspace|Enter)$/.test(e.key)){
   if(e.key==='Enter'&&e.target.matches('button:focus-visible,a'))return
   e.preventDefault()
   type(e.key==='Enter'?'OK':e.key==='Backspace'?'⌫':e.key)
  }
 })
 function feedback(msg,style){
  $('cpResult').className=style
  $('cpResult').innerHTML=msg
 }
 function blemish(){
  if(round.clean)attempted++
  round.clean=false
  streak=0
  stats()
 }
 function miss(){
  blemish()
  answerFeedback(false)
  round.input=''
  if($('cpValue'))$('cpValue').textContent='— €'
  feedback('À revoir · Essayez encore.','bad')
 }
 function check(answer){
  if(round.done)return
  if(answer!==round.target)return miss()
  finish(false)
 }
 function finish(help){
  if(round.done)return
  round.done=true
  if(mode==="point")puck(round.after)
  if(help)blemish()
  else{
   if(round.clean){attempted++;correct++;streak++}
   stats()
   answerFeedback(true,streak>0&&streak%10===0)
  }
  root.querySelectorAll('#cpInput button,#cpHint,.cpStake').forEach(el=>el.disabled=true)
  root.querySelectorAll('.cpStake').forEach((el,i)=>el.setAttribute('aria-pressed',String(round.items[i].wins)))
  root.querySelectorAll('[data-answer]').forEach(el=>el.classList.toggle('cpGold',el.dataset.answer===round.target))
  if($('cpValue'))$('cpValue').textContent=euros(+round.target)
  feedback((help?'Solution · ':'Correct · ')+round.detail,help?'solution':'good')
  $('cpSkip').textContent='Suivant →'
  $('cpInput').insertAdjacentHTML('afterend','<button class="cpGold" id="cpNext">Suivant →</button>')
  if(innerWidth<=740)$('cpResult').scrollIntoView({block:'nearest'})
  $('cpNext').onclick=()=>$('cpSkip').click()
 }
 return {route,title:()=>modes[mode][0]}
})()
