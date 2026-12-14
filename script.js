'use strict';
const $ = s => document.querySelector(s);
const W = 1200, H = 1500, GREEN = '#06402b', RED = '#c8102e', GOLD = '#c9a24a';
const DESIGS=['অধ্যক্ষ','উপাধ্যক্ষ','অধ্যাপক','সহযোগী অধ্যাপক','সহকারী অধ্যাপক','প্রভাষক','বিভাগীয় প্রধান','শিক্ষক পরিষদের সম্পাদক','শিক্ষক পরিষদের সভাপতি'];
const HONS=['পদার্থবিদ্যা','রসায়ন','গণিত','উদ্ভিদবিদ্যা','প্রাণিবিদ্যা','সমাজবিজ্ঞান','অর্থনীতি','রাষ্ট্রবিজ্ঞান','বাংলা','ইংরেজি','ইতিহাস','দর্শন','ইসলামের ইতিহাস ও সংস্কৃতি','হিসাববিজ্ঞান','ব্যবস্থাপনা'];
const DEPTS=[{label:'এইচ.এস.সি',items:['বিজ্ঞান','মানবিক','ব্যবসায় শিক্ষা'].map(g=>[g,`এইচ.এস.সি (${g})`])},
 {label:'স্নাতক (পাস)',items:['বি.এ.','বি.এস.এস.','বি.বি.এস.','বি.এস.সি.'].map(g=>[g+' (পাস)',g+' (পাস)'])},
 {label:'স্নাতক (সম্মান) বিভাগ',items:HONS.map(d=>[d,d+' বিভাগ'])}];
const TDEPTS=HONS.map(d=>d+' বিভাগ');
const FIELDS = {
  teacher:[['name','পূর্ণ নাম / Full name'],['desig','পদবি / Designation',DESIGS],['dept','বিভাগ / Department',TDEPTS]],
  student:[['name','পূর্ণ নাম / Full name'],['dept','বিভাগ / Department',DEPTS],['session','শিক্ষাবর্ষ / Session'],['roll','রোল (ঐচ্ছিক)']],
  officer:[['name','পূর্ণ নাম / Full name'],['desig','পদবি / Designation'],['dept','দপ্তর / Office']],
  employee:[['name','পূর্ণ নাম / Full name'],['desig','পদবি / Designation'],['dept','বিভাগ / Section']]
};
const TPL = ['ক্লাসিক','আধুনিক','১৯৭১','প্রিমিয়াম','পোর্ট্রেট'];
const BGS = ['#ffffff','#0b6b43','#f2d9dd','#e8dcc0'];
const DEF_GREET = 'মহান বিজয় দিবসের আন্তরিক শুভেচ্ছা।';
const S = {tpl:0, cat:'teacher', vals:{}, img:null, zoom:1, ox:0, oy:0, bg:BGS[0], fs:1, ty:0, align:'center', greet:DEF_GREET};
const logo = new Image(); logo.src = (document.querySelector('.brand img')||{}).src || 'assets/logo.png'; logo.onload = () => draw();
const cv = $('#card'), ctx = cv.getContext('2d');

const THEMES=[
 {n:'সবুজ',g:'#043222',g2:'#0b6b43',gd:'#021f17',sun:'#c8102e',band:'#c8102e',gold:'#c9a24a',mem:'#f7f3e8',soft:'#e8f3ec',sd:'#7a1f1f',pg:'#f4f1e8'},
 {n:'লাল',g:'#6b0d1d',g2:'#a3132c',gd:'#3a0610',sun:'#f3d98b',band:'#e8b341',gold:'#e8c46a',mem:'#fbefe0',soft:'#fbe3e0',sd:'#5a0f18',pg:'#f7efe6'},
 {n:'নীল',g:'#0d2a4d',g2:'#1d4f8c',gd:'#071a30',sun:'#c8102e',band:'#c8102e',gold:'#d9b45a',mem:'#f4f1e8',soft:'#e3ecf7',sd:'#2a3f66',pg:'#eef1f6'},
 {n:'কালো',g:'#161616',g2:'#2b2b2b',gd:'#0a0a0a',sun:'#c8102e',band:'#d4aa50',gold:'#d4aa50',mem:'#d4aa50',soft:'#ececec',sd:'#222222',pg:'#efede8'},
 {n:'টিল',g:'#073b3a',g2:'#0f6b66',gd:'#041f1f',sun:'#c8102e',band:'#c8102e',gold:'#e0b85c',mem:'#f4f1e8',soft:'#e1f1ef',sd:'#1f4d4a',pg:'#eff3f1'}];
