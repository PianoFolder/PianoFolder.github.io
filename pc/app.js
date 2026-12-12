(function(){
var PASS=SONG.pass||'';
var KEY='pfpc'+SONG.id, PK='pfk'+SONG.id;
var VP0='?badge=0&autopause=0&title=0&byline=0&portrait=0';
function LOOP(){try{return localStorage.getItem('pfloop')==='1';}catch(e){return false;}}
var VP=VP0+(LOOP()?'&loop=1':'');
var LINE='https://lin.ee/Nd6pxlW';
document.title=SONG.title+' — Piano Collection';

function ok(){try{return localStorage.getItem(KEY)==='1';}catch(e){return false;}}
function save(){try{localStorage.setItem(KEY,'1');}catch(e){}}
function getpw(){return PFKEY.get(PK);}
function savepw(v){PFKEY.set(PK,v.trim().toLowerCase());}

function gate(){
  document.body.innerHTML=
  '<div class="wrap gate">'+
  '<p class="lv">Piano Collection · '+SONG.title+'</p>'+
  '<h1>ใส่รหัสเพลงนี้</h1>'+
  ''+PFINAPP()+'<p class="ask">ใส่รหัสที่ได้รับจากครูแฟ้ม ใส่ครั้งเดียวต่อเครื่อง ถ้าเปิดจากแอปอื่นหรือเครื่องอื่น ใส่รหัสเดิมได้เลย</p>'+
  '<input id="pw" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="พิมพ์รหัสที่นี่">'+
  '<p class="err" id="err"></p>'+
  '<button class="hw" id="go" style="width:100%;border:0;cursor:pointer;font-size:1rem">เข้าเรียน</button>'+
  '<a class="ghost" style="margin-top:1.2rem" href="'+LINE+'">หารหัสไม่เจอ ทักครูแฟ้มทาง LINE</a>'+
  '</div>';
  var pw=document.getElementById('pw'),err=document.getElementById('err');
  function bad(){err.textContent='รหัสไม่ถูกต้อง ลองดูอีกครั้งนะครับ';pw.value='';pw.focus();}
  async function go(){
    var v=pw.value;
    if(SONG.enc){
      err.textContent='กำลังเปิด...';
      var d=await PFDEC(v,SONG.enc);
      if(d){savepw(v);Object.assign(SONG,d);build();}else bad();
    }else if(v.trim().toLowerCase()===PASS.toLowerCase()){save();build();}
    else bad();
  }
  document.getElementById('go').onclick=go;
  pw.addEventListener('keydown',function(e){if(e.key==='Enter')go();});
  pw.focus();
}

function build(){
document.body.innerHTML=
'<button class="close" id="close" aria-label="ปิดเต็มจอ">&times;</button>'+
'<div class="wrap"><a class="back" href="/learn/">‹ แฟ้มเพลงของฉัน</a>'+
'<p class="lv">Piano Collection · '+SONG.lv+'</p>'+
'<h1>'+SONG.title+'</h1>'+
'<div class="player" id="box">'+
'<div class="cue" id="cue"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path fill="#EFEBE2" fill-opacity=".9" fill-rule="evenodd" d="M50 0A50 50 0 1 0 50 100A50 50 0 1 0 50 0Z M39 29L73 50L39 71Z"/></svg></div></div>'+
'<div class="expand"><button id="loop">🔁 เล่นวนซ้ำ</button><button id="mark" class="mark">ดูจบแล้ว ✓</button><button id="big">ขยายเต็มจอ</button></div>'+
'<p class="now" id="now"></p>'+
'<p class="hint">กดปุ่มเล่นตรงกลางจอเพื่อเริ่มเรียน<br>ถ้าคลิปขึ้นว่า Sorry ให้กดชื่อ EP นั้นอีกครั้ง</p>'+
'<h2>โน้ตเพลง</h2>'+
((SONG.letter||SONG.sheet)?
 (SONG.letter?'<a class="ghost" href="'+SONG.letter+'" target="_blank" rel="noopener">ดาวน์โหลดโน้ต Letter Name</a>':'')+
 (SONG.sheet?'<a class="ghost" style="margin-top:.6rem" href="'+SONG.sheet+'" target="_blank" rel="noopener">ดาวน์โหลดโน้ต Sheet Music</a>':'')
:'<a class="ghost" href="'+LINE+'">ขอไฟล์โน้ตทาง LINE</a>')+
'<h2>คลิปสอน <span class="prog" id="prog"></span></h2><ol id="eps"></ol>'+
'<a class="hw" href="'+LINE+'">ส่งการบ้านให้ครูตรวจทาง LINE</a>'+
'</div>';
var now=document.getElementById('now'),eps=document.getElementById('eps'),
    cue=document.getElementById('cue'),box=document.getElementById('box');
function hide(){cue.classList.add('gone');}
window.addEventListener('blur',hide);
box.addEventListener('pointerdown',hide);
function mount(id){
  var old=document.getElementById('pl');
  if(old) old.parentNode.removeChild(old);
  var f=document.createElement('iframe');
  f.id='pl';
  f.setAttribute('allow','fullscreen; picture-in-picture');
  f.setAttribute('allowfullscreen','');
  f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
  f.src='https://player.vimeo.com/video/'+id+VP0+(LOOP()?'&loop=1':'');
  f.addEventListener('load',function(){
    setTimeout(function(){try{var vp=new Vimeo.Player(f);vp.on('play',hide);vp.disableTextTrack().catch(function(){});vp.on('play',function(){vp.disableTextTrack().catch(function(){});});}catch(e){}},300);
  });
  box.insertBefore(f,cue);
}
SONG.eps.forEach(function(e,i){
  var li=document.createElement('li'),b=document.createElement('button');
  b.innerHTML='<span class="num">'+e.n+'</span><span>'+e.t+'</span>';
  b.onclick=function(){pick(i,true);};
  li.appendChild(b); eps.appendChild(li);
});
var DK='pfpcdone'+SONG.id,done={},curI=0;
try{done=JSON.parse(localStorage.getItem(DK)||'{}')||{};}catch(e){}
function marks(){
  var bs=eps.querySelectorAll('button'),n=0;
  for(var j=0;j<bs.length;j++){var on=!!done[SONG.eps[j].vm];bs[j].classList.toggle('seen',on);if(on)n++;}
  document.getElementById('prog').textContent='ดูจบแล้ว '+n+'/'+SONG.eps.length;
  var m=document.getElementById('mark'),on=!!done[SONG.eps[curI].vm];
  m.classList.toggle('on',on);m.textContent=on?'ดูจบแล้ว ✓ (กดเพื่อยกเลิก)':'ดูจบแล้ว ✓';
}
document.getElementById('mark').onclick=function(){
  var k=SONG.eps[curI].vm;if(done[k])delete done[k];else done[k]=1;
  try{localStorage.setItem(DK,JSON.stringify(done));}catch(e){}
  marks();
};
function pick(i,click){
  var e=SONG.eps[i];curI=i;
  mount(e.vm);
  cue.classList.remove('gone');
  now.textContent=e.n+' — '+e.t;
  var bs=eps.querySelectorAll('button');
  for(var j=0;j<bs.length;j++) bs[j].setAttribute('aria-current',j===i);
  marks();
  if(click) box.scrollIntoView({behavior:'smooth',block:'start'});
}
function loopUI(){var b=document.getElementById('loop'),on=LOOP();b.classList.toggle('on',on);b.textContent=on?'🔁 วนซ้ำ: เปิด':'🔁 เล่นวนซ้ำ';}
document.getElementById('loop').onclick=function(){var on=!LOOP();try{localStorage.setItem('pfloop',on?'1':'0');}catch(e){}
  loopUI();var f=document.getElementById('pl');try{if(f)new Vimeo.Player(f).setLoop(on).catch(function(){});}catch(e){}};
loopUI();
document.getElementById('big').onclick=function(){
  var f=document.getElementById('pl');
  function css(){box.classList.add('big');document.body.classList.add('locked');}
  function vfs(){try{new Vimeo.Player(f).requestFullscreen().catch(css);}catch(e){css();}}
  if(f&&f.requestFullscreen){f.requestFullscreen().catch(vfs);}
  else if(f&&f.webkitRequestFullscreen){f.webkitRequestFullscreen();}
  else vfs();
};
document.getElementById('close').onclick=function(){
  box.classList.remove('big'); document.body.classList.remove('locked');
};
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){box.classList.remove('big');document.body.classList.remove('locked');}
});
pick(0,false);
}

if(SONG.enc){
  var hk=(location.hash.match(/[#&]k=([^&]+)/)||[])[1];hk=hk?decodeURIComponent(hk):'';
  var sp=getpw(),tries=[sp].filter(function(x,i,a){return x&&a.indexOf(x)===i;});
  (function next(){
    var k=tries.shift();if(!k){gate();return;}
    PFDEC(k,SONG.enc).then(function(d){if(d){savepw(k);Object.assign(SONG,d);build();}else next();});
  })();
}else if(ok()) build(); else gate();
})();
