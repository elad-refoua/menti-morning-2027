'use strict';
const $=id=>document.getElementById(id);
const video=$('film'),stage=$('viewer');
const names={a:'קרן ואלעד',b:'קרן, עומר ואלעד',short:'טיזר קצר'};
const desc={a:'ד״ר קרן ירמיה ואלעד רפואה',b:'ד״ר קרן ירמיה, פרופ׳ עומר לינקובסקי ואלעד רפואה',short:'הזמנה קצרה שמתאימה לשני הרכבי המרצים'};
const screens={story:'סטורי ורילס',feed:'פיד',wa:'וואטסאפ'};
const specs={story:'1080 × 1920',feed:'1080 × 1350',wa:'720 × 1280'};
let variant,format,credit='a',epoch=0;
const human=n=>(n/1000000).toFixed(1)+' MB';
const stamp=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec)%60).padStart(2,'0');
const scrollToVideo=()=>{if(innerWidth<=900)stage.scrollIntoView({block:'center'})};
const start=()=>video.play().catch(err=>{if(err.name!=='AbortError')$('play').hidden=false});
$('play').onclick=start;
video.onplay=()=>{$('play').hidden=true};
video.onended=()=>{$('play').hidden=false};
video.onerror=()=>{$('problem').hidden=false};
function switchPost(value){
 credit=value;
 $('post').textContent=cut.posts[value].body;
 $('postfile').href=cut.posts[value].path;
 for(const btn of document.querySelectorAll('[data-post]'))btn.setAttribute('aria-pressed',String(btn.dataset.post===value));
}
function transcript(){
 const list=cut.lines[variant==='short'?'short':'full'];
 $('lines').replaceChildren(...list.map(([t,copy])=>{
    const btn=document.createElement('button'), at=document.createElement('bdi'), line=document.createElement('span');
    at.textContent=stamp(t);line.textContent=copy;btn.append(at,line);
    btn.onclick=()=>{video.currentTime=Math.max(t-.07,0);scrollToVideo();start()};
    return btn;
 }));
}
function url(v,k){
 const u=new URL(location.href);
 u.search='';u.hash='';u.searchParams.set('film',v);u.searchParams.set('format',k);return u.href;
}
function select(v,k,update=true){
 if(!Object.hasOwn(names,v))v='a';
 if(!Object.hasOwn(screens,k))k='story';
 if(variant===v&&format===k)return;
 const id=++epoch,wasPlaying=!video.paused&&!video.ended;
 const pos=(v==='short')===(variant==='short')&&!video.ended?video.currentTime||0:0;
 const switched=variant!==v;
 const file=cut.films[v][k];
 variant=v;format=k;
 $('problem').hidden=true;$('message').textContent='';$('manual').hidden=true;
 $('duration').textContent=v==='short'?'0:15':cut.time;
 $('who').textContent=desc[v];
 for(const b of document.querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',String(b.dataset.v===v));
 for(const b of document.querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',String(b.dataset.k===k));
 $('download').href=file.src;
 $('download').download=file.src.split('/').pop();
 $('size').textContent=human(file.size);
 $('format').textContent=names[v]+'  ·  '+screens[k]+'  ·  ';
 const info=document.createElement('bdi');info.dir='ltr';info.textContent='MP4  ·  '+specs[k];$('format').append(info);
 $('postChoice').hidden=v!=='short';
 if(switched){switchPost(v==='short'?credit:v);transcript()}
 if(update)history.replaceState(null,'',url(v,k));
 stage.classList.toggle('feed',k==='feed');
 video.poster='assets/v7-'+(k==='feed'?'feed':'story')+'.jpg';
 video.setAttribute('aria-label','סרטון ההזמנה · '+names[v]+' · '+screens[k]);
 $('play').hidden=wasPlaying||pos>0;
 video.onloadedmetadata=()=>{
   if(epoch!==id)return;
   if(pos>0)video.currentTime=Math.min(pos,video.duration-.08);
   if(wasPlaying)start();
 };
 video.src=file.src;
}
for(const b of document.querySelectorAll('[data-v]'))b.onclick=()=>select(b.dataset.v,format);
for(const b of document.querySelectorAll('[data-k]'))b.onclick=()=>select(variant,b.dataset.k);
for(const b of document.querySelectorAll('[data-post]'))b.onclick=()=>switchPost(b.dataset.post);
$('share').onclick=async()=>{
 const target=url(variant,format);
 try{
  await navigator.clipboard.writeText(target);
  $('message').textContent='הקישור לסרטון ולפורמט שבחרתם הועתק.';
 }catch{
  const q=$('manual');q.hidden=false;q.value=target;q.focus();q.select();
  $('message').textContent='אפשר להעתיק את הקישור המסומן.';
 }
};
function downloads(){
 const table=document.createElement('table');
 table.setAttribute('aria-label','הורדת קובצי MP4 לפי סרטון ופורמט');
 const head=table.createTHead().insertRow();
 for(const label of ['סרטון',...Object.values(screens)]){
    const th=document.createElement('th');th.textContent=label;th.scope='col';head.append(th)
 }
 const body=table.createTBody();
 for(const [cast,label] of Object.entries(names)){
   const tr=body.insertRow(),th=document.createElement('th');
   th.textContent=label;th.scope='row';tr.append(th);
   for(const [screen,title] of Object.entries(screens)){
     const item=cut.films[cast][screen], anchor=document.createElement('a'),size=document.createElement('bdi');
     anchor.href=item.src;anchor.download=item.src.split('/').pop();
     size.textContent=human(item.size);
     anchor.setAttribute('aria-label','הורדת '+label+' · '+title+' · '+size.textContent);
     anchor.append($('download').querySelector('svg').cloneNode(true),size);
     tr.insertCell().append(anchor);
   }
 }
 $('table').replaceChildren(table);
}
const params=new URL(location.href).searchParams;
select(params.get('film'),params.get('format'),false);
downloads();