let P=THEMES[0];
/* ---------- artwork helpers ---------- */
function flag(c, x, y, w){ const h = w*0.6; c.fillStyle='#006a4e'; c.fillRect(x,y,w,h);
  c.fillStyle='#c8102e'; c.beginPath(); c.arc(x+w*0.45,y+h/2,h*0.3,0,7); c.fill();
  c.strokeStyle='#fff'; c.lineWidth=4; c.strokeRect(x,y,w,h); c.fillStyle='#555'; c.fillRect(x-8,y-10,8,h*2.4); }
function memorial(c, cx, by, h, col){ c.fillStyle=col;
  const w = h*0.16; c.fillRect(cx-h*0.5,by-h*0.04,h,h*0.04);                         // base
  [[-0.34,-0.12],[-0.17,-0.06],[0,0],[0.17,0.06],[0.34,0.12]].forEach(([d,l],i)=>{      // folded panels
    const top = h*(i===2?1:i%2?0.7:0.55); c.beginPath(); c.moveTo(cx+d*h-w/2,by-h*0.04);
    c.lineTo(cx+d*h*0.55,by-top); c.lineTo(cx+d*h+w/2,by-h*0.04); c.fill(); }); }
function sun(c, x, y, r){ c.fillStyle=P.sun; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
function rr(c,x,y,w,h,r){ c.beginPath(); c.roundRect ? c.roundRect(x,y,w,h,r) : c.rect(x,y,w,h); }
function fit(c, t, maxW, size, weight, fam){ let s=size; do{ c.font=`${weight} ${s}px ${fam}`; s-=2; }while(c.measureText(t).width>maxW && s>20); }
function wrap(c, t, maxW){ const out=[]; let line=''; t.split(/\s+/).forEach(w=>{ const n=line?line+' '+w:w;
  if(c.measureText(n).width>maxW&&line){out.push(line);line=w}else line=n }); if(line)out.push(line); return out; }
function photo(c, cx, cy, d, ring){ if(S.noPhoto) return;
  c.save(); c.beginPath(); c.arc(cx,cy,d/2,0,7); c.clip(); c.fillStyle=S.bg; c.fillRect(cx-d/2,cy-d/2,d,d);
  if(S.img){ const im=S.img, sc=Math.max(d/im.width,d/im.height)*S.zoom, w=im.width*sc, h=im.height*sc;
    c.drawImage(im, cx-w/2+S.ox*(w-d)/2, cy-h/2+S.oy*(h-d)/2, w, h); }
  
  c.restore(); c.lineWidth=ring.w; c.strokeStyle=ring.c; c.beginPath(); c.arc(cx,cy,d/2+ring.w/2,0,7); c.stroke(); }
function identity(c, y, col, sub, base=50, limit=1440){
  const f=S.fs*(S.noPhoto?1.25:1), v=S.vals, x=100, maxW=1000, al=S.align, ax = al==='center'?x+maxW/2: al==='left'?x:x+maxW, ph=!S.exporting; c.textAlign=al;
  const roll=v.roll&&('রোল: '+v.roll), ses=v.session&&('সেশন: '+v.session);
  let L = S.cat==='student'
    ? [[v.dept?'শিক্ষার্থী, '+v.dept:'শিক্ষার্থী, বিভাগ',!v.dept],[[ses||'সেশন',roll].filter(Boolean).join(' · '),!v.session]]
    : [[v.desig||'পদবি',!v.desig],[v.dept||(S.cat==='officer'?'দপ্তর':S.cat==='employee'?'বিভাগ / শাখা':'বিভাগ'),!v.dept]];
  L=L.filter(l=>ph||!l[1]);
  y += S.ty-(S.noPhoto?100:0); const end=y+4+L.length*40*f+50*f; if(end>limit) y-=end-limit;
  const nm=v.name||'আপনার নাম'; c.globalAlpha=v.name?1:.5; c.fillStyle=col; fit(c, nm, maxW, base*f, 800, "'Noto Serif Bengali'"); c.fillText(nm, ax, y);
  y += 4; L.forEach(([t,isP])=>{ y+=40*f; c.globalAlpha=isP?.5:1; fit(c,t,maxW,30*f,500,"'Hind Siliguri'"); c.fillStyle=sub; c.fillText(t,ax,y); });
  c.globalAlpha=1; y += 50*f; c.fillStyle=col; fit(c,'দিনাজপুর সরকারি কলেজ',maxW,30*f,700,"'Noto Serif Bengali'"); c.fillText('দিনাজপুর সরকারি কলেজ',ax,y); }
function heading(c, y, col, size=92, al='center', x=W/2){ c.textAlign=al; c.fillStyle=col; fit(c,'মহান বিজয় দিবস ২০২৬',1000,size,800,"'Noto Serif Bengali'"); c.fillText('মহান বিজয় দিবস ২০২৬',x,y);
  c.font=`700 46px 'Hind Siliguri'`; c.fillText('১৬ ডিসেম্বর ২০২৬',x,y+62); }
function greeting(c, y, col, maxW=980, x=W/2){ c.textAlign='center'; c.fillStyle=col; let L,sz=48;
  for(;sz>=30;sz-=4){ c.font=`500 ${sz}px 'Hind Siliguri'`; L=wrap(c,S.greet,maxW); if(L.length<=3)break; }
  for(;sz>24&&L.some(l=>c.measureText(l).width>maxW);sz-=2){ c.font=`500 ${sz}px 'Hind Siliguri'`; }
  L.slice(0,3).forEach((l,i)=>c.fillText(l,x,y+i*(sz+16))); }
function topLogo(c, y=100, d=120){ if(!logo.complete)return; c.fillStyle='#fff'; c.beginPath(); c.arc(W/2,y,d/2+7,0,7); c.fill(); c.drawImage(logo,W/2-d/2,y-d/2,d,d); }
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function rule(c,y,col){ c.fillStyle=col; c.fillRect(200,y,330,3); c.fillRect(670,y,330,3); c.save(); c.translate(W/2,y+1.5); c.rotate(Math.PI/4); c.fillRect(-9,-9,18,18); c.restore(); }

/* ---------- five templates (colours come from the chosen theme P) ---------- */
const T = [
 c=>{ c.fillStyle=P.g; c.fillRect(0,0,W,H); sun(c,W/2,420,210); memorial(c,W/2,560,340,P.mem); flag(c,70,70,200);
   heading(c,745,'#fff',96); greeting(c,895,P.soft);
   c.fillStyle='#fff'; rr(c,60,1050,W-120,420,36); c.fill(); photo(c,W/2,1150,190,{c:P.gold,w:10}); identity(c,1315,P.g,'#355',50,1450); topLogo(c); },
 c=>{ c.fillStyle='#fff'; c.fillRect(0,0,W,H); c.fillStyle=P.g2; c.beginPath(); c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,760);c.lineTo(0,980);c.fill();
   c.fillStyle=P.band; c.beginPath(); c.moveTo(0,980);c.lineTo(W,760);c.lineTo(W,830);c.lineTo(0,1050);c.fill();
   c.fillStyle='#ffffff14'; for(let i=0;i<4;i++){c.beginPath();c.arc(1000,340,150+i*70,0,7);c.fill();}
   sun(c,950,330,130); memorial(c,950,460,300,P.mem==='#d4aa50'?P.mem:'#fff'); flag(c,110,70,190);
   c.textAlign='left'; c.fillStyle='#fff'; c.font="800 96px 'Noto Serif Bengali'"; c.fillText('মহান বিজয়',110,330); c.fillText('দিবস ২০২৬',110,440); c.font="700 46px 'Hind Siliguri'"; c.fillText('১৬ ডিসেম্বর ২০২৬',110,510);
   greeting(c,620,'#fff',900); photo(c,W/2,1160,190,{c:P.g2,w:12}); identity(c,1325,P.g2,'#333',50,1470); topLogo(c); },
 c=>{ c.fillStyle='#e8dcc0'; c.fillRect(0,0,W,H); seed=7; for(let i=0;i<5000;i++){c.fillStyle=`rgba(90,60,20,${rnd()*.08})`;c.fillRect(rnd()*W,rnd()*H,2,2)}
   const v=c.createRadialGradient(W/2,H/2,500,W/2,H/2,1000); v.addColorStop(0,'#0000'); v.addColorStop(1,'#5b3a1e55'); c.fillStyle=v; c.fillRect(0,0,W,H);
   c.strokeStyle='#5b3a1e'; c.lineWidth=6; c.strokeRect(40,40,W-80,H-80); c.lineWidth=2; c.strokeRect(58,58,W-116,H-116);
   heading(c,330,'#2b1b10',90); c.fillStyle='#b9886c55'; c.fillRect(100,450,W-200,330); c.fillStyle=P.sd; c.beginPath(); c.arc(W/2,610,120,0,7); c.fill();
   memorial(c,W/2,770,270,'#2b1b10'); flag(c,130,480,150); greeting(c,870,'#4a3220',900);
   photo(c,W/2,1110,180,{c:'#5b3a1e',w:9}); if(!S.noPhoto){ c.fillStyle='#8a6a3a22'; c.beginPath(); c.arc(W/2,1110,90,0,7); c.fill(); }
   identity(c,1275,'#2b1b10','#4a3220',46,1415); topLogo(c,122,110); },
 c=>{ const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,P.g); g.addColorStop(1,P.gd); c.fillStyle=g; c.fillRect(0,0,W,H);
   c.strokeStyle=P.gold; c.lineWidth=5; c.strokeRect(36,36,W-72,H-72); c.lineWidth=1.5; c.strokeRect(52,52,W-104,H-104);
   heading(c,330,P.gold,92); rule(c,425,P.gold); sun(c,W/2,610,130); c.globalAlpha=.92; memorial(c,W/2,730,280,P.gold); c.globalAlpha=1; flag(c,110,520,170);
   greeting(c,830,'#f3ead0',900); rule(c,985,P.gold);
   photo(c,W/2,1110,180,{c:P.gold,w:9}); identity(c,1275,'#f3ead0','#d9e2dc',46,1415); topLogo(c,125,110); },
 c=>{ c.fillStyle=P.pg; c.fillRect(0,0,W,H); const g=c.createLinearGradient(0,0,0,980); g.addColorStop(0,P.g2); g.addColorStop(1,P.g); c.fillStyle=g; c.fillRect(0,0,W,980);
   heading(c,310,'#fff',92); greeting(c,455,P.soft,950); sun(c,W/2,745,115); memorial(c,W/2,825,220,P.mem); flag(c,90,700,160);
   c.fillStyle=P.band; c.fillRect(0,980,W,10); photo(c,W/2,985,290,{c:'#fff',w:14}); if(!S.noPhoto){ c.strokeStyle=P.band; c.lineWidth=4; c.beginPath(); c.arc(W/2,985,159,0,7); c.stroke(); }
   identity(c,1230,P.g,'#355',54,1420); c.fillStyle=P.g; c.fillRect(0,1440,W,60); sun(c,W/2,1470,22); topLogo(c); }
];

