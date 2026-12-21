let pendingFile
function exportCareer(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({game:'Football Life',version:210,data:g})],{type:'application/json'}))
 a.href=url;a.download='Football-Life-'+(active+1)+'-day-'+g.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
async function importCareer(f){
 if(!f)return
 try{
 if(f.size>2000000)throw Error()
 let raw=JSON.parse(await f.text(),(k,v)=>{
 if(['__proto__','constructor','prototype'].includes(k)||typeof v==='number'&&!Number.isFinite(v))throw Error()
 if(typeof v==='string'&&!['text','name','author','headline','body','quote','msg'].includes(k))return v.replaceAll('<','‹').replaceAll('>','›')
 return v})
 let p=raw.data
 if(raw.game!=='Football Life'||![5,6,7,71,72,73,74,75,76,77,78,79,80,81,82,83,84,90,91,92,100,101,102,110,111,112,113,130,131,132,133,141,150,151,152,160,162,170,171,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,200,201,202,203,204,205,206,207,208,209,210].includes(raw.version)||!p||typeof p.name!=='string'||!cities.includes(p.city)||!positions[p.pos]||!Number.isInteger(p.pos)||!/^\d{1,2}$/.test(p.no)||!Number.isInteger(p.day)||p.day<1||p.day>30000||!Number.isInteger(p.age)||!Array.isArray(p.log)||!Array.isArray(p.attr)||p.attr.length!==6||!p.attr.every(a=>a.length===7&&a.every(Number.isFinite))||!p.life||!p.media||!Array.isArray(p.media.feed)||!Array.isArray(p.media.news)||!Number.isFinite(p.wallet)||!Array.isArray(p.life.assets)||!Number.isInteger(p.life.month)||Math.abs(p.life.month-monthNo(p.day))>1)throw Error()
 if(!Number.isInteger(p.h)||p.h<0||p.h>23||!Number.isInteger(p.agent)||!agents[p.agent]||!Number.isInteger(p.color)||!colors[p.color]||!Number.isFinite(p.cash)||![p.e,p.m,p.c,p.life.saving,p.life.debt,p.life.earned,p.life.spent,p.life.tax].every(Number.isFinite))throw Error()
 if(![p.life.ledger,p.life.reports,p.life.wear,p.life.prices,p.life.stocks,p.life.real,p.life.used,p.pay,p.media.answers,p.media.questions,p.done,p.skills].every(Array.isArray))throw Error()
 if(p.media.feed.some(v=>!/^#[a-fA-F0-9]{6}$/.test(v.colour)||!Array.isArray(v.comments)))throw Error()
 if(p.league?.country&&(!p.deal||!compIds.includes(p.league.country)))throw Error()
 if(p.league&&(!Array.isArray(p.league.rounds)||!Number.isInteger(p.league.team)||!(teams[p.league.country]||homeData[0])[p.league.team]))throw Error()
 for(let a of p.life.assets)if(!Number.isInteger(a.i)||!Array.isArray(a.up)||!a.up.every(n=>Number.isInteger(n)&&upgrades[n])||!goods[a.i]||!Number.isInteger(a.paint)||!Number.isFinite(a.price))throw Error()
 for(let a of [...p.media.news,...p.media.feed,...p.media.questions])if(!Number.isInteger(a.id))throw Error()
 if(p.people&&(!Array.isArray(p.people.all)||!Array.isArray(p.people.book)||!p.people.all.every((a,j)=>a.id===j&&Array.isArray(a.chat)&&Array.isArray(a.mem)&&Number.isInteger(a.look)&&a.look>=0&&a.look<6&&a.traits.every(Number.isFinite)&&typeof a.name==='string')))throw Error()
 if(p.world&&(!Number.isSafeInteger(p.world.seed)||!Array.isArray(p.world.favs)||!Array.isArray(p.world.past)||!p.world.legacy||typeof p.world.legacy!=='object'))throw Error()
 if(p.league&&p.league.country&&(!teams[p.league.country]?.[p.league.team]||p.league.rounds.length>lengthOf(p.league.country)))throw Error()
 loyalty215.validate(p);personal214.validate(p);room213.validate(p);debut.validate(p);validateCups(p);press151.validate(p);buzz152.validate(p);rival160.validate(p);gala170.validate(p);goal171.validate(p);profile180.validate(p);celeb181.validate(p);brand182.validate(p);charity183.validate(p);talk184.validate(p);heat201.validate(p);storm202.validate(p);finance204.validate(p);daily205.validate(p);npc206.validate(p);family208.validate(p);war197.validate(p);setp187.validate(p);fit192.validate(p);coach193.validate(p);fire194.validate(p);worth195.validate(p);prestige196.validate(p);validateNT(p);validateTransfers(p);career198.validate(p);validateHonours(p);validateMedical(p);validateCoaching(p);offPitch.validate(p,raw.version);matchEngine.validate(p);growth100.validate(p);dev102.validate(p);deal110.validate(p);star111.validate(p);winter112.validate(p);loan113.validate(p);youth141.validate(p);wire150.validate(p);nt131.validate(p);nt133.validate(p);opinion.validate(p,raw.version);feed82.validate(p,raw.version);inbox83.validate(p,raw.version);fx84.validate(p,raw.version)
 pendingFile=p
 modal('Nhập sự nghiệp','<p>'+esc(p.name)+' • '+p.age+' tuổi • Ngày '+p.day+'</p><p>Chọn ô đích. Ô đã có cầu thủ sẽ cần xác nhận thay thế.</p>'+[0,1,2,3,4].map(i=>choice('Ô '+(i+1),esc(saved(i)?.name||'Trống'),'restoreCareer('+i+')')).join(''))
 }catch{modal('Không thể nhập','<p>Hãy chọn tệp JSON xuất từ Football Life V0.5 đến V0.20.15. Bản lưu hiện tại vẫn được giữ.</p>')}
}
function restoreCareer(i,yes=false){
 if(saved(i)&&!yes)return modal('Thay thế ô '+(i+1)+'?',choice('Xác nhận nhập','Ghi đè sự nghiệp của '+esc(saved(i).name),'restoreCareer('+i+',true)'))
 let previous=active,old=g,prior=read(storeKey(i))
 try{active=i;g=pendingFile;g.pot=99;render();if(!save())throw Error();pendingFile=null}
 catch{active=previous;g=old;try{if(prior)localStorage.setItem(storeKey(i),prior);else localStorage.removeItem(storeKey(i));localStorage.setItem('FL210-current',previous)}catch{};g?render():create();modal('Không thể nhập','<p>Tệp không hợp lệ hoặc bộ nhớ đã đầy.</p>')}
}
