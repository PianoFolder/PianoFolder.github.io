(function(){
if(!window.Vimeo){var vs=document.createElement('script');vs.src='https://player.vimeo.com/api/player.js';document.head.appendChild(vs);}
var LINE='https://lin.ee/Nd6pxlW', PK='pfk'+COURSE.id, DK='pfcdone'+COURSE.id, LK='pfclast'+COURSE.id;
var VP0='?badge=0&autopause=0&title=0&byline=0&portrait=0';
function LOOP(){try{return localStorage.getItem('pfloop')==='1';}catch(e){return false;}}
var VP=VP0+(LOOP()?'&loop=1':'');
document.title=COURSE.title+' — Piano Folder';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
var done={};try{done=JSON.parse(ls(DK)||'{}')||{};}catch(e){}
function gate(){
  document.body.innerHTML='<div class="wrap gate"><p class="lv">คอร์สเรียน · '+COURSE.title+'</p><h1>ใส่รหัสคอร์สนี้</h1>'+
  ''+PFINAPP()+'<p class="ask">ใส่รหัสที่ได้รับจากครูแฟ้ม ใส่ครั้งเดียวต่อเครื่อง ถ้าเปิดจากแอปอื่นหรือเครื่องอื่น ใส่รหัสเดิมได้เลย</p>'+
  '<input id="pw" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="พิมพ์รหัสที่นี่">'+
  '<p class="err" id="err"></p><button class="hw" id="go" style="width:100%;border:0;cursor:pointer;font-size:1rem">เข้าเรียน</button>'+
  '<a class="ghost" style="margin-top:1.2rem" href="'+LINE+'">หารหัสไม่เจอ ทักครูแฟ้มทาง LINE</a></div>';
  var pw=document.getElementById('pw'),err=document.getElementById('err');
  async function go(){err.textContent='กำลังเปิด...';var d=await PFDEC(pw.value,COURSE.enc);
    if(d){PFKEY.set(PK,pw.value.trim().toLowerCase());build(d);}else{err.textContent='รหัสไม่ถูกต้อง ลองดูอีกครั้งนะครับ';pw.value='';pw.focus();}}
  document.getElementById('go').onclick=go;pw.addEventListener('keydown',function(e){if(e.key==='Enter')go();});pw.focus();
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function build(D){
  var chs=D.chapters, total=0;
  chs.forEach(function(c){c.items.forEach(function(it){if(it.k==='V')total++;});});
  var h='<button class="close" id="close" aria-label="ปิดเต็มจอ">&times;</button><div class="wrap"><a class="back" href="/learn/">‹ แฟ้มเพลงของฉัน</a>'+
    '<p class="lv">คอร์สเรียน Piano Folder</p><h1>'+esc(COURSE.title)+'</h1>'+
    '<div class="top"><span id="sum"></span><span>กดชื่อบทเพื่อเปิด</span></div><div class="bar"><i id="bar"></i></div>';
  chs.forEach(function(c,ci){
    h+='<div class="ch" data-ci="'+ci+'"><button class="chh"><span class="no">บทที่ '+(ci+1)+'</span><span class="tt">'+esc(c.t)+'</span><span class="pg"></span><span class="ar">›</span></button><div class="chb">';
    c.items.forEach(function(it,ii){
      if(it.k==='V')h+='<div class="it vid" data-vm="'+it.vm+'"><button><span class="ic">▶</span><span>'+esc(it.t)+'</span></button></div>';
      else if(it.k==='F')h+='<div class="it doc"><a href="'+esc(it.url)+'" target="_blank" rel="noopener"><span class="ic">⤓</span><span>'+esc(it.t)+'</span></a></div>';
      else if(it.k==='L')h+='<div class="it link"><a href="'+esc(it.url)+'" target="_blank" rel="noopener"><span class="ic">♫</span><span>'+esc(it.t)+(/youtu/.test(it.url)?' (เปิด YouTube)':' (เปิดเว็บ)')+'</span></a></div>';
    });
    h+='</div></div>';
  });
  h+='<a class="hw" href="'+LINE+'">ส่งการบ้านให้ครูตรวจทาง LINE</a></div>';
  document.body.innerHTML=h;
  var pl=document.createElement('div');pl.className='pl';
  pl.innerHTML='<div class="player" id="box"></div><div class="row"><button id="loop">🔁 เล่นวนซ้ำ</button><button id="big">ขยายเต็มจอ</button><button class="mark" id="mark">ดูจบแล้ว ✓</button></div>';
  var box=pl.querySelector('#box'),mark=pl.querySelector('#mark'),cur=null;
  function refresh(){
    var n=0;
    document.querySelectorAll('.ch').forEach(function(ch){
      var v=ch.querySelectorAll('.it.vid'),d=0;
      v.forEach(function(it){var on=!!done[it.dataset.vm];it.classList.toggle('done',on);it.querySelector('.ic').textContent=on?'✓':'▶';if(on)d++;});
      n+=d;var pg=ch.querySelector('.pg');pg.textContent=v.length?d+'/'+v.length:'';pg.classList.toggle('full',v.length&&d===v.length);
    });
    document.getElementById('sum').textContent='ดูจบแล้ว '+n+' จาก '+total+' คลิป';
    document.getElementById('bar').style.width=(total?n*100/total:0)+'%';
    if(cur){var on=!!done[cur.dataset.vm];mark.classList.toggle('on',on);mark.textContent=on?'ดูจบแล้ว ✓ (กดเพื่อยกเลิก)':'ดูจบแล้ว ✓';}
  }
  function play(it){
    if(cur)cur.classList.remove('cur');cur=it;it.classList.add('cur');it.appendChild(pl);
    box.innerHTML='<iframe src="https://player.vimeo.com/video/'+it.dataset.vm+VP0+(LOOP()?'&loop=1':'')+'" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    refresh();it.scrollIntoView({behavior:'smooth',block:'start'});
  }
  mark.onclick=function(){if(!cur)return;var k=cur.dataset.vm;if(done[k])delete done[k];else done[k]=1;ls(DK,JSON.stringify(done));refresh();};
  document.querySelectorAll('.it.vid>button').forEach(function(b){b.onclick=function(){var it=b.parentNode;if(cur===it){it.classList.remove('cur');pl.remove();box.innerHTML='';cur=null;}else play(it);};});
  document.querySelectorAll('.chh').forEach(function(b){b.onclick=function(){var ch=b.parentNode;ch.classList.toggle('open');if(ch.classList.contains('open'))ls(LK,ch.dataset.ci);};});
  var lb=pl.querySelector('#loop');function loopUI(){var on=LOOP();lb.classList.toggle('on',on);lb.textContent=on?'🔁 วนซ้ำ: เปิด':'🔁 เล่นวนซ้ำ';}
  lb.onclick=function(){var on=!LOOP();try{localStorage.setItem('pfloop',on?'1':'0');}catch(e){}loopUI();var f=box.querySelector('iframe');try{if(f&&window.Vimeo)new Vimeo.Player(f).setLoop(on).catch(function(){});}catch(e){}};loopUI();
  pl.querySelector('#big').onclick=function(){var f=box.querySelector('iframe');if(!f)return;
    function css(){box.classList.add('big');document.body.classList.add('locked');}
    function vfs(){try{new Vimeo.Player(f).requestFullscreen().catch(css);}catch(e){css();}}
    if(f.requestFullscreen)f.requestFullscreen().catch(vfs);else if(f.webkitRequestFullscreen)f.webkitRequestFullscreen();else vfs();};
  document.getElementById('close').onclick=function(){box.classList.remove('big');document.body.classList.remove('locked');};
  var last=parseInt(ls(LK)||'0',10),el=document.querySelector('.ch[data-ci="'+last+'"]')||document.querySelector('.ch');
  if(el)el.classList.add('open');
  refresh();
}
var hk=(location.hash.match(/[#&]k=([^&]+)/)||[])[1];hk=hk?decodeURIComponent(hk):'';
var tries=[PFKEY.get(PK)].filter(function(x,i,a){return x&&a.indexOf(x)===i;});
(function next(){
  var k=tries.shift();if(!k){gate();return;}
  PFDEC(k,COURSE.enc).then(function(d){if(d){PFKEY.set(PK,k.trim().toLowerCase());build(d);}else next();});
})();
})();