/* ---------- render ---------- */
let pending=false, tt; function thumbs(){ document.querySelectorAll('#tpls canvas').forEach((cn,i)=>render(cn.getContext('2d'),i)); }
function render(c,i=S.tpl){ const cw=c.canvas; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cw.width,cw.height); const k=cw.width/W; c.setTransform(k,0,0,k,0,0); c.textBaseline='alphabetic'; c.imageSmoothingQuality='high'; T[i](c); }
function draw(){ if(pending)return; pending=true; requestAnimationFrame(()=>{ pending=false; render(ctx); clearTimeout(tt); tt=setTimeout(thumbs,250); }); }
function fonts(){ return Promise.all(["700 46px 'Hind Siliguri'","800 40px 'Noto Serif Bengali'","500 40px 'Noto Serif Bengali'","500 40px 'Hind Siliguri'","600 40px 'Hind Siliguri'"].map(f=>document.fonts.load(f,'অআকখ০১২৩৪৫৬৭৮৯'))); }

/* ---------- UI wiring ---------- */
function buildFields(){ const box=$('#fields'); box.innerHTML='';
  FIELDS[S.cat].forEach(([k,l,opts])=>{ const lb=document.createElement('label'); lb.textContent=l; let i;
    if(opts){ i=document.createElement('select'); i.innerHTML='<option value="">বাছাই করুন</option>'+opts.map(o=>typeof o==='string'?`<option>${o}</option>`:`<optgroup label="${o.label}">${o.items.map(([t,v])=>`<option value="${v}">${t}</option>`).join('')}</optgroup>`).join(''); i.value=S.vals[k]||''; i.addEventListener('change',()=>{S.vals[k]=i.value; draw()}); }
    else { i=document.createElement('input'); i.maxLength=80; i.value=S.vals[k]||''; i.autocomplete='off'; i.addEventListener('input',()=>{S.vals[k]=i.value; draw()}); }
    lb.append(i); box.append(lb); }); }
