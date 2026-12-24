// Sons et mouvements de la table. Tout est synthétisé : aucun fichier audio,
// donc rien à télécharger et tout fonctionne hors ligne.
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)')

const tableSound=(()=>{
 let ctx,out,room,grain,touched=false,enabled=true
 try{enabled=localStorage.getItem('rouletteSound')!=='off'}catch{}
 // Les navigateurs refusent le son avant le premier geste.
 for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>{touched=true},{capture:true,once:true})
 function open(){
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  const limit=ctx.createDynamicsCompressor()
  limit.threshold.value=-14
  limit.ratio.value=6
  out=ctx.createGain()
  out.gain.value=.8
  out.connect(limit).connect(ctx.destination)
  grain=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=grain.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  // Une petite salle feutrée : bruit qui s'éteint en une demi-seconde.
  const echo=ctx.createBuffer(2,ctx.sampleRate*.6,ctx.sampleRate)
  for(const side of [0,1]){
   const wave=echo.getChannelData(side)
   for(let i=0;i<wave.length;i++)wave[i]=(Math.random()*2-1)*(1-i/wave.length)**4
  }
  const hall=ctx.createConvolver()
  hall.buffer=echo
  room=ctx.createGain()
  room.gain.value=.2
  room.connect(hall).connect(out)
 }
 function play(score){
  if(!enabled||!touched)return
  try{
   if(!ctx)open()
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   score(ctx.currentTime+.01)
  }catch{}
 }
 function envelope(at,peak,attack,decay,wet=true){
  const gain=ctx.createGain()
  // Muet avant l'attaque, sinon le premier échantillon claque.
  gain.gain.value=0
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(peak,at+attack)
  gain.gain.exponentialRampToValueAtTime(.0001,at+attack+decay)
  gain.connect(out)
  if(wet)gain.connect(room)
  return gain
 }
 function tone(hz,at,peak,decay,{type='sine',attack=.004,wet=true,to=hz}={}){
  const osc=ctx.createOscillator()
  osc.type=type
  osc.frequency.setValueAtTime(hz,at)
  if(to!==hz)osc.frequency.exponentialRampToValueAtTime(to,at+decay)
  osc.connect(envelope(at,peak,attack,decay,wet))
  osc.start(at)
  osc.stop(at+attack+decay+.02)
 }
 function hiss(at,hz,q,peak,decay){
  const source=ctx.createBufferSource(),band=ctx.createBiquadFilter()
  source.buffer=grain
  band.type='bandpass'
  band.frequency.value=hz
  band.Q.value=q
  source.connect(band).connect(envelope(at,peak,.001,decay))
  source.start(at,Math.random()*.8)
  source.stop(at+decay+.03)
 }
 // Un jeton posé sur le feutre : un petit bruit mat, sans aigus.
 function clack(at,force=1){
  const pitch=.94+Math.random()*.12
  tone(1050*pitch,at,.045*force,.035,{attack:.002,wet:false})
  tone(1900*pitch,at,.016*force,.022,{attack:.002,wet:false})
  hiss(at,1900*pitch,.7,.06*force,.016)
 }
 function bell(hz,at,peak,decay){
  tone(hz,at,peak,decay)
  tone(hz*2.005,at,peak*.32,decay*.6)
  tone(hz*3.01,at,peak*.1,decay*.3)
 }
 const scale=[0,2,4,7,9,12,14]
 return {
  get enabled(){return enabled},
  toggle(){
   enabled=!enabled
   try{localStorage.setItem('rouletteSound',enabled?'on':'off')}catch{}
   if(enabled)play(now=>{clack(now);clack(now+.07,.7)})
   return enabled
  },
  // Trois touches discrètes au plus, quel que soit le nombre de piles.
  chips(delays){play(now=>{
   const last=delays.length-1
   for(const i of new Set([0,Math.round(last/2),last]))clack(now+delays[i]/1000,.4)
  })},
  chip(){play(now=>clack(now))},
  lift(){play(now=>{clack(now,.4);tone(520,now,.03,.06,{to:340})})},
  tap(){play(now=>tone(880,now,.022,.03,{attack:.001,wet:false}))},
  tick(){play(now=>{tone(1250,now,.06,.05,{attack:.001});tone(620,now,.05,.06,{attack:.001})})},
  // La bille roule sur le bois, frôle les séparateurs, puis tombe dans la case.
  // Tout se joue entre 1,5 et 4 kHz, là où un haut-parleur de téléphone porte.
  ball(ms){
   play(now=>{
    const length=ms/1000,source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain()
    gain.gain.value=0
    source.buffer=grain
    source.loop=true
    band.type='bandpass'
    band.Q.value=1.1
    band.frequency.setValueAtTime(3200,now)
    band.frequency.exponentialRampToValueAtTime(1500,now+length)
    gain.gain.setValueAtTime(0,now)
    gain.gain.linearRampToValueAtTime(.12,now+.07)
    gain.gain.linearRampToValueAtTime(.05,now+length*.7)
    gain.gain.linearRampToValueAtTime(0,now+length*.92)
    source.connect(band).connect(gain).connect(out)
    source.start(now)
    source.stop(now+length)
    // Même ralentissement que la bille à l'écran : les tics s'espacent.
    for(let left=36;left>0;left-=3)hiss(now+length*(1-(left/41)**(1/2.6)),2900,2.2,.13,.018)
    for(const [part,force] of [[.8,1],[.9,.75],[.97,.55]]){
     tone(2350,now+length*part,.075*force,.06,{attack:.001})
     hiss(now+length*part,3300,1.4,.16*force,.025)
    }
   })
  },
  correct(step=0){
   play(now=>{
    const lift=2**(scale[Math.min(step,scale.length-1)]/12)
    bell(587.33*lift,now,.07,.3)
    bell(880*lift,now+.075,.08,.5)
   })
  },
  wrong(){
   play(now=>{
    tone(196,now,.15,.2,{type:'triangle',attack:.008,to:174})
    tone(147,now+.1,.16,.3,{type:'triangle',attack:.008,to:128})
   })
  },
  milestone(){
   play(now=>{
    ;[523.25,659.25,783.99,1046.5,1318.5].forEach((hz,i)=>bell(hz,now+i*.085,.075,.75))
    for(let i=0;i<9;i++)clack(now+.42+i*.05+Math.random()*.015,.5-i*.035)
   })
  },
  // Au chargement, le navigateur peut refuser le son tant que la page n'a pas été touchée.
  async allowed(){
   try{
    if(!ctx)open()
    if(ctx.state!=='running')await Promise.race([ctx.resume(),new Promise(done=>setTimeout(done,250))])
    if(ctx.state==='running')touched=true
    return ctx.state==='running'
   }catch{return false}
  },
  // L'étoile du monogramme : un souffle monte, puis des gouttes de verre s'égrènent.
  sparkle(delay){
   play(now=>{
    const star=now+delay,lead=Math.min(.4,delay),source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain()
    gain.gain.value=0
    source.buffer=grain
    source.loop=true
    band.type='bandpass'
    band.Q.value=2.5
    band.frequency.setValueAtTime(1800,star-lead)
    band.frequency.exponentialRampToValueAtTime(7000,star)
    gain.gain.setValueAtTime(0,star-lead)
    gain.gain.linearRampToValueAtTime(.03,star)
    gain.gain.exponentialRampToValueAtTime(.0001,star+.25)
    source.connect(band).connect(gain)
    gain.connect(out)
    gain.connect(room)
    source.start(star-lead)
    source.stop(star+.3)
    ;[1318.5,1975.5,2637,3322.4,3951].forEach((hz,i)=>bell(hz,star+i*.065,.05-i*.006,.9-i*.08))
    bell(2637,star+.52,.018,1)
   })
  },
  finish(){
   play(now=>{
    bell(392,now,.09,.7);bell(523.25,now+.16,.09,.9)
   })
  }
 }
})()

