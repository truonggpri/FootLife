// Bài cá nhân. Chỉ ghi lượt mẫu khi đăng thành công, không ghi khi xem trước.
const personal214=(()=>{
 const T=postText214
 const photoOK=s=>typeof s==='string'&&s.length<=18000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(s)
 const debutNow=()=>pro()&&M().debut?.club===cupId()?M().debut:null
 function facts(){
  const d=debutNow(),f=matchFacts()
  // Sau chuyển nhượng mùa đông, cúp của đội cũ có thể vẫn còn trong bản lưu.
  const stale=d&&f?.day!=null&&f.day<d.day
  return {d,f:stale?null:f}
 }
 function available(){
  const {d,f}=facts()
  const keys=['train','fans','challenge','life']
  if(mates().length)keys.push('team')
  if(d){
   keys.push('arrival')
   if(d.old&&d.old!==homeClub()&&d.qs[0][0]!=='buy')keys.push('farewell')
  }
  if(f)keys.push(f.win?'win':f.loss?'loss':'draw')
  return keys
 }
 const vars=()=>({name:g.name,club:homeClub(),no:g.no,old:debutNow()?.old,line:facts().f?.line})
 const format=(s,v)=>s.replace(/\{(\w+)\}/g,(_,k)=>v[k])
 function next(key,group,step=0){
  const list=T[key][group].split('|'),last=M().rotation214?.[key+'_'+group]??-1
  return (last+1+step)%list.length
 }
 function take(key,group,v){
  const i=next(key,group)
  ;(M().rotation214??={})[key+'_'+group]=i
  return format(T[key][group].split('|')[i],v)
 }
 const key=()=>$('topic').value
 function fields(){
  const effect=['Tăng niềm tin HLV','Tăng uy tín','Dễ gây tranh cãi']
  return `<label>Chủ đề<select id=topic onchange="personal214.changeTopic()">${available().map(k=>'<option value="'+k+'">'+T[k].label+' • '+effect[T[k].topic]+'</option>').join('')}</select></label>
  <div class=row><button class=tiny type=button onclick="personal214.suggest()">✨ Đổi mẫu</button><small id=count214></small></div>`
 }
 function attachments(){
  return `<label>Gắn thẻ cầu thủ<select id=mate214></select></label>
   <label id=upload214 hidden>Chọn ảnh JPEG, PNG hoặc WebP<input id=file214 type=file accept="image/jpeg,image/png,image/webp" onchange="personal214.load(this)"><small>Ảnh được thu nhỏ trên thiết bị và nằm trong tệp lưu khi xuất sự nghiệp.</small></label>
   <div id=preview214 aria-live=polite></div>`
 }
 function contacts(){
  const d=debutNow()
  return (key()==='farewell'?R().all.filter(p=>p.role==='team'&&p.club===d?.old&&p.former):mates()).filter(p=>!p.block)
 }
 function changeTopic(){
  const people=contacts(),sel=$('mate214')
  sel.innerHTML='<option value="">Không gắn thẻ</option>'+people.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')
  sel.parentElement.hidden=!people.length
  const photo=key()==='arrival'&&debutNow()?.photo
  if(photo)$('pic').value='debut'
  else if($('pic').value==='debut'||key()==='farewell')$('pic').value='stands'
  const field=$('captionText')
  if(!field.value.trim()||field.value===field.dataset.sample)suggest()
  else $('count214').textContent='Đang giữ nội dung tự viết'
  preview()
 }
 function suggest(){
  const field=$('captionText'),k=key(),list=T[k].captions.split('|')
  const step=+field.dataset[k]||0,i=next(k,'captions',step)
  field.dataset[k]=(step+1)%list.length
  field.value=field.dataset.sample=format(list[i],vars())
  field.dataset.index=i
  field.dataset.sampleKey=k
  $('count214').textContent='Mẫu '+(i+1)+' / '+list.length+' · Có thể sửa'
 }
 function preview(){
  const kind=$('pic').value,file=$('file214')
  $('upload214').hidden=kind!=='local'
  $('preview214').innerHTML=kind==='debut'?debut.photo(+g.no):kind==='local'?image(file.dataset.photo):''
  $('captionText').form.querySelector('.cta').disabled=kind==='local'&&!photoOK(file.dataset.photo)
 }
 function image(src){
  return photoOK(src)?'<img alt="Ảnh cá nhân" style="display:block;width:100%;max-height:420px;object-fit:contain;border-radius:14px" src="'+src+'">':''
 }
 async function load(input){
  const f=input.files[0]
  delete input.dataset.photo
  preview()
  if(!f)return
  let bitmap
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12*1024*1024)throw Error()
   bitmap=await createImageBitmap(f)
   if(!input.isConnected||input.files[0]!==f)return
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
   for(const size of [560,440,320,240,160]){
    const scale=Math.min(1,size/Math.max(bitmap.width,bitmap.height))
    canvas.width=Math.max(1,Math.round(bitmap.width*scale))
    canvas.height=Math.max(1,Math.round(bitmap.height*scale))
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
    const src=canvas.toDataURL('image/jpeg',.76)
    if(photoOK(src)){input.dataset.photo=src;preview();return}
   }
   throw Error()
  }catch{
   if(input.isConnected&&input.files[0]===f&&$('pic').value==='local')$('preview214').textContent='Không đọc được ảnh. Chọn JPEG, PNG hoặc WebP tối đa 12 MB.'
  }finally{bitmap?.close()}
 }
 function prepare(){
  const k=key(),pic=$('pic').value,photo=$('file214').dataset.photo
  if(pic==='local'&&new Blob([JSON.stringify(g)]).size>1950000){
   $('preview214').textContent='Bản lưu sắp đạt giới hạn 2 MB. Hãy chọn ảnh minh họa trong game hoặc chỉ văn bản.'
   return null
  }
  if(!available().includes(k)||pic==='debut'&&!debutNow()?.photo||pic==='local'&&!photoOK(photo))return null
  const field=$('captionText'),mate=contacts().find(p=>String(p.id)===$('mate214').value)
  return {k,topic:T[k].topic,mate,photo:pic==='local'?photo:undefined,coach:pic==='debut'?debutNow().coach:undefined,
   index:field.dataset.sampleKey===k?+field.dataset.index:null}
 }
 function enrich(p,{k,mate,photo,coach,index}){
  const v=vars()
  p.personal214={k,photo,coach,tag:mate?.name}
  if(Number.isInteger(index))(M().rotation214??={})[k+'_captions']=index
  // Giữ nhóm CĐV và sắc thái mà hệ thống dư luận đã chọn.
  const recent=new Set(M().feed.filter(x=>x.mine&&x!==p).slice(0,3).flatMap(x=>x.comments.map(c=>c.msg)))
  p.comments=p.comments.filter(c=>{
   if(!c.verified)return true
   if(c.kind==='mate')return !mate&&k!=='farewell'
   return ['train','fans','challenge'].includes(k)&&!recent.has(c.msg)
  })
  for(const c of p.comments){
   const en=c.lang==='en'
   if(c.verified&&c.kind!=='mate')continue
   c.msg=take(k,c.kind==='mate'?en?'mates':'mate':c.neg?en?'doubts':'doubt':en?'en':'vi',v)
  }
  if(mate){
   const lang=mate.former?opinion.state()?.formerLang||'vi':opinion.clubLang()
   p.comments.unshift({name:mate.name,kind:'mate',lang,verified:true,mate:mate.id,neg:false,msg:take(k,lang==='en'?'mates':'mate',v)})
  }
 }
 function late(p){
  const used=new Set(p.comments.map(c=>c.msg))
  const names=talk184.names.vi.filter(name=>!p.comments.some(c=>c.name===name))
  const k=p.personal214.k
  let msg
  for(let i=0;i<8;i++){
   msg=take(k,'vi',{no:p.no})
   if(!used.has(msg))break
  }
  return {name:names[p.id%names.length],msg,neg:false,lang:'vi'}
 }
 function graphic(p){
  const d=p.personal214
  if(p.art==='local')return image(d?.photo)
  if(p.art==='debut'&&d?.coach)return debut.photo(+p.no,{coach:d.coach,club:p.club,kit:p.colour})
  return ''
 }
 function gallery(list){
  const pics=list.filter(p=>['local','debut','kit','stands'].includes(p.art))
  return pics.length?'<div class=album214>'+pics.map(p=>'<button onclick="comments('+p.id+')" aria-label="Xem ảnh '+esc(p.date)+'">'+graphicOrKit(p)+'<small>'+esc(p.date)+' · ♥ '+digits(p.likes)+'</small></button>').join('')+'</div>':'<p>Ảnh từ các bài cá nhân còn trên bảng tin sẽ hiện ở đây.</p>'
 }
 function graphicOrKit(p){
  return ['local','debut'].includes(p.art)?graphic(p):'<div class="tile214" style="background:'+p.colour+'">'+(p.art==='kit'?'#'+Number(p.no):'⚽')+'</div>'
 }
 function validate(p){
  const cursors=p.media.rotation214
  if(cursors!==undefined&&(!cursors||typeof cursors!=='object'||Array.isArray(cursors)||!Object.entries(cursors).every(([key,i])=>{
   const [k,group]=key.split('_')
   return Object.hasOwn(T,k)&&Object.hasOwn(T[k],group)&&Number.isInteger(i)&&i>=0&&i<T[k][group].split('|').length
  })))throw Error()
  for(const item of p.media.feed){
   const d=item.personal214
   if(!d&&item.art!=='local'&&item.art!=='debut')continue
   if(!item.mine||!d||!Object.hasOwn(T,d.k)||d.photo!=null&&item.art!=='local'||d.tag!=null&&typeof d.tag!=='string'||
    item.art==='local'&&!photoOK(d.photo)||item.art==='debut'&&(typeof d.coach!=='string'||typeof item.club!=='string'||!Number.isInteger(+item.no)))throw Error()
  }
 }
 return {fields,attachments,changeTopic,suggest,preview,load,prepare,enrich,late,graphic,gallery,validate,debutNow}
})()