TPL.forEach((n,i)=>{ const b=document.createElement('button'); b.innerHTML='<canvas width="96" height="120"></canvas><span>'+n+'</span>'; b.setAttribute('aria-pressed',i===0);
  b.onclick=()=>{ S.tpl=i; [...$('#tpls').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i)); draw(); }; $('#tpls').append(b); });
THEMES.forEach((t,i)=>{ const b=document.createElement('button'); b.type='button'; b.style.background=`linear-gradient(135deg,${t.g} 52%,${t.gold} 52%)`; b.setAttribute('aria-label','রঙের থিম: '+t.n); b.title=t.n; b.setAttribute('aria-pressed',i===0);
  b.onclick=()=>{ P=THEMES[i]; [...$('#themes').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i)); draw(); }; $('#themes').append(b); });
BGS.forEach((c,i)=>{ const b=document.createElement('button'); b.style.background=c; b.setAttribute('aria-label','পটভূমি '+(i+1)); b.setAttribute('aria-pressed',i===0);
  b.onclick=()=>{ S.bg=c; [...$('#swatches').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i)); draw(); }; $('#swatches').append(b); });
$('#cat').onchange=e=>{ S.cat=e.target.value; delete S.vals.desig; delete S.vals.dept; buildFields(); draw(); };
document.querySelectorAll('#cats button').forEach(b=>b.onclick=()=>{ $('#cat').value=S.cat=b.dataset.cat; delete S.vals.desig; delete S.vals.dept; buildFields(); draw(); location.hash='#studio'; });
[['zoom','zoom'],['offx','ox'],['offy','oy'],['fsize','fs'],['ty','ty'],['align','align']].forEach(([id,k])=>
  $('#'+id).addEventListener('input',e=>{ S[k]= id==='align'?e.target.value:parseFloat(e.target.value); draw(); }));
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
function cnt(){ $('#cnt').textContent=bn(S.greet.length)+'/'+bn(220); }
const GREETS=[['আন্তরিক শুভেচ্ছা','মহান বিজয় দিবসের আন্তরিক শুভেচ্ছা।'],['শহীদদের প্রতি শ্রদ্ধা','বিজয়ের এই মহান দিনে সকল শহীদ ও মুক্তিযোদ্ধার প্রতি জানাই গভীর শ্রদ্ধা।'],['লাল-সবুজের পতাকা','লাল-সবুজের পতাকা উড়ুক সগৌরবে। সবাইকে বিজয় দিবসের শুভেচ্ছা।'],['আত্মত্যাগের বিজয়','শহীদদের আত্মত্যাগেই আমাদের বিজয়। বিজয় দিবসের শুভেচ্ছা সবাইকে।'],['বিজয় অমর হোক','স্বাধীন বাংলাদেশের বিজয় অমর হোক। সবার জন্য শুভকামনা।']];
GREETS.forEach(([l,g])=>{ const b=document.createElement('button'); b.type='button'; b.textContent=l; b.onclick=()=>{ $('#greet').value=S.greet=g; cnt(); draw(); }; $('#chips').append(b); });
$('#greet').addEventListener('input',e=>{ S.greet=e.target.value; cnt(); draw(); });
function photoUI(){ ['photo','zoom','offx','offy'].forEach(i=>$('#'+i).disabled=!!S.noPhoto); $('#swatches').style.opacity=S.noPhoto?.4:1; }
$('#nophoto').onchange=e=>{ S.noPhoto=e.target.checked; photoUI(); draw(); };
$('#photo').onchange=e=>{ const f=e.target.files[0]; if(!f)return;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)) return say('শুধু JPG, PNG বা WebP ছবি দেওয়া যাবে।');
  if(f.size>5*1024*1024) return say('ছবি ৫ MB-এর বেশি হতে পারবে না।');
  const url=URL.createObjectURL(f), im=new Image(); im.onload=()=>{ S.img=im; URL.revokeObjectURL(url); say('ছবি যুক্ত হয়েছে।',true); draw(); };
  im.onerror=()=>say('ছবিটি পড়া যায়নি, অন্য ছবি চেষ্টা করুন।'); im.src=url; };
