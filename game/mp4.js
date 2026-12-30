/* ---------- a video file, put together by hand ----------
   Takes pictures and sound that are already squeezed and packs them in a file any phone can open. The index goes first, so it plays the moment it's opened.
   v: {w,h,avcC,color,L:[{d,ts,key}],end}   s: {kind:'aac'|'opus'|'pcm',desc,rate,ch,L:[{d,n}]}, n is how many samples are in a piece. Times are in millionths of a second */
const Mp4=(()=>{
  const TS=30000,u8=n=>[n&255],u16=n=>[n>>8&255,n&255],u24=n=>[n>>16&255,n>>8&255,n&255],u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],str=s=>[...s].map(c=>c.charCodeAt(0)),z=n=>Array(n).fill(0);
  const box=(k,...P)=>{let n=8;for(const p of P)n+=p.length;const o=new Uint8Array(n);o.set(u32(n));o.set(str(k),4);let i=8;for(const p of P){o.set(p,i);i+=p.length}return o},full=(k,v,f,...P)=>box(k,[v],u24(f),...P);
  const nums=L=>{const o=new Uint8Array(L.length*4),d=new DataView(o.buffer);L.forEach((v,i)=>d.setUint32(i*4,v));return o},runs=L=>{const o=[];for(const v of L)o.length&&o.at(-1)[1]===v?o.at(-1)[0]++:o.push([1,v]);return o};
  const MAT=[...u32(0x10000),...z(12),...u32(0x10000),...z(12),...u32(0x40000000)],PRI={bt709:1,bt470bg:5,smpte170m:6,bt2020:9,smpte432:12},TRC={bt709:1,smpte170m:6,'iec61966-2-1':13,linear:8},MTX={rgb:0,bt709:1,bt470bg:5,smpte170m:6,'bt2020-ncl':9};
  const desc=(t,...P)=>{let n=0;for(const p of P)n+=p.length;const o=[t,0x80|n>>21&127,0x80|n>>14&127,0x80|n>>7&127,n&127];for(const p of P)o.push(...p);return o};
  function sound(s){const pcm=s.kind==='pcm',head=[...z(6),...u16(1),...z(8),...u16(s.ch),...u16(16),...z(4),...u32(s.rate*65536)];
    if(pcm)return box('sowt',head);
    if(s.kind==='opus')return box('Opus',head,box('dOps',[0,s.ch],u16(312),u32(s.rate),z(3)));
    return box('mp4a',head,full('esds',0,0,desc(3,u16(2),[0],desc(4,[0x40,0x15],z(3),u32(128000),u32(128000),desc(5,[...s.desc])),desc(6,[2]))))}
  function make(v,s){
    // when each picture shows, and the order they were squeezed in, which isn't always the same
    const pt=v.L.map(f=>Math.round(f.ts*TS/1e6)),so=[...pt].sort((a,b)=>a-b),n=pt.length,shift=Math.max(0,...so.map((t,i)=>t-pt[i])),off=pt.map((t,i)=>t-so[i]+shift),end=Math.round(v.end*TS/1e6),dur=so.map((t,i)=>Math.max(1,(so[i+1]??end)-t));
    const total=s?s.L.reduce((a,p)=>a+p.n,0):0,ms=Math.round(v.end/1000);
    // a second of pictures, then a second of sound, and so on
    const cv=[],cs=[];v.L.forEach((f,i)=>{const k=Math.floor(so[i]/TS);(cv[k]??=[]).push(i)});let at=0;s?.L.forEach((p,i)=>{const k=Math.floor(at/s.rate);(cs[k]??=[]).push(i);at+=p.n});
    const order=[];for(let k=0;k<Math.max(cv.length,cs.length);k++){if(cv[k])order.push(['v',cv[k]]);if(cs[k])order.push(['s',cs[k]])}
    const vc=order.filter(o=>o[0]==='v').map(o=>o[1]),sc=order.filter(o=>o[0]==='s').map(o=>o[1]);
    const stsc=C=>{const o=[];C.forEach((c,i)=>{const q=typeof c==='number'?c:c.length;if(!o.length||o.at(-1)[1]!==q)o.push([i+1,q])});return full('stsc',0,0,u32(o.length),nums(o.flatMap(q=>[...q,1])))},stts=L=>{const q=runs(L);return full('stts',0,0,u32(q.length),nums(q.flat()))},co=L=>full('stco',0,0,u32(L.length),nums(L));
    const trak=(id,w,h,vol,len,mt,mdhd,kind,name,mhd,stbl)=>box('trak',full('tkhd',0,3,z(8),u32(id),z(4),u32(len),z(8),z(4),u16(vol),z(2),MAT,u32(w*65536),u32(h*65536)),...(mt?[box('edts',full('elst',0,0,u32(1),u32(len),u32(mt),u32(65536)))]:[]),box('mdia',mdhd,full('hdlr',0,0,z(4),str(kind),z(12),str(name),[0]),box('minf',mhd,box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl)));
    const c=v.color||{},colr=box('colr',str('nclx'),u16(PRI[c.primaries]||1),u16(TRC[c.transfer]||1),u16(MTX[c.matrix]??1),[c.fullRange?128:0]),qt=s?.kind==='pcm',bl=s?.ch*2;
    const moov=(ov,os)=>{
      const vst=box('stbl',full('stsd',0,0,u32(1),box('avc1',z(6),u16(1),z(16),u16(v.w),u16(v.h),u32(0x480000),u32(0x480000),z(4),u16(1),z(32),u16(24),[255,255],box('avcC',v.avcC),colr)),stts(dur),full('stss',0,0,u32(v.L.filter(f=>f.key).length),nums(v.L.flatMap((f,i)=>f.key?[i+1]:[]))),...(off.some(q=>q)?[(q=>full('ctts',0,0,u32(q.length),nums(q.flat())))(runs(off))]:[]),stsc(vc),full('stsz',0,0,u32(0),u32(n),nums(v.L.map(f=>f.d.length))),co(ov));
      const T=[trak(1,v.w,v.h,0,ms,shift,full('mdhd',0,0,z(8),u32(TS),u32(end),u16(0x55c4),z(2)),'vide','VideoHandler',full('vmhd',0,1,z(8)),vst)];
      if(s){const tab=qt?box('stbl',full('stsd',0,0,u32(1),sound(s)),full('stts',0,0,u32(1),u32(total),u32(1)),stsc(sc.map(C=>C.reduce((a,i)=>a+s.L[i].n,0))),full('stsz',0,0,u32(bl),u32(total)),co(os)):box('stbl',full('stsd',0,0,u32(1),sound(s)),stts(s.L.map(p=>p.n)),stsc(sc),full('stsz',0,0,u32(0),u32(s.L.length),nums(s.L.map(p=>p.d.length))),co(os));
        T.push(trak(2,0,0,256,Math.min(ms,Math.round(total/s.rate*1000)),0,full('mdhd',0,0,z(8),u32(s.rate),u32(total),u16(0x55c4),z(2)),'soun','SoundHandler',full('smhd',0,0,z(4)),tab))}
      return box('moov',full('mvhd',0,0,z(8),u32(1000),u32(ms),u32(65536),u16(256),z(10),MAT,z(24),u32(3)),...T)};
    const ftyp=qt?box('ftyp',str('qt  '),u32(512),str('qt  ')):box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
    let p=ftyp.length+moov(vc.map(()=>0),sc.map(()=>0)).length+8;const ov=[],os=[],body=[];let size=8;
    for(const[k,C]of order){(k==='v'?ov:os).push(p);for(const i of C){const d=(k==='v'?v.L:s.L)[i].d;body.push(d);p+=d.length;size+=d.length}}
    return new Blob([ftyp,moov(ov,os),new Uint8Array([...u32(size),...str('mdat')]),...body],{type:qt?'video/quicktime':'video/mp4'})}
  return{make}
})();
