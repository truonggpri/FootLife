// V0.21.5 • Điều kiện thi đấu được chốt lúc bóng lăn, không dùng RNG của trận.
const stadium215=(()=>{
 const sites=['Sân khách','Sân trung lập','Sân nhà']
 const skies=['Nắng','Nhiều mây','Mưa','Tuyết']
 const icons=['☀','☁','☂','❄']
 function forecast(day,site,country,host){
  const month=new Date(Date.UTC(2027,6,11+day)).getUTCMonth()
  let key=day*7919+country*401
  for(const c of host)key=Math.imul(31,key)+c.codePointAt(0)
  const rand=seeded(key),summer=-Math.cos(month*Math.PI/6)
  const [mean,range,wet]=[
   [19,7,.23],[13,9,.34],[20,10,.14],[18,11,.22],[11,12,.26],
   [15,10,.23],[19,8,.16],[13,9,.32],[30,11,.04],[28,4,month>=4&&month<=9 ? .44 : .16]
  ][country]??[19,7,.23]
  const temp=Math.round(mean+range*summer+rand()*10-5)
  const sky=rand()<wet?(temp<=2?3:2):rand()<.4?1:0
  return {site,sky,temp}
 }
 function upcoming(){
  const site=sites.indexOf(venue(round()))-1
  const cup=nextCup()
  const country=site===0?0:site<0&&cup?cupCountry(cupOther(cup.m)):pro()||9
  return forecast(matchDay(),site,country,site===0?'':site===1?homeClub():nextRival())
 }
 function valid(p){
  return p&&[-1,0,1].includes(p.site)&&[0,1,2,3].includes(p.sky)&&Number.isInteger(p.temp)&&p.temp>=-10&&p.temp<=50
 }
 function summary(p){
  if(!p)return ''
  const {site,sky,temp}=p
  return `<div class="conditions215" data-site="${site}" data-sky="${sky}"><b>${sites[site+1]}</b><span>${icons[sky]} ${skies[sky]} · ${temp}°C</span></div>`
 }
 // Khán đài giữ nguyên màu bảng tỷ số khi camera xoay.
 function stands(p){
  if(!p)return ''
  const seats=seeded(215)
  const blocks=Array.from({length:10},(_,i)=>{
   const team=i<5+p.site*3?0:1
   const flag=i%3===1||i===9
   return `<g class="fans215 side215-${team}" transform="translate(${i*72} 0)">
    <path d="M1 48V16H68V48Z" fill="currentColor" opacity=".35"/>
    <g class="wave215">
     ${Array.from({length:3},(_,j)=>`<use href="#row215" x="${j%2?5:1}" y="${15+j*11+Math.floor(seats()*3)}"/>`).join('')}
     ${flag?'<path d="M24 36L20 4" stroke="#dce6ff" stroke-width="2"/><path d="M20 4Q30 -1 40 4T62 4L64 20Q53 25 42 20T22 20Z" fill="currentColor" stroke="#151e37"/><path d="M21 10Q32 5 41 10T63 10" stroke="white" stroke-width="4" fill="none"/>':''}
    </g>
    <rect x="2" y="48" width="66" height="5" rx="2" fill="currentColor"/>
   </g>`
  }).join('')
  return summary(p)+`<svg class="stands215" viewBox="0 0 720 56" aria-hidden="true">
   <defs><g id="row215">
    ${Array.from({length:7},(_,i)=>`<g transform="translate(${5+i*9} 0)"><path d="M-4 9V6Q0 1 4 6V9Z" fill="${i%3?'currentColor':'#f1f5ff'}"/><circle r="3.2" cy="2" fill="${['#dba27d','#905d4c','#f8cb9e'][i%3]}"/><path d="M-4 1Q0 -6 4 1Z" fill="#19233c"/></g>`).join('')}
   </g></defs>
   <rect width="720" height="56" fill="#101930"/>
   <path d="M0 24H720M0 35H720M0 46H720" stroke="#4c5470" stroke-width="3"/>
   ${blocks}
  </svg>`
 }
 // Lớp mưa và tuyết ở tọa độ màn hình, không xoay theo cầu môn.
 function attach(svg,p){
  const air=svg.querySelector('.air215')
  if(!air)return ()=>{}
  air.replaceChildren()
  const tint=svg.querySelector('.tint215')
  if(!p){
   tint.setAttribute('opacity',0)
   return ()=>{}
  }
  const rand=seeded(215+p.sky)
  const snow=p.sky===3,wet=p.sky>=2
  const colors=['#ffe391','#62759c','#104867','#dbf0ff']
  tint.setAttribute('fill',colors[p.sky])
  tint.setAttribute('opacity',[.08,.19,.26,.33][p.sky])
  if(wet){
   const particles=Array.from({length:snow?24:18},()=>{
    const x=Math.floor(rand()*180),y=Math.floor(rand()*152)
    return snow?`M${x} ${y}h.2`:`M${x} ${y}l-5 13`
   }).join('')
   air.innerHTML=`<defs><pattern id="fall215" width="180" height="152" patternUnits="userSpaceOnUse"><path d="${particles}" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="${snow?4:1.7}"/></pattern></defs><rect x="-180" y="-304" width="1260" height="912" opacity="${snow ? .72 : .44}" fill="url(#fall215)"/>`
  }
  const fans=svg.previousElementSibling?.querySelectorAll('.wave215')??[]
  return (view,time,side,cheer,reduced)=>{
   const t=reduced?0:time
   if(wet){
    const x=snow?12*Math.sin(t*2*Math.PI):-180*t,y=t*(snow?152:304)
    air.setAttribute('transform',`translate(${view[0]} ${view[1]}) scale(${view[2]/720}) translate(${x} ${y})`)
   }
   fans.forEach((row,i)=>{
    const excited=cheer&&row.parentNode.classList.contains('side215-'+side)
    const rise=reduced?0:(excited?8:2)*(1+Math.sin(t*Math.PI*(excited?8:2)+i*1.6))/2
    row.setAttribute('transform','translate(0 '+(-rise).toFixed(1)+')')
   })
  }
 }
 return {forecast,upcoming,valid,summary,stands,attach}
})()
