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
  var mine=SONGS.filter(function(s){return key(s.id);}),q=norm($('q').value);
  $('findwrap').style.display=mine.length>4?'':'none';
  if(!mine.length)$('add').open=true;
  var list=q?mine.filter(function(s){return norm(s.t).indexOf(q)>=0;}):mine;
  $('mine').innerHTML=mine.length?(list.length?list.map(function(s){return row(s,true);}).join(''):'<p class="empty">ไม่พบเพลงนี้ในแฟ้ม</p>'):'<p class="empty">ยังไม่มีเพลงในแฟ้ม วางรหัสที่ได้รับจากครูแฟ้มด้านล่างได้เลยครับ</p>';
}
function addCodes(){
  var raw=$('codes').value,codes=(raw.match(/(pc\d{3}|basic)-[a-z0-9]{4}/gi)||[]);
  var msg=$('msg');msg.className='msg';
  if(!codes.length){msg.className='msg bad';msg.textContent='ไม่พบรหัสในข้อความ รหัสหน้าตาแบบนี้ครับ PC091-xxxx';return;}
  msg.textContent='กำลังตรวจรหัส...';
  var ok=[],bad=[];
  Promise.all(codes.map(function(c){var s=SONGS.filter(function(x){return x.id===codeId(c);})[0];
    if(!s){bad.push(c);return null;}return verify(s,c).then(function(r){(r?ok:bad).push(r?s.t:c);});})).then(function(){
    renderMine();$('codes').value='';
    msg.className=bad.length?'msg bad':'msg';
    msg.textContent=(ok.length?'เพิ่มเข้าแฟ้มแล้ว: '+ok.join(', '):'')+(bad.length?(ok.length?' · ':'')+'รหัสไม่ถูกต้อง: '+bad.join(', '):'');
  });
}
$('addbtn').onclick=addCodes;
$('q').addEventListener('input',function(){renderMine();});
$('copy').onclick=function(){
  var codes=SONGS.map(function(s){var k=key(s.id);return k?pretty(k):'';}).filter(Boolean);
  if(!codes.length){alert('ยังไม่มีเพลงในแฟ้มครับ');return;}
  var t='รหัส My Piano Folder: '+codes.join(' ')+'\nวางในช่องที่ pianofolder.com/learn/';
  var done=function(){$('copy').textContent='คัดลอกแล้ว ✓ ('+codes.length+' รหัส)';};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,function(){prompt('คัดลอกข้อความนี้',t);});else prompt('คัดลอกข้อความนี้',t);
};
fetch('/learn/songs.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(d){SONGS=d;renderMine();});
})();
