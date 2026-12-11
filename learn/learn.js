(function(){
var SONGS=[],LIM=12;
var $=function(i){return document.getElementById(i);};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function key(id){return PFKEY.get('pfk'+id);}
function doneCount(s){try{var d=JSON.parse(localStorage.getItem((s.course?'pfcdone':'pfpcdone')+s.id)||'{}');return Object.keys(d).length;}catch(e){return 0;}}
function norm(t){return String(t).toLowerCase().replace(/[\s\-_.()\[\]'’]/g,'');}
function codeId(c){var m=c.match(/^(pc\d{3}|basic)-/i);return m?m[1].toUpperCase():'';}
function pretty(c){var i=c.indexOf('-');return c.slice(0,i).toUpperCase()+c.slice(i);}
var encCache={};
function getEnc(s){
  if(encCache[s.id])return Promise.resolve(encCache[s.id]);
  return fetch(s.u,{cache:'no-cache'}).then(function(r){return r.text();}).then(function(h){
    var m=h.match(/enc:(\{"s".*?\})\}/);if(!m)throw 0;var e=JSON.parse(m[1]);encCache[s.id]=e;return e;});
}
function verify(s,code){return getEnc(s).then(function(e){return PFDEC(code,e);}).then(function(d){if(d){PFKEY.set('pfk'+s.id,code.trim().toLowerCase());return true;}return false;}).catch(function(){return false;});}
function row(s,own){
  var n=own?doneCount(s):0,tot=s.n||0;
  var pg=own&&tot?'<span class="pg'+(n>=tot?' full':'')+'">'+Math.min(n,tot)+'/'+tot+'</span>':'';
  var sub=s.course?'คอร์สเรียน':('Piano Collection'+(s.lv?' · Lv. '+esc(s.lv):''));
  return (own?'<a class="song" href="'+s.u+'">':'<button class="song lock" data-id="'+s.id+'">')+
    '<span class="ic">'+(own?'▶':'🔒')+'</span><span class="tt">'+esc(s.t)+'<small>'+sub+'</small></span>'+pg+(own?'</a>':'</button>');
}
function renderMine(){
  var mine=SONGS.filter(function(s){return key(s.id);});
  $('cnt').textContent=mine.length?'('+mine.length+')':'';
  var add=document.querySelector('.add'),mh=$('mine');
  if(mine.length&&add.nextElementSibling!==null&&mh.nextElementSibling!==add)mh.parentNode.insertBefore(add,mh.nextElementSibling);
  $('mine').innerHTML=mine.length?mine.map(function(s){return row(s,true);}).join(''):'<p class="empty">ยังไม่มีเพลง วางรหัสที่ได้รับในช่องด้านบนได้เลยครับ</p>';
}
function renderAll(more){
  var q=norm($('q').value),list=SONGS.filter(function(s){return !key(s.id)&&(!s.new)&&(!q||norm(s.t).indexOf(q)>=0||s.id.toLowerCase()===q);});
  var show=more||q?list:list.slice(0,LIM);
  var h=show.map(function(s){return row(s,false);}).join('');
  if(!q&&!more&&list.length>LIM)h+='<button class="more" id="more">ดูเพลงทั้งหมด ('+list.length+')</button>';
  if(q&&!list.length)h='<p class="empty">ไม่พบเพลงนี้ ลองพิมพ์คำอื่น หรือทักครูแฟ้มทาง LINE</p>';
  $('all').innerHTML=h;
  var m=$('more');if(m)m.onclick=function(){renderAll(true);};
  Array.prototype.forEach.call($('all').querySelectorAll('button.song'),function(b){b.onclick=function(){openUnlock(b);};});
}
function openUnlock(b){
  var old=document.querySelector('.unlock');if(old){var same=old.previousSibling===b;old.remove();if(same)return;}
  var s=SONGS.filter(function(x){return x.id===b.dataset.id;})[0],u=document.createElement('div');u.className='unlock';
  u.innerHTML='<div style="font-weight:600;color:var(--deep)">ใส่รหัสของเพลงนี้</div><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+s.id+'-xxxx"><button class="hw">เข้าเรียน</button><p class="msg"></p><p style="font-size:.85rem;color:#7A857C;margin:.4rem 0 0">ยังไม่มีเพลงนี้? ทักครูแฟ้มทาง LINE</p>';
  b.parentNode.insertBefore(u,b.nextSibling);var inp=u.querySelector('input'),msg=u.querySelector('.msg');inp.focus();
  function go(){msg.className='msg';msg.textContent='กำลังตรวจรหัส...';verify(s,inp.value.trim()).then(function(ok){if(ok)location.href=s.u;else{msg.className='msg bad';msg.textContent='รหัสไม่ถูกต้อง ลองดูอีกครั้งนะครับ';}});}
  u.querySelector('button').onclick=go;inp.addEventListener('keydown',function(e){if(e.key==='Enter')go();});
}
function addCodes(){
  var raw=$('codes').value,codes=(raw.match(/(pc\d{3}|basic)-[a-z0-9]{4}/gi)||[]);
  var msg=$('msg');msg.className='msg';
  if(!codes.length){msg.className='msg bad';msg.textContent='ไม่พบรหัสในข้อความ รหัสหน้าตาแบบนี้ครับ PC091-xxxx';return;}
  msg.textContent='กำลังตรวจรหัส...';
  var ok=[],bad=[];
  Promise.all(codes.map(function(c){var s=SONGS.filter(function(x){return x.id===codeId(c);})[0];
    if(!s){bad.push(c);return null;}return verify(s,c).then(function(r){(r?ok:bad).push(r?s.t:c);});})).then(function(){
    renderMine();renderAll();$('codes').value='';
    msg.className=bad.length?'msg bad':'msg';
    msg.textContent=(ok.length?'เพิ่มเข้าแฟ้มแล้ว: '+ok.join(', '):'')+(bad.length?(ok.length?' · ':'')+'รหัสไม่ถูกต้อง: '+bad.join(', '):'');
  });
}
$('addbtn').onclick=addCodes;
$('q').addEventListener('input',function(){renderAll();});
$('copy').onclick=function(){
  var codes=SONGS.map(function(s){var k=key(s.id);return k?pretty(k):'';}).filter(Boolean);
  if(!codes.length){alert('ยังไม่มีเพลงในแฟ้มครับ');return;}
  var t='รหัส My Piano Folder: '+codes.join(' ')+'\nวางในช่องที่ pianofolder.com/learn/';
  var done=function(){$('copy').textContent='คัดลอกแล้ว ✓ ('+codes.length+' รหัส)';};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,function(){prompt('คัดลอกข้อความนี้',t);});else prompt('คัดลอกข้อความนี้',t);
};
fetch('/learn/songs.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(d){SONGS=d;renderMine();renderAll();});
})();
