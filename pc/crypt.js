// Piano Folder: ถอดรหัสข้อมูลหน้าเรียนด้วยรหัสผ่าน (PBKDF2 + HMAC-SHA256 stream + HMAC tag)
window.PFDEC=async function(pw,E){
  try{
    var te=new TextEncoder(),b=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0);});};
    var base=await crypto.subtle.importKey('raw',te.encode(String(pw).trim().toLowerCase()),'PBKDF2',false,['deriveBits']);
    var bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:b(E.s),iterations:E.i||150000,hash:'SHA-256'},base,512));
    var hk=function(r){return crypto.subtle.importKey('raw',r,{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);};
    var ek=await hk(bits.slice(0,32)),mk=await hk(bits.slice(32));
    var n=b(E.n),c=b(E.c),m=new Uint8Array(n.length+c.length);m.set(n);m.set(c,n.length);
    if(!(await crypto.subtle.verify('HMAC',mk,b(E.t),m)))return null;
    var out=new Uint8Array(c.length);
    for(var i=0;i*32<c.length;i++){
      var blk=new Uint8Array(n.length+4);blk.set(n);new DataView(blk.buffer).setUint32(n.length,i);
      var ks=new Uint8Array(await crypto.subtle.sign('HMAC',ek,blk));
      for(var j=0;j<32&&i*32+j<c.length;j++)out[i*32+j]=c[i*32+j]^ks[j];
    }
    return JSON.parse(new TextDecoder().decode(out));
  }catch(e){return null;}
};
// จำรหัสหลายที่ (localStorage + cookie 400 วัน) และขอให้เบราว์เซอร์ไม่ลบข้อมูลเว็บนี้
window.PFKEY={
  get:function(k){var v='';try{v=localStorage.getItem(k)||'';}catch(e){}
    if(!v){var m=document.cookie.match(new RegExp('(?:^|; )'+k+'=([^;]*)'));if(m)v=decodeURIComponent(m[1]);}
    if(v)PFKEY.set(k,v);return v;},
  set:function(k,v){try{localStorage.setItem(k,v);}catch(e){}
    try{document.cookie=k+'='+encodeURIComponent(v)+'; Max-Age=34560000; Path=/; SameSite=Lax; Secure';}catch(e){}
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}},
  inapp:function(){var u=navigator.userAgent||'';return /\bLine\//i.test(u)?'LINE':(/FBAN|FBAV|FB_IAB|Instagram/i.test(u)?'Facebook':'');}
};
window.PFINAPP=function(){var a=PFKEY.inapp();if(!a)return '';
  var u=location.href.replace(/[?&]openExternalBrowser=1/,'').replace(/#.*$/,''),ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/.test(ua),and=/Android/.test(ua),line=a==='LINE',go='',how='';
  var btn='display:block;text-align:center;margin:.6rem 0 0;padding:.85rem;border-radius:6px;background:#6f8f78;color:#fff;font-weight:700;text-decoration:none';
  if(line)go='<a style="'+btn+'" href="'+u+(u.indexOf('?')<0?'?':'&')+'openExternalBrowser=1">เปิดในเบราว์เซอร์</a>';
  else if(and)go='<a style="'+btn+'" href="intent://'+u.replace(/^https?:\/\//,'')+'#Intent;scheme=https;end">เปิดในเบราว์เซอร์</a>';
  if(ios&&!line){how='<p style="margin:.6rem 0 0;font-size:1.05rem;line-height:1.6"><b>กดปุ่ม ⋯ มุมขวาบนของจอ</b> แล้วเลือก <b>"เปิดใน Safari"</b> หรือ <b>"เปิดในเบราว์เซอร์"</b></p>';
    setTimeout(function(){if(document.getElementById('pfarrow'))return;var ar=document.createElement('div');ar.id='pfarrow';ar.textContent='กด ⋯ ด้านบนนี้ ↗';ar.setAttribute('style','position:fixed;top:8px;right:10px;z-index:99;background:#c0392b;color:#fff;font-weight:700;padding:.45rem .8rem;border-radius:999px;font-size:.95rem;box-shadow:0 2px 8px rgba(0,0,0,.25)');document.body.appendChild(ar);},0);}
  window.PFCOPYURL=function(b){var d=function(){b.textContent='คัดลอกลิงก์แล้ว ✓ ไปวางใน Safari หรือ Chrome';};if(navigator.clipboard)navigator.clipboard.writeText(u).then(d,function(){prompt('คัดลอกลิงก์นี้',u);});else prompt('คัดลอกลิงก์นี้',u);};
  return '<div style="border:2px solid #c0392b;border-radius:8px;padding:.9rem 1rem;margin:.2rem 0 1.2rem;background:#FDF1EF"><p class="err" style="margin:0"><b>ตอนนี้เปิดอยู่ในแอป '+a+'</b> ซึ่งจะลืมรหัสทุกครั้งที่ปิด ให้เปิดในเบราว์เซอร์ก่อน จะใส่รหัสแค่ครั้งเดียว</p>'+how+go+
  '<button type="button" style="margin:.6rem 0 0;width:100%;padding:.7rem;border:1px solid #c0392b;border-radius:6px;background:#fff;color:#8a2b20;font:inherit;font-size:.9rem;cursor:pointer" onclick="PFCOPYURL(this)">หรือกดคัดลอกลิงก์ แล้วไปวางใน Safari / Chrome</button></div>';};