function say(t,ok){ const m=$('#msg'); m.textContent=t; m.className='msg'+(ok?' ok':''); }
$('#reset').onclick=()=>{ Object.assign(S,{vals:{},img:null,zoom:1,ox:0,oy:0,bg:BGS[0],fs:1,ty:0,align:'center',greet:DEF_GREET});
  ['zoom','offx','offy','fsize','ty'].forEach(i=>$('#'+i).value={zoom:1,offx:0,offy:0,fsize:1,ty:0}[i]); $('#align').value='center'; $('#greet').value=DEF_GREET; $('#photo').value=''; [...$('#swatches').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===0)); S.noPhoto=true; $('#nophoto').checked=true; photoUI(); P=THEMES[0]; [...$('#themes').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===0)); buildFields(); say(''); cnt(); draw(); };
$('#prev').onclick=()=>cv.scrollIntoView({behavior:'smooth',block:'center'});
$('#dl').onclick=async()=>{ const need={name:'পূর্ণ নাম',desig:'পদবি',dept:'বিভাগ',session:'শিক্ষাবর্ষ'};
  const miss=FIELDS[S.cat].filter(([k])=>k!=='roll'&&!(S.vals[k]||'').trim()).map(([k])=>need[k]);
  if(miss.length) return say('ডাউনলোডের আগে দিন: '+miss.join(', ')+'।');
  if(!S.img&&!S.noPhoto) return say('ছবি আপলোড করুন, অথবা "ছবি ছাড়া" বাছাই করুন।');
  await fonts(); S.exporting=true; render(ctx);
  cv.toBlob(b=>{ if(!b) return say('ছবি তৈরি করা যায়নি, আবার চেষ্টা করুন।'); countDownload();
    const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), url=URL.createObjectURL(b);
    if(ios){ $('#saveImg').src=url; $('#saveDlg').showModal(); window._blob=b; return say('ছবিটি চেপে ধরে "Add to Photos" দিন।',true); }
    const a=document.createElement('a'); a.href=url; a.download='DGC-Victory-Card-2026.png'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),8000); say('কার্ড ডাউনলোড হয়েছে।',true); },'image/png'); S.exporting=false; draw(); };
