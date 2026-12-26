const STORE='archive-of-becoming-v1';
const defaultData={
 events:[
  {id:'n1',name:'新的开始',date:'JAN — FEB',text:'',photos:[]},{id:'n2',name:'春天抵达',date:'MAR — APR',text:'',photos:[]},{id:'n3',name:'枝生万物',date:'MAY — JUN',text:'',photos:[]},{id:'n4',name:'盛夏来信',date:'JUL',text:'',photos:[]},{id:'n5',name:'重新出发',date:'AUG — SEP',text:'',photos:[]},{id:'n6',name:'秋日收藏',date:'OCT',text:'',photos:[]},{id:'n7',name:'写给年末',date:'NOV — DEC',text:'',photos:[]}
 ],
 letters:[
  {id:'l1',name:'写给2026年的自己',kind:'MY YEAR · A LETTER TO MYSELF',password:'becoming26',content:'亲爱的自己：\\n\\n这一年，你走过一些弯路，也认真抵达过一些地方。\\n\\n把真实的文字写在这里。愿你记得每一次勇敢，也允许自己偶尔停下来。\\n\\n爱你的，自己。'},
  {id:'l2',name:'朋友的年度结语',kind:'A NOTE FROM A FRIEND',password:'dearfriend',content:'亲爱的你：\\n\\n把朋友想对你说的话，留在这里。\\n\\n愿你被理解、被珍惜，也一直有重新开始的勇气。'}
 ],days:{}
};
let data=loadData(),currentEvent=null,currentLetter=null,currentDay=null,openedLetter=null,eventPhotos=[],dayPhotos=[];
function loadData(){try{return {...defaultData,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){return structuredClone(defaultData)}}
function saveData(){try{localStorage.setItem(STORE,JSON.stringify(data));toast('已保存在这台设备上')}catch(e){toast('存储空间不足，请减少照片数量或尺寸')}}
function toast(s){let t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function showModal(id){document.getElementById(id).classList.add('show')}function hideModal(id){document.getElementById(id).classList.remove('show')}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>hideModal(b.dataset.close));
document.querySelectorAll('.overlay').forEach(o=>o.addEventListener('click',e=>{if(e.target===o)o.classList.remove('show')}));
function go(id){document.querySelectorAll('.section').forEach(s=>s.classList.toggle('active',s.id===id));document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===id));window.scrollTo({top:0,behavior:'smooth'});if(id==='letters')renderLetters();if(id==='happening')renderMonths()}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>go(b.dataset.go));
document.getElementById('leafLink').onclick=()=>go('happening');
document.querySelectorAll('.tree-node').forEach(n=>n.addEventListener('click',()=>openEvent(n.dataset.id)));
function syncTree(){data.events.forEach((ev,i)=>{let n=document.querySelector(`.tree-node[data-id="${ev.id}"]`);if(!n){let g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','tree-node');g.setAttribute('data-id',ev.id);g.setAttribute('transform',`translate(${95+(i*97)%690} ${95+(i*83)%560})`);g.innerHTML=`<circle r="5"/><text x="12" y="-12">${escapeHTML(ev.name)}</text><text class="date" x="12" y="4">${escapeHTML(ev.date||'')}</text>`;g.onclick=()=>openEvent(ev.id);document.getElementById('treeNodes').appendChild(g);n=g}let texts=n.querySelectorAll('text');if(texts[0])texts[0].textContent=ev.name;if(texts[1])texts[1].textContent=ev.date||'';if(ev.text)n.querySelector('circle').setAttribute('r','7')})}
function openEvent(id){currentEvent=id;let ev=data.events.find(x=>x.id===id);document.getElementById('eventModalTitle').textContent=ev?'Edit a moment':'New branch';document.getElementById('eventName').value=ev?.name||'';document.getElementById('eventDate').value=ev?.date||'';document.getElementById('eventText').value=ev?.text||'';eventPhotos=[...(ev?.photos||[])];renderPhotos('eventPhotoPreview',eventPhotos);document.getElementById('deleteEvent').style.visibility=ev?'visible':'hidden';showModal('eventModal')}
document.getElementById('addEvent').onclick=()=>{currentEvent=null;openEvent(null)};
document.getElementById('saveEvent').onclick=()=>{let name=document.getElementById('eventName').value.trim();if(!name)return toast('请先填写节点名称');let ev=data.events.find(x=>x.id===currentEvent);if(ev){ev.name=name;ev.date=document.getElementById('eventDate').value;ev.text=document.getElementById('eventText').value;ev.photos=eventPhotos}else{let id='custom'+Date.now();data.events.push({id,name,date:document.getElementById('eventDate').value,text:document.getElementById('eventText').value,photos:eventPhotos});let g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','tree-node');g.setAttribute('data-id',id);g.setAttribute('transform',`translate(${100+Math.random()*650} ${100+Math.random()*530})`);g.innerHTML=`<circle r="5"/><text x="12" y="-12">${escapeHTML(name)}</text><text class="date" x="12" y="4">${escapeHTML(document.getElementById('eventDate').value)}</text>`;g.onclick=()=>openEvent(id);document.getElementById('treeNodes').appendChild(g)}saveData();syncTree();hideModal('eventModal')};
document.getElementById('deleteEvent').onclick=()=>{if(!currentEvent)return;data.events=data.events.filter(x=>x.id!==currentEvent);document.querySelector(`.tree-node[data-id="${currentEvent}"]`)?.remove();saveData();hideModal('eventModal')};
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function compressFiles(files){let out=[];for(const f of files){if(!f.type.startsWith('image/'))continue;let src=await new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});let img=await new Promise((res,rej)=>{let i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});let scale=Math.min(1,1500/Math.max(img.width,img.height)),w=Math.round(img.width*scale),h=Math.round(img.height*scale),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);out.push(c.toDataURL('image/jpeg',.76))}return out}
function renderPhotos(id,photos){let el=document.getElementById(id);el.innerHTML='';photos.forEach((p,i)=>{let d=document.createElement('div');d.className='photo-card';d.innerHTML=`<img src="${p}" alt="照片预览"><button type="button" aria-label="删除照片">×</button>`;d.querySelector('button').onclick=()=>{photos.splice(i,1);renderPhotos(id,photos)};el.appendChild(d)})}
document.getElementById('eventPhotos').onchange=async e=>{eventPhotos.push(...await compressFiles(e.target.files));renderPhotos('eventPhotoPreview',eventPhotos);e.target.value=''};
function renderLetters(){let grid=document.getElementById('envelopeGrid');grid.innerHTML='';data.letters.forEach(l=>{let el=document.createElement('div');el.className='envelope';el.innerHTML=`<div class="env-label"><div class="kind">${escapeHTML(l.kind||'A PRIVATE LETTER')}</div><div class="name">${escapeHTML(l.name)}</div><div class="date">SEALED WITH CARE</div></div><div class="seal">✧</div>`;el.onclick=()=>{currentLetter=l.id;document.getElementById('passwordHint').textContent=`「${l.name}」正在等待你。`;document.getElementById('passwordInput').value='';document.getElementById('passwordError').textContent='';showModal('passwordModal')};grid.appendChild(el)});let add=document.createElement('button');add.className='envelope add';add.innerHTML='<span>＋</span>';add.onclick=()=>editLetter(null);grid.appendChild(add)}
document.getElementById('unlockLetter').onclick=()=>{let l=data.letters.find(x=>x.id===currentLetter);if(!l)return;if(document.getElementById('passwordInput').value!==l.password){document.getElementById('passwordError').textContent='密码不正确，再试一次。';return}hideModal('passwordModal');openedLetter=l.id;document.getElementById('letterTitle').textContent=l.name;document.getElementById('letterBody').textContent=l.content;let scene=document.getElementById('openingScene');scene.classList.remove('show');void scene.offsetWidth;scene.classList.add('show');document.getElementById('letterPaper').classList.remove('open');setTimeout(()=>{scene.classList.remove('show');document.getElementById('letterPaper').classList.add('open');document.getElementById('letterPaper').scrollIntoView({behavior:'smooth',block:'center'})},1450)};
document.getElementById('closeLetter').onclick=()=>{document.getElementById('letterPaper').classList.remove('open');openedLetter=null};
document.getElementById('addLetter').onclick=()=>editLetter(null);document.getElementById('editOpenedLetter').onclick=()=>editLetter(openedLetter);
function editLetter(id){currentLetter=id;let l=data.letters.find(x=>x.id===id);document.getElementById('letterEditHeading').textContent=l?'Edit this letter':'Create a letter';document.getElementById('letterName').value=l?.name||'';document.getElementById('letterKind').value=l?.kind||'';document.getElementById('letterPassword').value=l?.password||'';document.getElementById('letterContent').value=l?.content||'';document.getElementById('deleteLetter').style.display=l?'':'none';showModal('letterEditModal')}
document.getElementById('saveLetter').onclick=()=>{let name=document.getElementById('letterName').value.trim(),password=document.getElementById('letterPassword').value;if(!name||!password)return toast('信封名称和密码都需要填写');let l=data.letters.find(x=>x.id===currentLetter);let obj={id:l?.id||'letter'+Date.now(),name,kind:document.getElementById('letterKind').value,password,content:document.getElementById('letterContent').value};if(l)Object.assign(l,obj);else data.letters.push(obj);saveData();renderLetters();hideModal('letterEditModal');document.getElementById('letterPaper').classList.remove('open')};
document.getElementById('deleteLetter').onclick=()=>{if(!currentLetter)return;data.letters=data.letters.filter(x=>x.id!==currentLetter);if(openedLetter===currentLetter)document.getElementById('letterPaper').classList.remove('open');saveData();renderLetters();hideModal('letterEditModal')};
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const monthCN=['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'];
const leafPalettes=[
 ['#a9c98e','#66895d'],['#b7d29b','#789b67'],['#c2d7a7','#789866'],
 ['#7da86b','#527b4d'],['#6f9b5e','#4e7548'],['#83a96b','#52784a'],
 ['#c58b55','#8b603b'],['#b77b48','#805434'],['#d0a06a','#8e6747'],
 ['#f5f4e9','#b9c4bb'],['#f8f8f0','#c5d0ca'],['#fffefa','#b9c8c9']
];
function leafMarkup(m){
 const [fill,vein]=leafPalettes[m];
 const shapes=[
  'M8 126 C8 83 28 31 91 7 C111 55 76 105 8 126Z',
  'M8 126 C-1 78 23 28 91 7 C112 48 82 105 8 126Z',
  'M8 126 C15 77 40 30 91 7 C105 58 70 108 8 126Z',
  'M8 126 C-2 82 17 30 91 7 C119 56 80 110 8 126Z'
 ];
 const shape=shapes[Math.floor(m/3)];
 let veins='';
 for(let k=1;k<=5;k++){
   const y=20+k*17;
   veins+=`<path class="vein" d="M9 124 Q${24+k*7} ${y+15} ${18+k*13} ${y}"/>`;
   veins+=`<path class="vein" d="M9 124 Q${58+k*4} ${y+6} ${84-k*3} ${y-8}"/>`;
 }
 const snow=m>=9?'<path class="vein" d="M48 52 L48 95 M31 68 L65 68 M36 56 L42 62 M54 82 L61 88 M48 52 L42 59 M48 52 L54 59 M31 68 L37 62 M31 68 L37 74 M65 68 L59 62 M65 68 L59 74" />':'';
 return `<svg class="leaf-art" viewBox="0 0 120 145" aria-hidden="true"><path d="${shape}"/><path class="vein" d="M8 126 Q50 63 91 7"/>${veins}${snow}</svg>`;
}
function dateKey(m,d){return `2027-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`}
function renderMonths(){
 let grid=document.getElementById('monthGrid');
 grid.innerHTML='';
 grid.style.display='grid';
 document.getElementById('monthDetail').classList.remove('show');
 activeMonth=null;
 for(let m=0;m<12;m++){
  let card=document.createElement('div');
  card.className='month-card';
  card.style.setProperty('--leaf',leafPalettes[m][0]);
  card.style.setProperty('--vein',leafPalettes[m][1]);
  let first=new Date(2027,m,1).getDay(),count=new Date(2027,m+1,0).getDate();
  let mini='SMTWTFS'.split('').map(x=>`<span class="weekday">${x}</span>`).join('');
  for(let i=0;i<first;i++)mini+='<span></span>';
  for(let d=1;d<=count;d++){
   const rec=data.days[dateKey(m,d)];
   mini+=`<span class="${rec&&(rec.text||(rec.photos&&rec.photos.length))?'has':''}">${d}</span>`;
  }
  card.innerHTML=`${leafMarkup(m)}<h3>${months[m]}</h3><span class="month-cn">${monthCN[m]}</span><div class="mini">${mini}</div>`;
  card.onclick=()=>showMonth(m);
  grid.appendChild(card);
 }
}
function showMonth(m){activeMonth=m;document.getElementById('monthGrid').style.display='none';let detail=document.getElementById('monthDetail');detail.classList.add('show');document.getElementById('detailMonth').textContent=months[m]+' 2027';let g=document.getElementById('daysGrid');g.innerHTML='';['S','M','T','W','T','F','S'].forEach(x=>{let w=document.createElement('div');w.className='weekday';w.textContent=x;g.appendChild(w)});let first=new Date(2027,m,1).getDay(),count=new Date(2027,m+1,0).getDate();for(let i=0;i<first;i++){let e=document.createElement('div');e.className='day empty';g.appendChild(e)}for(let d=1;d<=count;d++){let key=dateKey(m,d),el=document.createElement('button');el.className='day'+(data.days[key]&&(data.days[key].text||(data.days[key].photos&&data.days[key].photos.length))?' has':'');el.textContent=d;el.onclick=()=>openDay(key);g.appendChild(el)}}
document.getElementById('backMonths').onclick=()=>{document.getElementById('monthGrid').style.display='grid';document.getElementById('monthDetail').classList.remove('show')};
function openDay(key){currentDay=key;let rec=data.days[key]||{};document.getElementById('dayHeading').textContent=key.replaceAll('-','.');document.getElementById('dayText').value=rec.text||'';dayPhotos=[...(rec.photos||[])];renderPhotos('dayPhotoPreview',dayPhotos);showModal('dayModal')}
document.getElementById('dayPhotos').onchange=async e=>{dayPhotos.push(...await compressFiles(e.target.files));renderPhotos('dayPhotoPreview',dayPhotos);e.target.value=''};
document.getElementById('saveDay').onclick=()=>{data.days[currentDay]={text:document.getElementById('dayText').value,photos:dayPhotos};saveData();hideModal('dayModal');if(activeMonth!==null)showMonth(activeMonth)};
document.getElementById('clearDay').onclick=()=>{delete data.days[currentDay];dayPhotos=[];saveData();hideModal('dayModal');if(activeMonth!==null)showMonth(activeMonth)};
syncTree();renderLetters();renderMonths();
