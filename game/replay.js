/* ---------- watch it again ----------
   While a point is being played this keeps everything the court was told to draw, frame by frame, and every sound. Playing it back is
   drawing the same frames again, without the pauses where the ball was waiting for you, and with the whole celebration at the end.
   The video is a recording of that, made on the phone. Nothing is sent anywhere. H is what it needs from the game */
function Replay(H){
  const CAP=17,CARD=1.7,HEAR=['hit','bounce','net','frame','cord','slide','umpIn','line','cheer','groan','beat','sig','cue'];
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
    const off=L[a].t,clip={...info,F:L.slice(a),t0:off,len:T1-off,S:cur.S.map(([w,n,q])=>[w-off,n,q]).filter(q=>q[0]>=0),end:L.at(-1).s};cur=null;last=clip;if(!best||clip.v>best.v)best=clip;
  }
  const has=()=>!!last,two=()=>!!best&&best!==last;
  /* ---- playing it ---- */
  let n=0;
  function play(which,want,silent){
    const clip=which==='best'&&best?best:which==='same'&&on?on.clip:last;if(!clip)return;stopRec(true);Snd.quiet();const was=on?on.was:{ven:Art.id,time:Art.time};
    on={clip,t:0,i:0,si:0,ci:0,was,k:'rep'+(++n),want:!!want,silent:!!silent||which==='same'&&!!on?.silent,wait:3,blob:on?.clip===clip?on.blob:null,file:null,say:''};
    World.who(clip.who);World.rival(clip.riv);if(Art.id!==clip.ven)Art.set(clip.ven);Art.set(null,clip.time);H.show();
  }
  function stop(){if(!on)return;stopRec(true);const w=on.was;on=null;Snd.quiet();if(Art.id!==w.ven)Art.set(w.ven);Art.set(null,w.time);H.back();H.show()}
  // a framed picture is its own celebration: it just stays up while the card comes in
  const D=c=>c.pic?.7:c.dance.len,L=c=>D(c)+CARD,full=c=>c.len+L(c);
  function cheer(c,t){                                              // whoever won it, all the way through this time
    const O=c.end.opp,Y=c.end.you,u=Math.min(1,Math.max(0,t/.5)),turn=Math.PI+(.12-Math.PI)*(u*u*(3-2*u)),w=c.won,dn=(o,who)=>({...o,mo:null,pose:'joy',emote:c.dance.k,et:t});
    return{view:'cheer',star:w?'you':'opp',vt:t,ball:null,off:{joy:w},cheer:w?1:.5,cut:on.k,
      opp:w?{...O,mo:null,pose:'despair',brow:-.9,eyes:1.25,face:0}:dn({...O,face:0}),you:w?dn({...Y,face:turn}):{...Y,mo:null,face:turn,pose:'slump'}}
  }
  function tick(dt,T){
    const c=on.clip;if(on.wait>0){on.wait--;dt=0}else if(!on.rec&&!on.fin&&!on.blob&&!on.fail&&on.t===0&&can())startRec();
    on.t+=dt;const t=on.t;while(on.si<c.S.length&&c.S[on.si][0]<=t){const[,k,a]=c.S[on.si++];k==='poof'?World.poof(...a):Snd[k](...a)}
    let s;if(t<c.len){while(on.i<c.F.length-1&&c.F[on.i+1].t-c.t0<=t)on.i++;const f=c.F[on.i];Art.trailCol=f.c;s={...f.s,you:f.s.you&&{...f.s.you},opp:f.s.opp&&{...f.s.opp},cut:on.k,still:false}}
    else{const u=t-c.len;if(!on.party){on.party=1;Snd.cheer(c.won?1.4:.7);if(c.dance.tune&&!c.pic)Snd.tune(c.dance.tune,c.dance.len+CARD);Snd.line(c.won?c.who:c.riv,'w',.9,.3)}while(!c.pic&&on.ci<c.dance.cues.length&&u>=c.dance.cues[on.ci][0])Snd.cue(c.dance.cues[on.ci++][1]);s=c.pic?{...c.end,framed:[(c.end.framed?.[0]??2.7)+u,c.pic,c.end.framed?.[2]||'#e6f034']}:cheer(c,u)}
    Snd.level('play');Art.clear();if(!s.framed)World.draw(s,T,dt||.016);paper(c,t,s);
    if(on.rec)film();if(on.rec&&t>=full(c))stopRec();if(!on.over&&t>=full(c)){on.over=1;H.show()}else if(on.rec&&(on.shown||0)+.5<t){on.shown=t;H.progress(Math.min(99,Math.round(100*t/full(c))))}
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
    const e=Math.max(0,Math.min(1,(u-D(c)+.35)/.35));if(e>0){x.globalAlpha=e;const y=Hh-24*k*z;x.fillStyle='rgba(13,24,54,.62)';x.fillRect(0,Hh-96*k*z,W,96*k*z);word(c.result,W/2,y-34*k*z,30,'#ffffff','center',0.01);word(H.site,W/2,y,17,'#e6f034','center',0.01)}
    else word('Swing Theory Tennis',W-m,Hh-m,17,'#ffffff','right',5);x.restore()
  }
  /* ---- saving it ---- */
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
    const me=on,R=me?.rec||me?.fin;if(!R)return;me.rec=null;if(drop){R.drop=true;quit(R);return R.end('dropped')}if(me.fin)return;me.fin=R;
    const at=(ms,f)=>R.timers.push(setTimeout(f,ms));at(ASK,()=>{try{R.r.state==='recording'&&R.r.requestData()}catch{}});at(TAIL,()=>quit(R));at(TAIL+WAIT,()=>R.end('pieces'))
  }
  // does it really open? Better to find out here than in somebody's messages
  const plays=b=>new Promise(ok=>{const v=document.createElement('video'),u=URL.createObjectURL(b);let t;const f=q=>{clearTimeout(t);v.removeAttribute('src');URL.revokeObjectURL(u);ok(q)};v.muted=true;v.playsInline=true;v.preload='metadata';v.onloadedmetadata=()=>f(true);v.onerror=()=>f(false);t=setTimeout(()=>f(true),2500);v.src=u;v.load?.()});
  const fname=()=>`swing-theory-${on.clip.won?'winner':'point'}.${/webm/.test(on.blob.type)?'webm':'mp4'}`;
  // on a phone the share sheet has Save Video and Messages in it. On a computer it goes to Downloads
  async function save(){
    if(!on)return play('last',true);if(!on.blob){if(on.fail||!can())return;on.want=true;H.show();return}
    const f=new File([on.blob],fname(),{type:on.blob.type}),me=on;
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});me.say='Done';H.show();return}catch(e){if(e?.name==='AbortError')return}}
    const u=URL.createObjectURL(on.blob);if(/iPhone|iPad/.test(navigator.userAgent))return H.video(u);const a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);on.say='Saved to your downloads';H.show();
  }
  // a video can't be made while the page is hidden, so it starts over
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&(on?.rec||on?.fin))stopRec(true);else if(!document.hidden&&on&&!on.blob&&!on.rec&&!on.fin&&!on.fail&&on.t>0)play('same',on.want)});
  // the dance they really did, once it starts
  const dance=d=>{if(last&&!on)last.dance=d};
  return{dance,begin,fresh,see,poof,end,has,two,play,stop,save,tick,can,get on(){return on},get last(){return last},get best(){return best},len:()=>on?full(on.clip):0,
    state:()=>!on?null:{ready:!!on.blob,making:!on.blob&&!on.fail&&can(),fail:!!on.fail||!can(),pct:Math.min(99,Math.round(100*on.t/full(on.clip))),over:!!on.over,want:on.want,say:on.say,best:on.clip===best}};
}