$('#saveClose').onclick=()=>$('#saveDlg').close();
$('#saveShare').onclick=async()=>{ try{ const f=new File([window._blob],'DGC-Victory-Card-2026.png',{type:'image/png'}); if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f]}); else say('ছবিটি চেপে ধরে সেভ করুন।'); }catch(e){} };
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');}));
$('#menuBtn').onclick=e=>{ const o=$('#nav').classList.toggle('open'); e.target.setAttribute('aria-expanded',o); };

/* hero artwork */
function hero(){ const c=$('#heroArt').getContext('2d'); const g=c.createLinearGradient(0,0,0,660); g.addColorStop(0,'#0b6b43'); g.addColorStop(1,'#032b1c'); c.fillStyle=g; c.fillRect(0,0,640,660);
  sun(c,320,320,200); memorial(c,320,600,420,'#f7f3e8'); flag(c,40,50,190); c.fillStyle='#fff'; c.textAlign='center'; c.font="800 40px 'Noto Serif Bengali'"; c.fillText('১৬ ডিসেম্বর',320,640); }

hero(); buildFields(); $('#greet').value=DEF_GREET; S.noPhoto=true; photoUI(); cnt(); hero(); fonts().then(()=>{draw();hero();}); draw();
const CONTACT_EMAIL='physicsdgc2020@gmail.com'; // এখানে কলেজের যাচাইকৃত ইমেইল দিন
if(CONTACT_EMAIL){const a=$('#mail');a.href='mailto:'+CONTACT_EMAIL;a.textContent=CONTACT_EMAIL;$('#mailRow').hidden=false;}

/* ---------- ভিজিটর ও ডাউনলোড গণনা ---------- */
const CNT_NS='dgc-victory-card-2026';            // নিজের মতো একটি অনন্য নাম দিন
const CNT_API='https://abacus.jasoncameron.dev';
async function cntCall(action,key){ try{ const r=await fetch(`${CNT_API}/${action}/${CNT_NS}/${key}`); if(r.status===404) return 0; if(!r.ok) return null; const j=await r.json(); return typeof j.value==='number'?j.value:null; }catch(e){ return null; } }
function cntShow(id,v){ $(id).textContent = v==null ? '—' : bn(v); }
async function countDownload(){ const v=await cntCall('hit','downloads'); if(v!=null) cntShow('#dCount',v); }
(async()=>{ let seen=false; try{ seen=localStorage.getItem('dgc_visited')==='1'; }catch(e){}
  const v=await cntCall(seen?'get':'hit','visits');
  if(!seen&&v!=null){ try{ localStorage.setItem('dgc_visited','1'); }catch(e){} }
  cntShow('#vCount',v); cntShow('#dCount',await cntCall('get','downloads')); })();