// Les jetons d'une manche tombent l'un après l'autre, en moins d'une demi-seconde.
function dealChips(svg){
 const piles=[...svg.querySelectorAll('.pile')]
 clearTimeout(svg.dealTimer)
 svg.classList.remove('dealing')
 if(!piles.length||!svg.clientWidth)return
 const gap=Math.min(60,360/piles.length)
 tableSound.chips(piles.map((_,i)=>i*gap+130))
 if(calmMotion.matches)return
 piles.forEach((pile,i)=>pile.style.setProperty('--wait',Math.round(i*gap)+'ms'))
 svg.classList.add('dealing')
 svg.dealTimer=setTimeout(()=>{
  svg.classList.remove('dealing')
  for(const pile of piles)pile.removeAttribute('style')
 },gap*piles.length+420)
}
function dropPile(pile){
 tableSound.chip()
 pile?.classList.add('dropped')
}

// La bille reste au bord intérieur de la case, sans cacher le numéro.
const restingBall=37
function ballMarkup([x,y]){
 return '<g class="raceBall" transform="translate('+x+' '+y+')"><circle r="6.4" cy="1.5" fill="#0009"/><circle r="5.4" fill="#fffdf3" stroke="#b9a67c" stroke-width=".8"/><circle r="1.7" cx="-1.6" cy="1.6" fill="#fff"/></g>'
}
function rollBall(svg,number){
 const ball=svg.querySelector('.raceBall'),point=svg.trackPoint
 if(!ball||!point||!svg.clientWidth||calmMotion.matches)return
 const goal=wheel.indexOf(number),laps=41,length=1050
 const tail=Array.from({length:7},(_,i)=>{
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
  dot.setAttribute('r',String(4.6-i*.5))
  dot.setAttribute('fill','#ffe9b8')
  ball.before(dot)
  return dot
 })
 const start=performance.now()
 const place=ms=>{
  const t=Math.max(0,Math.min(1,ms/length))
  const drop=Math.max(0,(t-.7)/.3)
  const bounce=Math.abs(Math.cos(drop*Math.PI*2.5))*(1-drop)
  return point(goal+laps*(1-t)**2.6,drop?restingBall+(66-restingBall)*bounce:66)
 }
 tableSound.ball(length)
 function frame(now){
  if(!ball.isConnected)return
  const ms=now-start
  ball.setAttribute('transform','translate('+place(ms).join(' ')+')')
  tail.forEach((dot,i)=>{
   const [x,y]=place(ms-(i+1)*13)
   dot.setAttribute('cx',x)
   dot.setAttribute('cy',y)
   dot.setAttribute('opacity',String(Math.max(0,1-ms/length)*(.6-i*.075)))
  })
  if(ms<length)requestAnimationFrame(frame)
  else for(const dot of tail)dot.remove()
 }
 frame(start)
}

