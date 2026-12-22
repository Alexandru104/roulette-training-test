;(()=>{
 document.getElementById('callUnit').value='5'
 const icon=document.getElementById('callIcon')
 function badge(x,y,amount,color){
  return '<g transform="translate('+x+' '+y+')"><rect x="-44" y="-19" width="88" height="38" rx="19" fill="'+color+'" stroke="#fff8df" stroke-width="2"/>'+label(0,0,amount+' €',24,'#102226')+'</g>'
 }
 race(10,icon,null,point=>{
  const [x,y]=point(wheel.indexOf(23))
  return '<path d="M'+x+' -14 V'+(y-12)+'" stroke="#ff91ad" stroke-width="4"/>'+badge(x,-34,50,'#ff91ad')+'<g transform="translate(837 89)"><rect x="-40" y="-15" width="80" height="30" rx="15" fill="#ffda88" stroke="#fff8df" stroke-width="2"/>'+label(0,0,'60 €',22,'#102226')+'</g>'
 })
 for(const text of icon.querySelectorAll('text')){
  if(text.textContent===zone(11)){
   text.setAttribute('x',837)
   text.setAttribute('y',64)
   text.setAttribute('style','font-size:19px')
  }else if(text.textContent===zone(8))text.remove()
 }
})()
