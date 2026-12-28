(function(){
var SONGS=[],LIM=12;
var $=function(i){return document.getElementById(i);};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function key(id){return PFKEY.get('pfk'+id);}
function doneCount(s){try{var d=JSON.parse(localStorage.getItem((s.course?'pfcdone':'pfpcdone')+s.id)||'{}');return Object.keys(d).length;}catch(e){return 0;}}
function norm(t){return String(t).toLowerCase().replace(/[\s\-_.()\[\]'’]/g,'');}
function codeId(c){var m=c.match(/^(pc\d{3}|basic|sing)-/i);if(!m)return '';var p=m[1].toUpperCase();return p==='SING'?'PIANOSING':p;}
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
  var raw=$('codes').value,codes=(raw.match(/(pc\d{3}|basic|sing)-[a-z0-9]{4}/gi)||[]);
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
$('inapp').innerHTML=PFINAPP();
function brw(u){var r=[['Line/','แอป LINE'],['FBAN|FBAV|FB_IAB','แอป Facebook'],['Instagram','แอป Instagram'],['CriOS','Chrome'],['FxiOS','Firefox'],['EdgiOS|EdgA','Edge'],['SamsungBrowser','Samsung Internet'],['MiuiBrowser','Mi Browser'],['HuaweiBrowser','Huawei Browser'],['OPR|Opera','Opera'],['Chrome','Chrome'],['Safari','Safari']];
  for(var i=0;i<r.length;i++)if(new RegExp(r[i][0]).test(u))return r[i][1];return '?';}
function diag(){var u=navigator.userAgent||'',L=[],ok='ไม่ได้';
  try{localStorage.setItem('pft','1');ok=localStorage.getItem('pft')==='1'?'ได้':'ไม่ได้';localStorage.removeItem('pft');}catch(e){}
  var nl=0,nc=(document.cookie.match(/(?:^|; )pfk/g)||[]).length;try{for(var i=0;i<localStorage.length;i++)if(/^pfk/.test(localStorage.key(i)))nl++;}catch(e){}
  var dev=/iPhone|iPad/.test(u)?'iPhone/iPad iOS '+((u.match(/OS (\d+)_/)||[])[1]||'?'):(/Android/.test(u)?'Android '+((u.match(/Android ([\d.]+)/)||[])[1]||'?'):'คอม');
  L.push('เครื่อง: '+dev,'เปิดด้วย: '+brw(u),'เปิดจากไอคอนหน้าจอโฮม: '+(matchMedia('(display-mode: standalone)').matches?'ใช่':'ไม่ใช่'),'บันทึกข้อมูลได้: '+ok,'รหัสที่จำไว้: '+nl+' / '+nc,'เวลา: '+new Date().toLocaleString('th-TH'));
  var put=function(){$('dg').textContent=L.join('\n')+'\n\n'+u;};put();
  if(navigator.storage&&navigator.storage.estimate)Promise.all([navigator.storage.estimate(),navigator.storage.persisted?navigator.storage.persisted():Promise.resolve('?')]).then(function(a){L.splice(5,0,'พื้นที่: '+Math.round((a[0].quota||0)/1048576)+' MB · ล็อกไว้: '+(a[1]===true?'ใช่':'ไม่'));put();}).catch(function(){});}
$('diag').addEventListener('toggle',function(){if($('diag').open)diag();});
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
