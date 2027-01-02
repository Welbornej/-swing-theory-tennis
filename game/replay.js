/* ---------- watch it again ----------
   While a point is being played this keeps everything the court was told to draw, frame by frame, and every sound. Playing it back is
   drawing the same frames again, without the pauses where the ball was waiting for you, and with the whole celebration at the end.
   The video is made on the phone, only when it's asked for, and nothing is sent anywhere. It isn't filmed as it plays: the frames are drawn and squeezed
   one after another as fast as the phone can go, so a 15 second video takes a few seconds. What you watch meanwhile is still the replay at normal speed:
   the court holds two takes (World.take), and the one on the screen is always drawn last. H is what it needs from the game */
function Replay(H){
  const CAP=17,CARD=1.7,LONG=15,HEAR=['hit','lead','step','bounce','net','frame','cord','slide','land','ooh','puff','umpIn','line','cheer','groan','beat','sig','cue'];
  let cur=null,last=null,best=null,on=null,pre=[],wasT=0,wasK=null;
  // everything the court plays gets noted down too, so it can be heard again
  for(const n of HEAR){const f=Snd[n];if(f)Snd[n]=function(...a){if(cur&&cur.t>0&&!on)cur.S.push([cur.t,n,a]);return f.apply(Snd,a)}}
  const begin=()=>{cur={F:[],S:[],M:[],t:0};pre=[];wasK=null},fresh=()=>{cur=last=best=null};
  const poof=a=>{if(cur&&cur.t>0&&!on)cur.S.push([cur.t,'poof',a])};
  // one frame of play. The ball's own clock says how long it really took, so your thinking time isn't in it
  function see(o,g,dt){
    if(!cur||on)return;const ph=g.phase;if(!['toss','aim','in','out','fin','fault'].includes(ph))return;
    const key=ph+'|'+(g.log?.length||0),dg=key===wasK?g.t-wasT:g.t;wasK=key;wasT=g.t;if(ph==='toss'&&g.t<.55)return;
    const held=(ph==='in'||ph==='aim')&&!g.pick||ph==='out'&&g.need&&!g.pos,d=Math.min(.06,held?Math.max(0,dg):dt);
    const s={...o,you:o.you&&{...o.you},opp:o.opp&&{...o.opp},trail:o.trail&&o.trail.slice(),ghosts:null};for(const k of['under','over','hud','map','fan','glow'])delete s[k];
    const f={d,s,c:Art.trailCol};
    if(ph==='aim'&&g.tossT==null){f.d=dt;pre.push(f);if(pre.length>34)pre.shift();return}       // bouncing the ball: only the last half second counts
    if(d<.0006)return;if(ph!==cur.ph||key!==cur.key){if(ph==='in'||ph==='aim'||ph==='toss')cur.M.push(cur.F.length);cur.ph=ph;cur.key=key}
    for(const p of pre){cur.F.push(p);cur.t+=p.d}pre=[];f.t=cur.t;cur.F.push(f);cur.t+=d;if(cur.F.length>3200){const n=600;cur.F.splice(0,n);cur.M=cur.M.map(m=>m-n).filter(m=>m>=0)}
  }
  // the point is over. info says who won it, where, and which dance they did
  function end(info){
    if(!cur||cur.F.length<8){cur=null;return}let t=0;for(const f of cur.F){f.t=t;t+=f.d}
    const L=cur.F,T1=t,starts=cur.M.length?cur.M:[0];let a=starts.find(m=>T1-L[m].t<=CAP);a??=starts.at(-1);if(starts.length&&a===starts[0])a=0;
    const off=L[a].t,clip={...info,F:L.slice(a),t0:off,len:T1-off,S:cur.S.map(([w,n,q])=>[w-off,n,q]).filter(q=>q[0]>=0),M:starts.filter(m=>m>a).map(m=>L[m].t-off),end:L.at(-1).s};cur=null;last=clip;if(!best||clip.v>best.v)best=clip;
  }
  const has=()=>!!last,two=()=>!!best&&best!==last;
  /* ---- playing it ---- */
  let n=0;
  function play(which,want,silent){
    const clip=which==='best'&&best?best:which==='same'&&on?on.clip:last;if(!clip)return;stopRec(true);Snd.quiet();const was=on?on.was:{ven:Art.id,time:Art.time};
    on={clip,t:0,i:0,si:0,ci:0,was,k:'rep'+(++n),want:!!want,silent:!!silent||which==='same'&&!!on?.silent,slow:which==='same'?on?.slow:0,wait:3,blob:on?.clip===clip?on.blob:null,file:null,say:''};
    World.who(clip.who);World.rival(clip.riv);if(Art.id!==clip.ven)Art.set(clip.ven);Snd.place(clip.ven);if(want&&!silent)Snd.play('rewind',{v:.3});Art.set(null,clip.time);H.show();
  }
  function stop(){if(!on)return;stopRec(true);const w=on.was;on=null;Snd.quiet();if(Art.id!==w.ven)Art.set(w.ven);Art.set(null,w.time);H.back();H.show()}
  // a framed picture is its own celebration: it just stays up while the card comes in
  const D=c=>c.pic?.7:c.dance.len,L=c=>D(c)+CARD,full=c=>c.len+L(c);
  function cheer(c,t,k){                                              // whoever won it, all the way through this time
    const O=c.end.opp,Y=c.end.you,u=Math.min(1,Math.max(0,t/.5)),turn=Math.PI+(.12-Math.PI)*(u*u*(3-2*u)),w=c.won,dn=(o,who)=>({...o,mo:null,pose:'joy',emote:c.dance.k,et:t});
    return{view:'cheer',star:w?'you':'opp',vt:t,ball:null,off:{joy:w},cheer:w?1:.5,cut:k,
      opp:w?{...O,mo:null,pose:'despair',brow:-.9,eyes:1.25,face:0}:dn({...O,face:0}),you:w?dn({...Y,face:turn}):{...Y,mo:null,face:turn,pose:'slump'}}
  }
  function tick(dt,T){
    const c=on.clip,mk=on.mk;
    // a video is being made behind it. The replay goes by the real clock, so it stays at normal speed however busy the phone is
    if(mk){const n=performance.now();dt=Math.min(.3,(n-(mk.at||n))/1000);mk.at=n}
    if(on.hold)dt=0;if(on.wait>0){on.wait--;dt=0}
    if(mk)World.take(0);try{draw(on,dt,T,true,!!mk)}finally{if(mk)World.take(1)}
    // the old way, for phones that can't squeeze pictures themselves: film it while it plays. It starts once there's a picture to film
    if(on.want&&on.slow&&!on.wait&&!on.rec&&!on.fin&&!on.blob&&!on.fail&&on.t===0)startRec();
    if(on.rec)film();if(on.rec&&on.t>=full(c))stopRec();if(!on.over&&on.t>=full(c)){on.over=1;H.show()}else if(on.rec&&(on.shown||0)+.5<on.t){on.shown=on.t;H.progress(Math.min(99,Math.round(100*on.t/full(c))))}
  }
  const party=c=>{Snd.cheer(c.won?1.4:.7);Snd.play('logo',{v:.5,when:D(c)+.05});if(c.dance.tune&&!c.pic)Snd.tune(c.dance.tune,c.dance.len+CARD);Snd.line(c.won?c.who:c.riv,'w',.9,.3)};
  // moves a take on by dt and draws it: the one you're watching (loud), or the one for the video
  function draw(q,dt,T,loud,brisk=!loud){
    const c=q.clip;q.t+=dt;const t=q.t;while(q.si<c.S.length&&c.S[q.si][0]<=t){const[,k,a]=c.S[q.si++];k==='poof'?World.poof(...a):loud&&Snd[k](...a)}
    let s;if(t<c.len){while(q.i<c.F.length-1&&c.F[q.i+1].t-c.t0<=t)q.i++;const f=c.F[q.i];Art.trailCol=f.c;s={...f.s,you:f.s.you&&{...f.s.you},opp:f.s.opp&&{...f.s.opp},cut:q.k,still:false}}
    else{const u=t-c.len;if(!q.party){q.party=1;if(loud)party(c)}while(!c.pic&&q.ci<c.dance.cues.length&&u>=c.dance.cues[q.ci][0]){const z=c.dance.cues[q.ci++][1];if(loud)Snd.cue(z,c.won?c.who:c.riv)}s=c.pic?{...c.end,framed:[(c.end.framed?.[0]??2.7)+u,c.pic,c.end.framed?.[2]||'#e6f034']}:cheer(c,u,q.k)}
    if(loud)Snd.level('show');Art.clear();if(!s.framed)World.draw(brisk?{...s,brisk:true}:s,T,dt||.016);paper(c,t,s);
  }
  // the writing on top: who's playing, what the point was worth, and a card at the end
  function paper(c,t,s){
    const x=Art.c,[W,Hh]=Art.size(),k=Math.min(1,W/390),F=(q,z)=>`400 ${Math.round(q*k*z)}px "Passion One","Arial Narrow",sans-serif`,z=W>700?1.35:1.12,ink='#10264a';x.save();x.textBaseline='alphabetic';x.lineJoin='round';
    const word=(q,X,Y,size,col,al='left',lw=6)=>{x.font=F(size,z);x.textAlign=al;x.lineWidth=lw*k*z;x.strokeStyle=ink;x.strokeText(q,X,Y);x.fillStyle=col;x.fillText(q,X,Y)};
    // the big words keep clear of the names in the corner
    if(s.framed){Cine.framed(x,W,Hh,s.framed[1].img,s.framed[0],{...s.framed[1],top:.24},false,s.framed[2])}
    if(s.stamp){const f=Math.min(Hh*.2,W*.2);Cine.stamp(x,W,Hh,...s.stamp.slice(0,3),Math.max(s.stamp[3]??.27,(56*k*z+f*.48)/Hh))}
    const u=t-c.len;if(c.won&&u>0){const cs=[Art.v.trim,'#fff',Art.v.you.a,'#ff8f7a'];for(let i=0;i<54;i++){const r=Math.abs(Math.sin(i*12.9)*43758.5)%1,q=Math.abs(Math.sin(i*78.2)*24634.6)%1,y=(-.35*q+u*(.24+.22*r))*Hh*1.2;x.save();x.translate(r*W+Math.sin(u*3+i)*9,y);x.rotate(i+u*4);x.fillStyle=cs[i%4];x.fillRect(-4,-2.5,8,5);x.restore()}}
    const m=12*k*z;word(c.title,m,m+20*k*z,24,'#e6f034');word(c.names,m,m+44*k*z,18,'#ffffff','left',5);
    const e=Math.max(0,Math.min(1,(u-D(c)+.35)/.35));if(e>0){x.globalAlpha=e;const y=Hh-24*k*z;x.fillStyle='rgba(13,24,54,.62)';x.fillRect(0,Hh-96*k*z,W,96*k*z);word(c.result,W/2,y-34*k*z,30,'#ffffff','center',0.01);word(H.ad(),W/2,y,17,'#e6f034','center',0.01)}
    else word('Swing Theory Tennis',W-m,Hh-m,17,'#ffffff','right',5);x.restore()
  }
  /* ---- saving it ---- */
  const later=()=>new Promise(y=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();y()};c.port2.postMessage(0)}),fast=()=>!!(window.VideoEncoder&&window.VideoFrame),
    within=(p,ms,what)=>{let t;return Promise.race([p,new Promise((_,n)=>{t=setTimeout(()=>n(Error('stuck '+what)),ms)})]).finally(()=>clearTimeout(t))};
  // which kind of picture and sound this phone can squeeze, and three ways to ask for it, in case one never answers. The one that worked is remembered. Sound falls back to the plain, unsqueezed kind, which iPhones open in a .mov
  WAYS=[{latencyMode:'quality'},{latencyMode:'realtime'},{latencyMode:'quality',hardwareAcceleration:'prefer-software'}];
  const pick=async(w,h,way)=>{for(const codec of['avc1.4D4028','avc1.640028','avc1.42E028','avc1.42E01F']){const q={codec,width:w,height:h,bitrate:6e6,framerate:30,avc:{format:'avc'},...WAYS[way]};try{if((await VideoEncoder.isConfigSupported(q)).supported)return q}catch{}}return null};
  const pickS=async()=>{if(window.AudioEncoder)for(const[codec,kind]of[['mp4a.40.2','aac'],['opus','opus']]){const q={codec,sampleRate:48000,numberOfChannels:2,bitrate:128e3};try{if((await AudioEncoder.isConfigSupported(q)).supported)return{kind,q}}catch{}}return/iPhone|iPad|Macintosh/.test(navigator.userAgent)?{kind:'pcm'}:null};
  async function sound(c,from,len){
    const k=await pickS();if(!k)return null;const rate=k.kind==='pcm'?32000:48000,L=c.S.filter(q=>q[1]!=='poof'&&q[0]>=from).map(([t,n,a])=>[t-from,()=>Snd[n](...a)]),P=c.len-from,tune=c.dance.tune&&!c.pic;
    L.push([P,()=>party(c)]);if(!c.pic)for(const[t,q]of c.dance.cues)if(t<D(c)+CARD)L.push([P+t,()=>Snd.cue(q,c.won?c.who:c.riv)]);L.sort((a,b)=>a[0]-b[0]);
    const b=await Snd.mix(len,rate,L,tune?P:0,tune?P+c.dance.len+CARD+.2:0);if(!b)return null;const l=b.getChannelData(0),r=b.getChannelData(1),n=l.length;
    if(k.kind==='pcm'){const o=new Int16Array(n),v=x=>Math.max(-1,Math.min(1,x))*32767;for(let i=0;i<n;i++)o[i]=v((l[i]+r[i])/2);const out=[];for(let i=0;i<n;i+=rate)out.push({d:new Uint8Array(o.buffer,i*2,Math.min(rate,n-i)*2),n:Math.min(rate,n-i)});return{kind:'pcm',rate,ch:1,L:out}}
    const out=[];let desc=null,bad=null;const e=new AudioEncoder({output(q,m){const d=new Uint8Array(q.byteLength);q.copyTo(d);const w=m?.decoderConfig?.description;if(w)desc=new Uint8Array(w.buffer?w.buffer.slice(w.byteOffset,w.byteOffset+w.byteLength):w);out.push({d,n:k.kind==='aac'?1024:Math.round((q.duration||20000)*rate/1e6)})},error(x){bad=x}});
    e.configure(k.q);for(let i=0;i<n;i+=rate){const m=Math.min(rate,n-i),d=new Float32Array(m*2);d.set(l.subarray(i,i+m));d.set(r.subarray(i,i+m),m);const q=new AudioData({format:'f32-planar',sampleRate:rate,numberOfFrames:m,numberOfChannels:2,timestamp:i/rate*1e6,data:d});e.encode(q);q.close()}
    await e.flush();e.close();if(bad||!out.length)throw bad||Error('no sound');
    // two bytes say what kind of AAC it is. Some phones wrap them in a longer note, or put a header on every piece
    if(k.kind==='aac'){if(!desc||desc[0]>>3!==2)desc=new Uint8Array([0x11,0x90]);for(const p of out)if(p.d[0]===255&&(p.d[1]&246)===240)p.d=p.d.subarray(p.d[1]&1?7:9)}
    return{kind:k.kind,desc,rate,ch:2,L:out}
  }
  /* Draws the whole thing into a video, flat out. BUDGET is how many seconds the drawing may take: it starts at 30 pictures a second and, on a phone that can't keep that up, uses fewer.
     A long rally starts at the ball that leaves it under LONG seconds. Two pictures are drawn first and thrown away, so the first one kept is a finished one and never black */
  const BUDGET=4.1,RATES=[30,24,20,15];
  const way0=()=>{try{return Math.min(WAYS.length-1,+localStorage.vidWay||0)}catch{return 0}};
  async function make(way=way0(),tries=0){
    const me=on,c=me.clip,job=me.mk={dead:false,pct:0},t0=performance.now(),dead=()=>job.dead||on!==me,all=full(c),from=all<=LONG?0:c.M.find(m=>all-m<=LONG)??c.M.at(-1)??0,len=all-from;let v=null,snd=null,bad=null,again=0;
    // it was already over: play it again from the top, so there's something to watch
    if(me.over){Snd.quiet();Object.assign(me,{t:0,i:0,si:0,ci:0,party:0,over:0,k:'rep'+(++n)})}H.show();
    try{
      const gl=H.gl(),e=q=>Math.max(2,Math.round(q/2)*2),k=Math.min(1,1280/Math.max(gl.width,gl.height)),w=e(gl.width*k),h=e(gl.height*k),q=await pick(w,h,way);if(!q)throw Error('no way to squeeze it');if(dead())return;
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d',{alpha:false}),L=[];let conf=null;
      v=new VideoEncoder({output(p,m){const d=new Uint8Array(p.byteLength);p.copyTo(d);if(m?.decoderConfig?.description)conf=m.decoderConfig;L.push({d,ts:p.timestamp,key:p.type==='key'})},error(z){bad=z}});v.configure(q);
      snd=me.silent?Promise.resolve(null):within(sound(c,from,len),9000,'on sound').catch(z=>{console.warn('no sound',z);return null});
      const film={clip:c,t:from,i:0,si:0,ci:0,k:'rep'+(++n)};while(film.si<c.S.length&&c.S[film.si][0]<from)film.si++;
      const T0=performance.now()/1000%1000;World.take(1);for(let i=0;i<2;i++){draw(film,0,T0,false);await later();if(dead())return}
      let ti=0,N=0,rate=RATES[0],mark=performance.now(),slice=mark,lastKey=-9;const s0=mark;
      while(ti<len-1e-4){
        draw(film,N?1/rate:0,T0+ti,false);x.drawImage(gl,0,0,w,h);x.drawImage(H.cv(),0,0,w,h);
        const f=new VideoFrame(cv,{timestamp:Math.round(ti*1e6),duration:Math.round(1e6/rate)}),key=ti-lastKey>=2;if(key)lastKey=ti;v.encode(f,{keyFrame:key});f.close();N++;ti=film.t-from+1/rate;
        // how is it going? Behind means fewer pictures a second from here on
        if(N===12)mark=performance.now();else if(N%12===0){const now=performance.now(),each=(now-mark)/12,left=BUDGET*1000-(now-s0);mark=now;rate=RATES.find(z=>(len-ti)*z*each<=Math.max(1,left)*(z>rate?.8:1))??RATES.at(-1);job.each=each}
        // the replay on the screen gets its turn after every few of these. A slow phone does more in between, or the video would never be done
        if(bad)throw bad;if(performance.now()-slice>Math.max(28,Math.min(90,(job.each||0)*2))||v.encodeQueueSize>8){const p=Math.min(99,Math.round(100*ti/len));if(p>=job.pct+4){job.pct=p;H.progress(p)}let w0=performance.now(),n0=L.length+'/'+v.encodeQueueSize;do{await later();const n1=L.length+'/'+v.encodeQueueSize;if(n1!==n0){n0=n1;w0=performance.now()}else if(performance.now()-w0>1300)throw Error('stuck after '+N)}while(v.encodeQueueSize>5&&!dead()&&!bad);if(dead())return;slice=performance.now()}
      }
      await within(v.flush(),5000,'at the end');const s=await snd;if(dead())return;if(bad||!L.length||!conf)throw bad||Error('nothing came out');
      const D0=conf.description,b=Mp4.make({w,h,avcC:new Uint8Array(D0.buffer?D0.buffer.slice(D0.byteOffset,D0.byteOffset+D0.byteLength):D0),color:conf.colorSpace,L,end:len*1e6},s);
      const good=await plays(b);if(dead())return;if(!good)throw Error("it won't open");
      try{localStorage.vidWay=way}catch{}me.blob=b;me.made={way,secs:+((performance.now()-t0)/1000).toFixed(1),len:+len.toFixed(1),pics:N,rate:Math.round(N/len),each:+(job.each||0).toFixed(1),sound:s?.kind||'none',mb:+(b.size/1e6).toFixed(1),w,h};H.note('fast '+JSON.stringify(me.made));return true;
    }catch(z){console.warn('fast video failed',z);if(!dead()){if(/stuck/.test(z?.message)&&tries<WAYS.length-1)again=1;else me.slow=1;H.note('fast failed: way '+way+', '+String(z?.message||z).slice(0,80));if(!again)return false}}
    finally{try{if(v&&v.state!=='closed')v.close()}catch{}if(me.mk===job){me.mk=null;World.take(0,true)}}
    if(again)return make((way+1)%WAYS.length,tries+1)
  }
  const kind=()=>{const M=window.MediaRecorder;if(!M?.isTypeSupported)return M?'':null;return['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>M.isTypeSupported(t))??null},can=()=>kind()!=null&&!!HTMLCanvasElement.prototype.captureStream;
  let ctx=null,film2=null,drawn=0;
  /* Safari on the iPhone has a trap here. When a recording stops it waits for sound to catch up with the last picture, but the sound has
     stopped too, so it can wait for ever and never say it's done. So the pictures end first, the sound runs on a moment, and only then does
     it stop. If it still says nothing, the pieces it handed over along the way are the video. If there are none, once more without sound */
  const TAIL=500,ASK=350,WAIT=2500;
  function startRec(){
    const me=on;
    try{
      const gl=H.gl(),e=v=>Math.max(2,Math.round(v/2)*2),k=Math.min(1,1280/Math.max(gl.width,gl.height)),c=document.createElement('canvas');c.width=e(gl.width*k);c.height=e(gl.height*k);
      ctx=c.getContext('2d',{alpha:false});c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';document.body.append(c);film2=c;drawn=0;film();
      const st=c.captureStream(),au=me.silent?null:Snd.tap(),type=kind(),B=[];au?.getAudioTracks().forEach(q=>st.addTrack(q));       // no rate given: a picture only when one is drawn
      const r=new MediaRecorder(st,{...(type?{mimeType:type}:{}),videoBitsPerSecond:7e6,audioBitsPerSecond:128e3}),R={r,st,B,done:false,drop:false,timers:[]};
      R.end=how=>{                                                    // only the first one to get here counts
        if(R.done)return;R.done=true;R.timers.forEach(clearTimeout);c.remove();st.getVideoTracks().forEach(q=>q.stop());if(R.drop||on!==me)return;me.fin=null;
        const t=(r.mimeType||type||'video/mp4').split(';')[0],b=new Blob(B,{type:t}),bad=()=>{if(on!==me)return;if(!me.silent&&au){H.note(how+', trying without sound');play('same',me.want,true)}else{me.fail=1;H.note(how+', no video');H.show()}};
        if(how==='error'||b.size<2e3)return bad();plays(b).then(ok=>{if(on!==me)return;if(!ok)return bad();me.blob=b;H.note(how+(me.silent?', no sound':''));H.show()})};
      r.ondataavailable=q=>{if(q.data?.size)B.push(q.data)};r.onstop=()=>R.end('ok');r.onerror=()=>R.end('error');r.start(1000);me.rec=R;
    }catch(q){console.warn('no video',q);film2?.remove();me.rec=null;me.fail=1;H.note('could not start');H.show()}
  }
  // 30 pictures a second is plenty, whatever the screen runs at
  const film=()=>{const n=performance.now();if(n-drawn<30)return;drawn=n;try{ctx.drawImage(H.gl(),0,0,film2.width,film2.height);ctx.drawImage(H.cv(),0,0,film2.width,film2.height)}catch{}};
  const quit=R=>{try{R.r.state!=='inactive'&&R.r.stop()}catch{R.end('error')}};
  function stopRec(drop){
    const me=on;if(drop&&me?.mk){me.mk.dead=true;me.mk=null;World.take(0,true)}const R=me?.rec||me?.fin;if(!R)return;me.rec=null;if(drop){R.drop=true;quit(R);return R.end('dropped')}if(me.fin)return;me.fin=R;
    const at=(ms,f)=>R.timers.push(setTimeout(f,ms));at(ASK,()=>{try{R.r.state==='recording'&&R.r.requestData()}catch{}});at(TAIL,()=>quit(R));at(TAIL+WAIT,()=>R.end('pieces'))
  }
  // does it really open? Better to find out here than in somebody's messages
  const plays=b=>new Promise(ok=>{const v=document.createElement('video'),u=URL.createObjectURL(b);let t;const f=q=>{clearTimeout(t);v.removeAttribute('src');URL.revokeObjectURL(u);ok(q)};v.muted=true;v.playsInline=true;v.preload='metadata';v.onloadedmetadata=()=>f(true);v.onerror=()=>f(false);t=setTimeout(()=>f(true),2500);v.src=u;v.load?.()});
  const fname=()=>`swing-theory-${on.clip.won?'winner':'point'}.${/webm/.test(on.blob.type)?'webm':/quicktime/.test(on.blob.type)?'mov':'mp4'}`;
  // on a phone the share sheet has Save Video and Messages in it. On a computer it goes to Downloads
  async function save(){
    if(!on)play('last');const me=on;if(!me||me.mk||me.rec||me.fin||me.fail)return;
    if(!me.blob){
      if(fast()&&!me.slow){const ok=await make();if(on!==me||ok===undefined)return;      // undefined: it was stopped, by leaving the app or watching again
        if(ok){me.hold=1;H.show();await give(me,true);if(on!==me)return;me.hold=0;return H.show()}}      // it picks up where it was once the share sheet closes
      if(on!==me)return;if(!can()){me.fail=1;return H.show()}play('same',true);on.slow=1;return H.show()}
    await give(me)
  }
  // straight: it's only just been made, and a phone that takes too long between the tap and the share sheet refuses to open one. Then the button does it
  async function give(me,straight){
    const f=new File([me.blob],fname(),{type:me.blob.type});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});me.say='Done';Snd.play('saved',{v:.4});if(on===me)H.show();return}catch(e){if(e?.name==='AbortError'){me.say='';return}if(straight){me.say='Your video is ready. Tap to save it';return}}}
    const u=URL.createObjectURL(me.blob);if(/iPhone|iPad/.test(navigator.userAgent))return H.video(u);const a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);me.say='Saved to your downloads';Snd.play('saved',{v:.4});H.show();
  }
  // a video can't be made while the page is hidden, so it starts over
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(on?.mk||on?.rec||on?.fin){on.again=on.mk?1:2;stopRec(true)}}else if(on?.again&&!on.blob){const k=on.again,sl=on.slow;on.again=0;if(k===1)save();else{play('same',true);on.slow=sl}}});
  // the dance they really did, once it starts
  const dance=d=>{if(last&&!on)last.dance=d};
  return{dance,begin,fresh,see,poof,end,has,two,play,stop,save,tick,can,get on(){return on},get last(){return last},get best(){return best},len:()=>on?full(on.clip):0,
    state:()=>!on?null:{ready:!!on.blob,making:!on.blob&&!on.fail&&!!(on.mk||on.rec||on.fin||on.want),fail:!!on.fail||!fast()&&!can(),pct:on.mk?on.mk.pct:Math.min(99,Math.round(100*on.t/full(on.clip))),made:on.made||null,over:!!on.over&&!on.mk,want:on.want,say:on.say,best:on.clip===best}};
}