function nudge(item,kind){
 if(!item?.animate||calmMotion.matches)return
 if(kind==='shake')item.animate([0,-6,5,-4,2,0].map(x=>({transform:'translateX('+x+'px)'})),{duration:300,easing:'ease-out'})
 else item.animate([{transform:'scale(1)'},{transform:'scale(1.045)',offset:.35},{transform:'scale(1)'}],{duration:320,easing:'ease-out'})
}
// Une pluie de jetons autour de la médaille des dix manches.
function chipBurst(anchor){
 if(!anchor.animate||calmMotion.matches)return
 const inks=['#ff91ad','#ffda72','#65bbff','#35d589','#fff6dd']
 for(let i=0;i<18;i++){
  const token=document.createElement('i')
  token.className='burstChip'
  token.style.background=inks[i%inks.length]
  anchor.append(token)
  const angle=Math.PI*(1.05+.9*i/17),reach=90+Math.random()*130
  const x=Math.cos(angle)*reach,y=Math.sin(angle)*reach*.75,turn=(Math.random()-.5)*720
  token.animate([
   {transform:'translate(0,0) scale(.4)',opacity:1},
   {transform:`translate(${x*.75}px,${y}px) rotate(${turn*.6}deg)`,opacity:1,offset:.45,easing:'ease-in'},
   {transform:`translate(${x*1.1}px,${150+Math.random()*60}px) rotate(${turn}deg)`,opacity:0}
  ],{duration:1150+Math.random()*450,easing:'cubic-bezier(.15,.7,.4,1)'}).onfinish=()=>token.remove()
 }
}
