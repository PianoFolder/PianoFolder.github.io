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
