/* ---------- what's free, and what the full game costs. The server runs this file too ----------
   Free on the website: today's tiebreak, friends' challenges and the lessons. Free in the app: all that and the first rival, Lobbo.
   Anybody who gets the app by March 11, 2027 is a founding player and keeps the whole game for good. After that it's one payment.
   web, ios and android come from settings.json. As long as web says "all", nothing on the website is locked */
const Gate=(()=>{
const G={price:'$1.99',until:20270311,untilSay:'March 11',after:'March 12',end:Date.UTC(2027,2,12,12),web:/*WEB*/'all',ios:/*IOS*/'',android:/*ANDROID*/''};
// which part of the full game this is, or nothing if it's free. own: has the full game. app: inside the phone app
G.part=(mode,old,{own,app})=>own?'':mode==='set'?app&&(old?.riv||'lobbo')==='lobbo'?'':'career':mode==='cup'?'cups':mode==='drill'||mode==='clutch'?'drills':'';
return G})();
if(typeof module!=='undefined')module.exports=Gate;
