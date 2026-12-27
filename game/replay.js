/* ---------- watch it again ----------
   While a point is being played this keeps everything the court was told to draw, frame by frame, and every sound. Playing it back is
   drawing the same frames again, without the pauses where the ball was waiting for you, and with the whole celebration at the end.
   The video is a recording of that, made on the phone. Nothing is sent anywhere. H is what it needs from the game */
function Replay(H){
  const CAP=17,CARD=1.7,HEAR=['hit','bounce','net','frame','cord','umpIn','line','cheer','groan','beat','sig','cue'];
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
  function play(which,want){
    const clip=which==='best'&&best?best:which==='same'&&on?on.clip:last;if(!clip)return;stopRec(true);Snd.quiet();const was=on?on.was:{ven:Art.id,time:Art.time};
    on={clip,t:0,i:0,si:0,ci:0,was,k:'rep'+(++n),want:!!want,wait:3,blob:on?.clip===clip?on.blob:null,file:null,say:''};
    World.who(clip.who);World.rival(clip.riv);if(Art.id!==clip.ven)Art.set(clip.ven);Art.set(null,clip.time);H.show();
  }
  function stop(){if(!on)return;stopRec(true);const w=on.was;on=null;Snd.quiet();if(Art.id!==w.ven)Art.set(w.ven);Art.set(null,w.time);H.back();H.show()}
  const L=c=>c.dance.len+CARD,full=c=>c.len+L(c);
  function cheer(c,t){                                              // whoever won it, all the way through this time
    const O=c.end.opp,Y=c.end.you,u=Math.min(1,Math.max(0,t/.5)),turn=Math.PI+(.12-Math.PI)*(u*u*(3-2*u)),w=c.won,dn=(o,who)=>({...o,mo:null,pose:'joy',emote:c.dance.k,et:t});
    return{view:'cheer',star:w?'you':'opp',vt:t,ball:null,off:{joy:w},cheer:w?1:.5,cut:on.k,
      opp:w?{...O,mo:null,pose:'despair',brow:-.9,eyes:1.25,face:0}:dn({...O,face:0}),you:w?dn({...Y,face:turn}):{...Y,mo:null,face:turn,pose:'slump'}}
  }
  function tick(dt,T){
    const c=on.clip;if(on.wait>0){on.wait--;dt=0}else if(!on.rec&&!on.blob&&on.t===0&&can())startRec();
    on.t+=dt;const t=on.t;while(on.si<c.S.length&&c.S[on.si][0]<=t){const[,k,a]=c.S[on.si++];k==='poof'?World.poof(...a):Snd[k](...a)}
    let s;if(t<c.len){while(on.i<c.F.length-1&&c.F[on.i+1].t-c.t0<=t)on.i++;const f=c.F[on.i];Art.trailCol=f.c;s={...f.s,you:f.s.you&&{...f.s.you},opp:f.s.opp&&{...f.s.opp},cut:on.k,still:false}}
    else{const u=t-c.len;if(!on.party){on.party=1;Snd.cheer(c.won?1.4:.7);if(c.dance.tune)Snd.tune(c.dance.tune,c.dance.len+CARD);Snd.line(c.won?c.who:c.riv,'w',.9,.3)}while(on.ci<c.dance.cues.length&&u>=c.dance.cues[on.ci][0])Snd.cue(c.dance.cues[on.ci++][1]);s=cheer(c,u)}
    Snd.level('play');Art.clear();World.draw(s,T,dt||.016);paper(c,t,s);
    if(on.rec)film();if(on.rec&&t>=full(c))stopRec();if(!on.over&&t>=full(c)){on.over=1;H.show()}else if(on.rec&&(on.shown||0)+.5<t){on.shown=t;H.progress(Math.min(99,Math.round(100*t/full(c))))}
  }
  // the writing on top: who's playing, what the point was worth, and a card at the end
  function paper(c,t,s){
    const x=Art.c,[W,Hh]=Art.size(),k=Math.min(1,W/390),F=(q,z)=>`400 ${Math.round(q*k*z)}px "Passion One","Arial Narrow",sans-serif`,z=W>700?1.35:1.12,ink='#10264a';x.save();x.textBaseline='alphabetic';x.lineJoin='round';
    const word=(q,X,Y,size,col,al='left',lw=6)=>{x.font=F(size,z);x.textAlign=al;x.lineWidth=lw*k*z;x.strokeStyle=ink;x.strokeText(q,X,Y);x.fillStyle=col;x.fillText(q,X,Y)};
    if(s.stamp)Cine.stamp(x,W,Hh,...s.stamp);
    const u=t-c.len;if(c.won&&u>0){const cs=[Art.v.trim,'#fff',Art.v.you.a,'#ff8f7a'];for(let i=0;i<54;i++){const r=Math.abs(Math.sin(i*12.9)*43758.5)%1,q=Math.abs(Math.sin(i*78.2)*24634.6)%1,y=(-.35*q+u*(.24+.22*r))*Hh*1.2;x.save();x.translate(r*W+Math.sin(u*3+i)*9,y);x.rotate(i+u*4);x.fillStyle=cs[i%4];x.fillRect(-4,-2.5,8,5);x.restore()}}
    const m=12*k*z;word(c.title,m,m+20*k*z,24,'#e6f034');word(c.names,m,m+44*k*z,18,'#ffffff','left',5);
    const e=Math.max(0,Math.min(1,(u-c.dance.len+.35)/.35));if(e>0){x.globalAlpha=e;const y=Hh-24*k*z;x.fillStyle='rgba(13,24,54,.62)';x.fillRect(0,Hh-96*k*z,W,96*k*z);word(c.result,W/2,y-34*k*z,30,'#ffffff','center',0.01);word(H.site,W/2,y,17,'#e6f034','center',0.01)}
    else word('Swing Theory Tennis',W-m,Hh-m,17,'#ffffff','right',5);x.restore()
  }
  /* ---- saving it ---- */
  const kind=()=>{const M=window.MediaRecorder;if(!M?.isTypeSupported)return M?'':null;return['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>M.isTypeSupported(t))??null},can=()=>kind()!=null&&!!HTMLCanvasElement.prototype.captureStream;
  let ctx=null,film2=null;
  function startRec(){
    try{const gl=H.gl(),e=v=>Math.max(2,Math.round(v/2)*2),k=Math.min(1,1280/Math.max(gl.width,gl.height));film2=document.createElement('canvas');film2.width=e(gl.width*k);film2.height=e(gl.height*k);ctx=film2.getContext('2d',{alpha:false});film2.setAttribute('aria-hidden','true');film2.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';document.body.append(film2);film();
      const st=film2.captureStream(30),au=Snd.tap();au?.getAudioTracks().forEach(q=>st.addTrack(q));const type=kind(),r=new MediaRecorder(st,{...(type?{mimeType:type}:{}),videoBitsPerSecond:7e6,audioBitsPerSecond:128e3}),B=[],me=on;
      r.ondataavailable=q=>{if(q.data?.size)B.push(q.data)};const cv0=film2;r.onstop=()=>{cv0.remove();st.getVideoTracks().forEach(q=>q.stop());if(r.drop||on!==me)return;const t=(r.mimeType||type||'video/mp4').split(';')[0];me.blob=new Blob(B,{type:t});if(me.blob.size<2e3)me.blob=null,me.fail=1;H.show()};r.onerror=()=>{r.drop=1;me.fail=1;me.rec=null;H.show()};r.start(1000);on.rec=r}
    catch(q){console.warn('no video',q);on.rec=null;on.fail=1;H.show()}
  }
  const film=()=>{try{ctx.drawImage(H.gl(),0,0,film2.width,film2.height);ctx.drawImage(H.cv(),0,0,film2.width,film2.height)}catch{}};
  function stopRec(drop){const r=on?.rec;if(!r)return;on.rec=null;if(drop)r.drop=1;try{r.state!=='inactive'&&r.stop()}catch{}}
  const fname=()=>`swing-theory-${on.clip.won?'winner':'point'}.${/webm/.test(on.blob.type)?'webm':'mp4'}`;
  // on a phone the share sheet has Save Video and Messages in it. On a computer it goes to Downloads
  async function save(){
    if(!on)return play('last',true);if(!on.blob){if(on.fail||!can())return;on.want=true;H.show();return}
    const f=new File([on.blob],fname(),{type:on.blob.type}),me=on;
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});me.say='Done';H.show();return}catch(e){if(e?.name==='AbortError')return}}
    const u=URL.createObjectURL(on.blob);if(/iPhone|iPad/.test(navigator.userAgent))return H.video(u);const a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);on.say='Saved to your downloads';H.show();
  }
  // a video can't be made while the page is hidden, so it starts over
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&on?.rec)stopRec(true);else if(!document.hidden&&on&&!on.blob&&!on.rec&&!on.fail&&on.t>0)play('same',on.want)});
  // the dance they really did, once it starts
  const dance=d=>{if(last&&!on)last.dance=d};
  return{dance,begin,fresh,see,poof,end,has,two,play,stop,save,tick,can,get on(){return on},get last(){return last},get best(){return best},len:()=>on?full(on.clip):0,
    state:()=>!on?null:{ready:!!on.blob,making:!!on.rec||!on.blob&&!on.fail&&can()&&!on.over,fail:!!on.fail||!can(),pct:Math.min(99,Math.round(100*on.t/full(on.clip))),over:!!on.over,want:on.want,say:on.say,best:on.clip===best}};
}
