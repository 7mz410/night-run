(()=>{
'use strict';
const $=s=>document.querySelector(s);
const VW=384,VH=224,TS=16,GRAV=.32,JUMP=-6.05,SPEED=1.7;
const cv=$('#game'),g=cv.getContext('2d');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const px=(q,x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h);};
function hash(x,y,k){let h=(x*374761393+y*668265263+k*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function noise(q,X,Y,W,H,cols,n,k){for(let i=0;i<n;i++)px(q,X+Math.floor(hash(X+i,Y,k+i)*W),Y+Math.floor(hash(Y+i,X,k*7+i)*H),1,1,cols[i%cols.length]);}
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
let AC=null;
function beep(f,d=.08,type='square',v=.03){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(v,AC.currentTime);gn.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(gn);gn.connect(AC.destination);o.start();o.stop(AC.currentTime+d+.02);}catch(e){}}

/* ============ PIXEL FONT 5x7 ============ */
const FONT={A:'01110 10001 10001 11111 10001 10001 10001',B:'11110 10001 10001 11110 10001 10001 11110',C:'01110 10001 10000 10000 10000 10001 01110',D:'11110 10001 10001 10001 10001 10001 11110',E:'11111 10000 10000 11110 10000 10000 11111',F:'11111 10000 10000 11110 10000 10000 10000',G:'01110 10001 10000 10111 10001 10001 01111',H:'10001 10001 10001 11111 10001 10001 10001',I:'01110 00100 00100 00100 00100 00100 01110',J:'00111 00010 00010 00010 00010 10010 01100',K:'10001 10010 10100 11000 10100 10010 10001',L:'10000 10000 10000 10000 10000 10000 11111',M:'10001 11011 10101 10101 10001 10001 10001',N:'10001 10001 11001 10101 10011 10001 10001',O:'01110 10001 10001 10001 10001 10001 01110',P:'11110 10001 10001 11110 10000 10000 10000',Q:'01110 10001 10001 10001 10101 10010 01101',R:'11110 10001 10001 11110 10100 10010 10001',S:'01111 10000 10000 01110 00001 00001 11110',T:'11111 00100 00100 00100 00100 00100 00100',U:'10001 10001 10001 10001 10001 10001 01110',V:'10001 10001 10001 10001 10001 01010 00100',W:'10001 10001 10001 10101 10101 10101 01010',X:'10001 10001 01010 00100 01010 10001 10001',Y:'10001 10001 01010 00100 00100 00100 00100',Z:'11111 00001 00010 00100 01000 10000 11111',
'0':'01110 10001 10011 10101 11001 10001 01110','1':'00100 01100 00100 00100 00100 00100 01110','2':'01110 10001 00001 00010 00100 01000 11111','3':'11110 00001 00001 01110 00001 00001 11110','4':'00010 00110 01010 10010 11111 00010 00010','5':'11111 10000 11110 00001 00001 10001 01110','6':'00110 01000 10000 11110 10001 10001 01110','7':'11111 00001 00010 00100 01000 01000 01000','8':'01110 10001 10001 01110 10001 10001 01110','9':'01110 10001 10001 01111 00001 00010 01100',
':':'00000 00100 00100 00000 00100 00100 00000','/':'00001 00010 00010 00100 01000 01000 10000','!':'00100 00100 00100 00100 00100 00000 00100','-':'00000 00000 00000 11111 00000 00000 00000','.':'00000 00000 00000 00000 00000 00000 00100',"'":'00100 00100 01000 00000 00000 00000 00000','+':'00000 00100 00100 11111 00100 00100 00000',' ':'00000 00000 00000 00000 00000 00000 00000'};
for(const k in FONT)FONT[k]=FONT[k].split(' ');
const textW=(s,sc=1)=>norm(s).length*6*sc-sc;
function text(q,s,x,y,col='#fff',sc=1,sh=true){s=norm(s);if(sh)text(q,s,x+sc,y+sc,'#000',sc,false);q.fillStyle=col;
 for(let i=0;i<s.length;i++){const gl=FONT[s[i]];if(!gl)continue;for(let r=0;r<7;r++)for(let c=0;c<5;c++)if(gl[r][c]==='1')q.fillRect(x+i*6*sc+c*sc,y+r*sc,sc,sc);}}

/* ============ SPRITES ============ */
function outline(c){const q=c.getContext('2d'),d=q.getImageData(0,0,c.width,c.height),a=d.data,W=c.width,H=c.height,al=new Uint8Array(W*H);
 for(let i=0;i<W*H;i++)al[i]=a[i*4+3]>0?1:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(al[i])continue;
  if((x>0&&al[i-1])||(x<W-1&&al[i+1])||(y>0&&al[i-W])||(y<H-1&&al[i+W])){a[i*4]=11;a[i*4+1]=10;a[i*4+2]=18;a[i*4+3]=255;}}
 q.putImageData(d,0,0);}
const FIG={};
function fig(kind,st,f){const k=kind+'|'+st+'|'+f;if(FIG[k])return FIG[k];
 const W=kind==='dog'?26:kind==='drone'?22:20,H=kind==='dog'?18:kind==='drone'?14:kind==='boss'?30:28;
 const c=mk(W,H),q=c.getContext('2d'),r=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x+2,y+2,w,h);};
 if(kind==='player')figPlayer(r,st,f);else if(kind==='dog')figDog(r,f);else if(kind==='drone')figDrone(r,f);else if(kind==='boss')figBoss(r,st,f);else figCop(r,kind,st,f);
 outline(c);return FIG[k]=c;}
function figPlayer(r,st,f){
 const H='#e8384f',HD='#a52438',SK='#c98b5e',PA='#34448a',PD='#26336a',SH='#f1f1f1',BP='#2f8f5f',BL='#5fcf8f';
 if(st==='crouch'){r(1,13,3,6,BP);r(4,10,8,8,H);r(5,9,6,1,H);r(4,11,1,6,HD);r(8,12,4,4,SK);r(10,13,1,1,'#111');r(4,18,8,3,H);r(3,21,5,1,PA);r(9,21,5,1,PA);r(2,22,5,2,SH);r(9,22,5,2,SH);return;}
 r(4,1,8,8,H);r(5,0,6,1,H);r(4,2,1,6,HD);r(8,3,4,5,SK);r(7,2,1,6,HD);r(10,4,1,2,'#111');r(11,7,1,1,'#a06a44');
 r(1,9,3,7,BP);r(1,9,3,1,BL);
 r(4,9,8,7,H);r(6,13,5,1,HD);r(4,9,1,7,HD);
 if(st==='run'){if(f%2===0){r(3,16,3,5,PA);r(1,21,4,2,SH);r(9,16,3,5,PD);r(10,21,4,2,SH);}else{r(6,16,3,6,PA);r(5,22,4,2,SH);r(8,16,3,4,PD);r(8,20,4,2,SH);}}
 else if(st==='jump'){r(5,16,3,4,PA);r(4,20,4,2,SH);r(9,15,3,4,PD);r(10,19,4,2,SH);}
 else if(st==='climb'){const o=f%2?2:0;r(5,16,3,6-o,PA);r(4,22-o,4,2,SH);r(9,16,3,4+o,PD);r(9,20+o,4,2,SH);}
 else{r(5,16,3,6,PA);r(4,22,4,2,SH);r(8,16,3,6,PD);r(8,22,4,2,SH);}
 if(st==='spray'){r(9,10,6,2,HD);r(14,10,2,2,SK);r(15,7,2,5,'#c8c8d0');r(15,6,2,1,'#ff3fa4');}
 else if(st==='climb'){r(3,4+(f%2?2:0),2,6,HD);r(11,4+(f%2?0:2),2,6,HD);}
 else if(st==='run'){const a=f%2===0;r(a?9:5,10,3,5,HD);r(a?10:5,15,2,2,SK);}
 else if(st==='jump'){r(9,8,3,5,HD);r(10,7,2,2,SK);}
 else{r(6,10,3,6,HD);r(6,16,3,1,SK);}
}
function figBoss(r,st,f){
 const SK='#a8704a',FUR='#f2e6f0',FD='#cbb8c8',SU='#6a1a8a',PA='#4a1060',GO='#ffd319';
 r(1,2,15,1,'#4a1460');r(4,-1,9,3,'#7a2a9a');r(4,1,9,1,GO);r(12,-2,2,3,'#ff3fa4');
 r(5,3,7,6,SK);r(5,4,7,2,'#111');r(6,4,1,1,'#fff');r(7,6,4,1,'#2a1a10');r(9,7,1,1,GO);
 r(2,9,12,8,FUR);r(1,9,14,2,'#fff');r(2,11,1,6,FD);r(13,11,1,6,FD);r(7,10,2,7,SU);r(6,10,4,1,GO);r(7,11,2,1,GO);r(7,12,2,2,GO);r(2,16,12,1,FD);
 if(st==='walk'&&f%2===0){r(4,17,3,5,PA);r(3,22,4,2,'#f1f1f1');r(9,17,3,5,PA);r(9,22,4,2,'#f1f1f1');}
 else{r(5,17,3,5,PA);r(4,22,4,2,'#f1f1f1');r(8,17,3,5,PA);r(8,22,4,2,'#f1f1f1');}
 r(4,23,4,1,GO);r(8,23,4,1,GO);
 if(st==='spray'){r(11,10,5,2,FUR);r(15,10,2,2,SK);r(16,6,2,6,'#c8c8d0');r(16,5,2,1,'#7cff4f');}
 else if(st==='stun'){r(0,4,2,6,FUR);r(14,4,2,6,FUR);}
 else{r(13,12,1,11,GO);r(12,11,3,1,GO);r(12,12,2,2,SK);}
}
function figCop(r,kind,st,f){
 const P={cop:{sh:'#2f55c9',sd:'#1f3a8f',pa:'#1a2560',cap:'#1a2560',sk:'#d9a27a'},guard:{sh:'#ff7b1c',sd:'#c75a10',pa:'#2a2a2a',cap:'#2a2a2a',sk:'#b98663'},secu:{sh:'#3a3a46',sd:'#24242c',pa:'#18181e',cap:'#111',sk:'#8d5a3b'}}[kind];
 r(4,0,8,3,P.cap);r(9,3,4,1,'#0b0a12');if(kind==='cop')r(7,1,2,1,'#ffd319');
 r(5,3,7,6,P.sk);r(10,5,1,1,'#111');r(5,3,1,6,'#00000040');
 r(4,9,8,7,P.sh);r(4,9,1,7,P.sd);
 if(kind==='cop')r(6,11,2,2,'#ffd319');if(kind==='guard'){r(4,12,8,1,'#f4f46a');r(4,14,8,1,'#f4f46a');}if(kind==='secu')r(4,10,2,3,'#ffd319');
 r(4,15,8,1,'#0b0a12');
 if(st==='stun'){r(3,6,2,5,P.sd);r(11,6,2,5,P.sd);}else{r(8,11,5,2,P.sd);r(13,10,3,3,'#55555f');r(15,11,1,1,'#fff6b0');}
 if(st==='walk'&&f%2===0){r(4,16,3,6,P.pa);r(3,22,4,2,'#0b0a12');r(9,16,3,6,P.pa);r(9,22,4,2,'#0b0a12');}
 else{r(5,16,3,6,P.pa);r(4,22,4,2,'#0b0a12');r(8,16,3,6,P.pa);r(8,22,4,2,'#0b0a12');}
}
function figDog(r,f){const B='#6b4a2e',D='#4a321e';r(0,3,3,2,B);r(3,4,13,6,B);r(3,9,13,1,D);r(14,1,6,6,B);r(15,0,2,2,D);r(19,4,3,3,B);r(21,4,1,1,'#111');r(17,2,1,1,'#111');r(14,7,3,1,'#c33');
 if(f%2===0){r(4,10,2,4,D);r(13,10,2,4,D);r(7,10,2,3,B);r(11,10,2,3,B);}else{r(5,10,2,3,B);r(12,10,2,3,B);r(3,10,2,4,D);r(14,10,2,4,D);}}
function figDrone(r,f){r(5,4,8,4,'#5a5f6a');r(6,4,6,1,'#8a909c');r(1,3,16,1,'#3a3e46');if(f%2){r(0,2,5,1,'#c8ccd4');r(13,2,5,1,'#c8ccd4');}else{r(1,2,3,1,'#c8ccd4');r(14,2,3,1,'#c8ccd4');}r(8,8,2,1,'#ff4757');r(7,8,1,2,'#3a3e46');r(10,8,1,2,'#3a3e46');}

/* ============ GRAFFITI PIECE ============ */
const PALS=[['#ff3fa4','#ffd319','#3a1450'],['#2de2e6','#9b5cff','#14304a'],['#7cff4f','#2de2e6','#163a20'],['#ffd319','#ff7b1c','#4a1a10'],['#9b5cff','#ff3fa4','#1d1440'],['#ff7b1c','#ffd319','#2a1a40']];
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function dilate(m,W,H){const o=new Uint8Array(m.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(m[i]||(x>0&&m[i-1])||(x<W-1&&m[i+1])||(y>0&&m[i-W])||(y<H-1&&m[i+W])||(x>0&&y>0&&m[i-W-1])||(x<W-1&&y<H-1&&m[i+W+1])||(x>0&&y<H-1&&m[i+W-1])||(x<W-1&&y>0&&m[i-W+1]))o[i]=1;}return o;}
function piecePiece(txt,W,H,pal,seed){
 const c=mk(W,H),q=c.getContext('2d'),R=rng(seed*7919+13);
 let ch=[...norm(txt)].filter(k=>FONT[k]&&k!==' ');if(!ch.length)ch=['D','E','M','A'];
 let s=3;const tw=n=>n*6*s-s;while(s>1&&(tw(ch.length)>W-10||7*s>H-14))s--;
 while(tw(ch.length)>W-4&&ch.length>1)ch.pop();
 const mask=new Uint8Array(W*H),ox=Math.floor((W-tw(ch.length))/2),oy=Math.floor((H-7*s)/2)-1;
 ch.forEach((k,i)=>{const gl=FONT[k],dy=((i+seed)%2?-1:1)*Math.max(1,Math.round(s*.6)),rot=(R()-.5)*.6;
  for(let r=0;r<7;r++)for(let col=0;col<5;col++)if(gl[r][col]==='1')for(let a=0;a<s;a++)for(let b=0;b<s;b++){const x=ox+i*6*s+col*s+a+Math.round((r-3)*rot),y=oy+dy+r*s+b;if(x>=0&&y>=0&&x<W&&y<H)mask[y*W+x]=1;}});
 const bg=new Uint8Array(W*H);
 for(let k=0;k<7;k++){const cx=W*(.12+.76*R()),cy=H/2+(R()-.5)*H*.3,rx=8+R()*W*.16,ry=6+R()*H*.22;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<1)bg[y*W+x]=1;}}
 const out=dilate(mask,W,H),out2=dilate(out,W,H);
 const d=q.createImageData(W,H),A=d.data,set=(i,col,al=255)=>{A[i*4]=col[0];A[i*4+1]=col[1];A[i*4+2]=col[2];A[i*4+3]=al;};
 const C0=hex(pal[0]),C1=hex(pal[1]),C2=hex(pal[2]),BK=[11,10,18],WH=[255,255,255];
 for(let i=0;i<W*H;i++){if(bg[i])set(i,C2,235);}
 for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0;if(x>=2&&y>=2&&out[(y-2)*W+x-2])set(i,[0,0,0],170);}
 for(let i=0;i<W*H;i++)if(out2[i]&&!out[i])set(i,WH);
 for(let i=0;i<W*H;i++)if(out[i])set(i,BK);
 const top=oy-s,band=7*s+2*s;
 for(let i=0;i<W*H;i++)if(mask[i]){const y=(i/W)|0,t=(y-top)/band;set(i,t<.45?C0:(t<.55?WH:C1));}
 for(let i=0;i<W*H;i++)if(mask[i]){const x=i%W,y=(i/W)|0;if(y>0&&!mask[i-W]&&x>0&&!mask[i-1])set(i,WH);}
 for(let x=0;x<W;x++)for(let y=H-2;y>=0;y--){const i=y*W+x;if(mask[i]&&!mask[i+W]&&R()<.16){const L=2+Math.floor(R()*6);for(let k=1;k<=L&&y+k<H;k++)set((y+k)*W+x,C1);if(y+L+1<H)set((y+L+1)*W+x,BK);break;}}
 for(let k=0;k<2;k++){const x=4+Math.floor(R()*(W-8)),y=2+Math.floor(R()*(H-6));for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(x+a>=0&&x+a<W&&y+b>=0&&y+b<H)set((y+b)*W+x+a,WH);}
 for(let k=0;k<40;k++){const x=Math.floor(R()*W),y=Math.floor(R()*H),i=y*W+x;if(!A[i*4+3])set(i,R()<.5?C0:C1,200);}
 q.putImageData(d,0,0);return c;}


const STY={
 tag:{name:'TAG',info:'Rapide · 200 pts',t:70,paint:.11,pts:200},
 throw:{name:'THROW-UP',info:'Moyen · 400 pts',t:125,paint:.16,pts:400},
 block:{name:'BLOCK LETTERS',info:'Long · 650 pts',t:195,paint:.2,pts:650},
 piece:{name:'PIÈCE COULEUR',info:'Long · 500 pts',t:160,paint:.18,pts:500}
};
const mix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t));
function dil4(m,W,H){const o=new Uint8Array(m.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(m[i]||(x>0&&m[i-1])||(x<W-1&&m[i+1])||(y>0&&m[i-W])||(y<H-1&&m[i+W]))o[i]=1;}return o;}
function shift(m,W,H,dx,dy){const o=new Uint8Array(m.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m[y*W+x]){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H)o[ny*W+nx]=1;}return o;}
function glyphMask(k,s,W,H,x0,y0,slant){const m=new Uint8Array(W*H),gl=FONT[k];
 for(let r=0;r<7;r++)for(let col=0;col<5;col++)if(gl[r][col]==='1')for(let a=0;a<s;a++)for(let b=0;b<s;b++){const yy=r*s+b,x=x0+col*s+a+Math.round((7*s-yy)*slant),y=y0+yy;if(x>=0&&y>=0&&x<W&&y<H)m[y*W+x]=1;}return m;}
const GFONT={tag:"'PermanentMarker','Comic Sans MS',cursive",throw:"'TitanOne','Arial Rounded MT Bold','Arial Black',sans-serif",block:"'ArchivoBlack','Arial Black',Impact,sans-serif"};
function lettersMasks(chars,W,H,font,size,o){
 const R=o.R,c=mk(W,H),q=c.getContext('2d');q.font=`${size}px ${font}`;
 const ws=chars.map(k=>q.measureText(k).width),ov=o.overlap*size;
 const total=ws.reduce((a,b)=>a+b,0)-ov*(chars.length-1),sx=Math.min(o.maxSx||1,(W-o.margin)/total);
 let x=(W-total*sx)/2;const masks=[];
 chars.forEach((k,i)=>{q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);
  const cx=x+ws[i]*sx/2,cy=H/2+(o.bounce?((i+o.seed)%2?-o.bounce:o.bounce):0)+(R()-.5)*(o.jit||0);
  q.translate(cx,cy);q.rotate((R()-.5)*2*(o.rot||0)*Math.PI/180);if(o.skew)q.transform(1,0,-o.skew,1,0,0);q.scale(sx,o.sy||1);
  q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';q.fillText(k,0,0);
  const a=q.getImageData(0,0,W,H).data,m=new Uint8Array(W*H);for(let j=0;j<W*H;j++)m[j]=a[j*4+3]>115?1:0;masks.push(m);x+=(ws[i]-ov)*sx;});
 let y0=H,y1=-1;masks.forEach(m=>{for(let j=0;j<W*H;j++)if(m[j]){const y=(j/W)|0;if(y<y0)y0=y;if(y>y1)y1=y;}});
 const dy=Math.round((H-(y1-y0+1))/2-y0+(o.dy||0));
 return dy?masks.map(m=>shift(m,W,H,0,dy)):masks;}
function styledPiece(style,ch,W,H,pal,seed){
 const c=mk(W,H),q=c.getContext('2d'),R=rng(seed*7919+29),N=W*H;
 const d=q.createImageData(W,H),A=d.data,set=(i,col,al=255)=>{A[i*4]=col[0];A[i*4+1]=col[1];A[i*4+2]=col[2];A[i*4+3]=al;};
 const C0=hex(pal[0]),C1=hex(pal[1]),C2=hex(pal[2]),BK=[12,10,16],WH=[255,255,255];
 const union=ms=>{const u=new Uint8Array(N);ms.forEach(m=>{for(let j=0;j<N;j++)if(m[j])u[j]=1;});return u;};
 const mist=(m,col,n,r)=>{for(let k=0;k<n;k++){const j=Math.floor(R()*N);if(!m[j])continue;const x=j%W+Math.round((R()-.5)*r*2),y=((j/W)|0)+Math.round((R()-.5)*r*2);if(x>=0&&y>=0&&x<W&&y<H&&!A[(y*W+x)*4+3])set(y*W+x,col,60+Math.floor(R()*70));}};
 const drips=(m,col,p,maxL)=>{for(let x=0;x<W;x++)for(let y=H-2;y>=0;y--){const j=y*W+x;if(m[j]&&!m[j+W]){if(R()<p){const L=2+Math.floor(R()*maxL);for(let k=1;k<=L&&y+k<H;k++)set((y+k)*W+x,col);if(y+L+1<H&&x+1<W){set((y+L+1)*W+x,col);}}break;}}};
 if(style==='tag'){
  const ms=lettersMasks(ch,W,H,GFONT.tag,Math.round(H*.62),{R,seed,overlap:.16,margin:12,rot:5,skew:.18,bounce:1,jit:2,maxSx:1.05,dy:-4});
  const m=union(ms);let x0=W,x1=0,yb=0;for(let j=0;j<N;j++)if(m[j]){const x=j%W,y=(j/W)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);yb=Math.max(yb,y);}
  const sw=mk(W,H),sq=sw.getContext('2d');sq.strokeStyle='#fff';sq.lineWidth=1.6;sq.lineCap='round';sq.beginPath();sq.moveTo(x0-2,yb+4);sq.quadraticCurveTo((x0+x1)/2,yb+7,x1+3,yb+1);sq.lineTo(x1-1,yb);sq.stroke();
  const sa=sq.getImageData(0,0,W,H).data;for(let j=0;j<N;j++)if(sa[j*4+3]>100)m[j]=1;
  const sh=shift(m,W,H,1,1);for(let j=0;j<N;j++)if(sh[j])set(j,BK,190);
  for(let j=0;j<N;j++)if(m[j])set(j,C0);
  drips(m,C0,.05,5);mist(m,C0,70,2);
 }else if(style==='throw'){
  const ms=lettersMasks(ch,W,H,GFONT.throw,Math.round(H*.86),{R,seed,overlap:.17,margin:12,rot:7,bounce:2,jit:1,maxSx:1.12,sy:1});
  const all=union(ms),o1=dilate(all,W,H),o2=dilate(o1,W,H),o3=dilate(o2,W,H);
  const chrome=seed%2===1,fill=chrome?[214,220,230]:C0,fillD=chrome?[150,158,172]:mix(C0,[0,0,0],.3),ring=chrome?C0:C1;
  mist(o3,BK,260,3);
  for(let j=0;j<N;j++)if(o3[j])set(j,ring);
  for(let j=0;j<N;j++)if(o2[j])set(j,BK);
  let y0=H,y1=0;for(let j=0;j<N;j++)if(all[j]){const y=(j/W)|0;y0=Math.min(y0,y);y1=Math.max(y1,y);}
  ms.forEach((m,li)=>{const ol=dilate(dilate(m,W,H),W,H);for(let j=0;j<N;j++)if(ol[j]&&!m[j])set(j,BK);
   for(let j=0;j<N;j++)if(m[j]){const x=j%W,y=(j/W)|0,t=(y-y0)/Math.max(1,y1-y0);let col=t<.55?fill:mix(fill,fillD,(t-.55)/.45);
    set(j,col);}
   for(let j=0;j<N;j++)if(m[j]){const x=j%W,y=(j/W)|0;if(y<y0+(y1-y0)*.5&&x>0&&y>0&&!m[j-W]&&m[j+W])set(j+W,WH);}
   let bx=W,by=H;for(let j=0;j<N;j++)if(m[j]){const x=j%W,y=(j/W)|0;if(x+y<bx+by){bx=x;by=y;}}
   for(const [a,b] of [[3,3],[4,3],[3,4],[6,3]]){const x=bx+a,y=by+b;if(x<W&&y<H&&m[y*W+x])set(y*W+x,WH);}});
  drips(o2,BK,.05,6);drips(all,fill,.03,4);
 }else if(style==='block'){
  const dep=Math.max(3,Math.round(H*.09));
  const ms=lettersMasks(ch,W-dep,H-dep,GFONT.block,Math.round(H*.7),{R,seed,overlap:-.02,margin:10,maxSx:.95,sy:1.05});
  const face=new Uint8Array(N);ms.forEach(m=>{for(let j=0;j<(W-dep)*(H-dep);j++)if(m[j]){const x=j%(W-dep),y=(j/(W-dep))|0;face[y*W+x]=1;}});
  const ext=new Array(dep+1);const extAll=new Uint8Array(N);for(let k=dep;k>=1;k--){ext[k]=shift(face,W,H,k,k);for(let j=0;j<N;j++)if(ext[k][j])extAll[j]=1;}
  const body=union([face,extAll]),out=dilate(body,W,H),out2=dilate(out,W,H),sh=shift(out2,W,H,2,2);
  for(let j=0;j<N;j++)if(sh[j])set(j,[0,0,0],110);
  for(let j=0;j<N;j++)if(out2[j])set(j,C2);
  for(let j=0;j<N;j++)if(out[j])set(j,BK);
  const e0=mix(C1,[0,0,0],.35),e1=mix(C1,[0,0,0],.62);
  for(let k=dep;k>=1;k--){const col=mix(e0,e1,(k-1)/Math.max(1,dep-1));for(let j=0;j<N;j++)if(ext[k][j])set(j,col);}
  for(let j=0;j<N;j++)if(extAll[j]&&!face[j]){const x=j%W,y=(j/W)|0;if(x>0&&y>0&&face[j-W-1]&&!face[j-1]&&!face[j-W])set(j,mix(C1,[0,0,0],.15));}
  const fo=dilate(face,W,H);for(let j=0;j<N;j++)if(fo[j]&&!face[j]&&extAll[j])set(j,BK);
  let y0=H,y1=0;for(let j=0;j<N;j++)if(face[j]){const y=(j/W)|0;y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const mid=y0+(y1-y0)*.55;
  for(let j=0;j<N;j++)if(face[j]){const x=j%W,y=(j/W)|0,dd=y-mid;let col;
   if(dd<-1)col=C0;else if(dd>1)col=C1;else col=((x+y)%2)?C0:C1;
   set(j,col);}
  for(let j=0;j<N;j++)if(face[j]){const y=(j/W)|0;if(y>0&&!face[j-W]&&face[j+W])set(j+W,mix(C0,WH,.7));}
  for(let j=0;j<N;j++)if(face[j]){const x=j%W,y=(j/W)|0;if(x>0&&!face[j-1]&&face[j+1]&&y<mid)set(j+1,mix(C0,WH,.45));}
  for(let k=0;k<3;k++){const x=2+Math.floor(R()*(W-4)),y=2+Math.floor(R()*(H-4));if(!A[(y*W+x)*4+3])for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])set((y+b)*W+x+a,WH);}
 }
 q.putImageData(d,0,0);return c;}

function makePiece(txt,W,H,pal,seed,style){
 style=style||'piece';if(style==='piece')return piecePiece(txt,W,H,pal,seed);
 let ch=[...norm(txt)].filter(k=>/[A-Z0-9]/.test(k));if(!ch.length)ch=['D','E','M','A'];
 return styledPiece(style,ch,W,H,pal,seed);}

/* ============ LEVELS ============ */
const LEVELS=[
 {id:'canal',name:'LE CANAL',short:'CANAL',quartier:'Molenbeek · quai du canal',stars:1,map:[118,166],theme:'canal',w:96,time:130,
  desc:"23h. Les quais du canal, les péniches qui dorment et le long mur du quai. Attention : un faux pas et c'est le plongeon.",
  obj:"3 murs à peindre · saute de péniche en péniche · un spot en hauteur",
  build(B,F){B.ground(0,22);B.water(23,28);B.ground(29,52);B.water(53,58);B.ground(59,95);B.quaywall(0,95,8);B.malterie(62,3,16);B.deck(32,62,2);B.pillar(34);B.pillar(60);
   B.lamp(4);B.lamp(31);B.lamp(66);B.lamp(86);B.barge(24,27);B.barge(54,57);
   B.spot(8,9);B.hide(3,'bush');B.can(5,11);B.enemy('cop',18,F,10,22);
   B.can(25,11);B.spot(38,9);B.enemy('cop',46,F,30,52);B.hide(30,'dumpster');B.can(48,11);
   B.can(55,11);B.ladder(65,8,11);B.plat(66,74,8);B.spot(67,5);B.can(72,7);B.enemy('guard',80,F,60,86);B.hide(62,'dumpster');
   B.hide(86,'bush');B.can(89,11);B.exit(92);}},
 {id:'manneken',name:'MANNEKEN-PIS',short:'MANNEKEN-PIS',quartier:'Centre · rue de l\'Étuve',stars:2,map:[204,126],theme:'street',w:104,time:155,
  desc:"Minuit dans le centre. Les façades à pignons, les escaliers de secours, et le petit bonhomme le plus célèbre de la ville qui t'observe. Un maître-chien patrouille.",
  obj:"3 murs à taguer · utilise l'escalier de secours · le chien est plus rapide que toi : grimpe !",
  build(B,F){B.ground(0,103);B.lamp(2);B.lamp(26);B.lamp(58);B.lamp(90);
   B.facade(8,22,5);B.spot(12,9);B.hide(4,'dumpster');B.can(2,11);B.enemy('cop',20,F,6,30);
   B.block(24,10,27,11);B.can(25,9);
   B.facade(28,50,0);B.ladder(31,8,11);B.plat(31,47,8);B.ladder(46,4,7);B.plat(33,47,4);B.spot(38,1);B.can(34,3);
   B.enemy('cop',40,8,33,45);B.enemy('dog',36,F,30,60);
   B.block(52,10,53,11);B.can(52,9);B.hide(56,'dumpster');
   B.facade(62,80,4);B.spot(70,9);B.enemy('cop',74,F,62,86);B.hide(64,'shadow');B.can(77,11);
   B.block(84,10,85,11);B.plat(86,90,8);B.can(88,7);B.hide(92,'bush');B.mpis(95);B.exit(100);}},
 {id:'aerschot',name:"RUE D'AERSCHOT",short:"RUE D'AERSCHOT",quartier:'Schaerbeek · Gare du Nord',stars:2,map:[248,80],theme:'depot',w:110,time:175,rain:true,puddles:[[22,24],[63,65],[88,90]],
  desc:"Le long talus du chemin de fer derrière la Gare du Nord, les wagons garés sur les voies. Au bout de la rue, la maison tape-à-l'œil du proxénète du quartier : ce soir, tu signes sa façade. S'il t'attrape, il te bloque et te repeint de la tête aux pieds.",
  obj:"3 wagons + 2 tags sur la maison du proxénète · PLUIE : le sol glisse, attention aux flaques · le proxénète court plus vite que toi : cache-toi",
  build(B,F){B.ground(0,109);B.lamp(4);B.lamp(46);B.lamp(80);
   B.wagon(10,12);B.spot(13,9);B.hide(5,'dumpster');B.can(3,11);B.can(17,8);B.enemy('guard',18,F,8,24);
   B.gantry(25,36,6);B.ladder(26,6,11);B.plat(25,36,6);B.can(32,5);
   B.wagon(30,12);B.spot(34,9);B.enemy('cop',42,F,28,46);B.hide(44,'bush');
   B.block(48,10,50,11);B.block(51,9,54,11);B.can(52,8);
   B.wagon(58,12);B.spot(62,9);B.enemy('cop',70,F,57,75);B.hide(73,'dumpster');
   B.wire(78,79);B.can(84,11);
   // la maison du proxénète
   B.house(90,2,16);B.spot(91,9);B.plat(99,105,7);B.ladder(105,7,11);B.spot(99,4);B.can(101,6);
   B.hide(86,'dumpster');B.hide(102,'shadow');
   B.enemy('boss',98,F,82,106);
   B.exit(107);}},
 {id:'rueneuve',name:'RUE NEUVE',short:'RUE NEUVE',quartier:'Centre · la rue commerçante',stars:3,map:[272,140],theme:'rueneuve',w:120,time:180,crew:true,demo:true,can2:86,
  desc:"2h du matin. Les rideaux de fer de la rue Neuve sont baissés : la plus longue toile de Bruxelles. Cette nuit tu n'es pas seul : cinq graffeurs du crew te rejoignent pour retourner toute la rue.",
  obj:"4 tags pour toi · 2 pièces demandent la BOMBE CYAN cachée plus loin · une MANIFESTATION remonte la rue : elle te ralentit mais te cache · ton crew peint 5 rideaux, protège-le",
  build(B,F){B.ground(0,119);B.facade(0,119,2);B.stib(1);B.stib(117);B.lamp(3);B.lamp(33);B.lamp(63);B.lamp(93);
   const N=['DISQUES','MODE','FRITURE','SHOES','CINEMA','TELE','JOUETS','SPORT','BIJOUX','LIBRAIRIE','PHARMA'];
   for(let k=0;k<11;k++)B.shop(6+k*10,8,N[k]);
   const CREW=[['KASE','#2de2e6'],['ZEMO','#ffd319'],['RIKA','#7cff4f'],['SPOK','#ff7b1c'],['NOVA','#b46cff']];
   B.spot(7,9);
   B.crewSpot(17,...CREW[0]);
   B.ladder(25,6,11);B.plat(25,34,6);B.spot(27,3);B.can(32,5);
   B.crewSpot(37,...CREW[1]);
   B.spot2(47,9);
   B.crewSpot(57,...CREW[2]);
   B.ladder(65,6,11);B.plat(65,74,6);B.spot2(67,3);B.can(72,5);
   B.crewSpot(77,...CREW[3]);
   B.crewSpot(97,...CREW[4]);
   B.hide(14,'shadow');B.hide(44,'dumpster');B.hide(62,'shadow');B.hide(84,'dumpster');B.hide(104,'shadow');
   B.can(12,11);B.can(52,11);B.can(90,11);B.can(108,11);
   B.enemy('cop',22,F,4,40);B.enemy('dog',50,F,42,64);B.enemy('secu',80,F,68,100);B.enemy('cop',104,F,90,114);
   B.exit(116);}},
 {id:'metro',name:'LE MÉTRO',short:'MÉTRO',quartier:'Station De Brouckère',stars:3,map:[286,112],theme:'metro',w:100,time:150,trains:[71,81],
  desc:"1h du matin, dernière rame partie. La station est à toi : la rame garée à quai, les carrelages, la mezzanine. Les agents de sécurité et leur chien font la ronde.",
  obj:"3 spots : la rame, la mezzanine, le mur de la station · TRAVAUX : le passage du bas est bloqué, monte sur la mezzanine · TRAVERSE LES VOIES entre deux rames, guette les feux",
  build(B,F){B.ground(0,99);B.ceiling(0,99);B.tiles(0,99);
   B.hide(3,'box');B.can(8,11);B.block(13,11,13,11);B.block(16,11,16,11);B.enemy('secu',20,F,4,26);B.hide(23,'box');
   B.block(27,10,28,11);B.metrotrain(30,20);B.spot(36,9);B.can(40,7);B.enemy('cop',47,F,29,53);
   B.hide(52,'shadow');B.ladder(55,6,11);B.plat(56,70,6);B.spot(58,3);B.hide(66,'box',6);B.can(69,5);B.enemy('secu',64,6,56,70);
   B.barrier(62,8,63,11);B.spot(84,9);B.enemy('dog',92,F,83,97);B.can(90,11);B.exit(96);}},
 {id:'palais',name:'PALAIS DE JUSTICE',short:'PALAIS DE JUSTICE',quartier:'Marolles · place Poelaert',stars:4,map:[198,170],theme:'palais',w:62,h:46,time:210,blackout:true,keyBubble:[46,12],
  desc:"4h du matin. Le géant de pierre et ses échafaudages éternels. Une immense bâche couvre la façade, et tout là-haut le dôme domine Bruxelles. Un hélicoptère tourne au-dessus avec son projecteur.",
  obj:"3 tags sur la bâche · grimpe jusqu'au dôme et tague-le · COUPURES DE COURANT : tu ne verras plus qu'autour de toi · barrières de chantier à franchir · évite le projecteur de l'hélico",
  build(B,F){B.ground(0,61);B.start(2);B.elevator(0,20);B.obelisk(12,27);B.board(18,54,22,33);B.post(24,35,43);B.post(46,35,43);
   B.hide(6,'dumpster');B.can(3,43);B.enemy('cop',30,F,8,52);
   B.plat(2,16,39);B.ladder(10,39,43);B.can(4,38);
   B.ladder(15,34,38);B.plat(12,56,34);B.spot(22,31);B.spot(42,31);B.enemy('secu',36,34,20,50);B.hide(33,'box',34);B.can(28,33);
   B.plat(18,56,28);B.ladder(55,28,33);B.spot(31,25);B.barrier(38,26,38,27);B.barrier(30,32,30,33);B.hide(48,'box',28);B.can(44,27);
   B.drone(30,30,14,56);B.drone(40,22,18,56);
   // toit, tambour et dôme
   B.dome(25,1,23,13);B.drum(26,14,21,7);
   B.plat(14,58,21);B.ladder(19,21,27);B.barrier(41,19,42,20);B.can(22,20);B.hide(50,'box',21);B.enemy('secu',52,21,44,57);
   B.spot(34,18);
   B.plat(24,48,14);B.ladder(27,14,20);B.can(30,13);
   B.post(30,9,13);B.post(42,9,13);B.plat(30,42,8);B.ladder(41,8,13);B.can(36,7);
   B.spot(33,5);
   B.heli(10,3,0,61);
   B.ladder(57,21,43);B.can(58,43);B.lamp(58);B.exit(59);}},
 {id:'senne',hidden:true,name:'LA SENNE CACHÉE',short:'LA SENNE',quartier:'Sous les boulevards du centre',stars:4,map:[178,100],theme:'senne',w:90,time:160,
  desc:"Sous le boulevard Anspach coule une rivière que plus personne ne voit : la Senne, voûtée en 1871. Ta clé passe-partout ouvre une grille de service. Au bout des voûtes t'attend une bombe d'encre indélébile, la seule qui résiste au karcher.",
  obj:"4 pièces sur les voûtes de brique · saute par-dessus les canaux d'eau noire · gardes de service et leur chien · au bout : la BOMBE INDÉLÉBILE pour le combat final",
  build(B,F){B.ground(0,89);B.ceiling(0,89);B.vault(0,89);B.water(20,22);B.water(44,46);B.water(66,68);
   B.hide(6,'shadow');B.can(15,11);B.spot(9,9);
   B.enemy('secu',30,F,24,42);B.ladder(30,7,11);B.plat(30,38,7);B.spot(32,4);B.can(36,6);B.hide(40,'shadow');
   B.can(52,11);B.spot(54,9);B.enemy('dog',58,F,48,64);B.hide(62,'box');
   B.can(72,11);B.spot(76,9);B.enemy('secu',80,F,70,87);B.hide(83,'shadow');B.exit(87);}},
 {id:'atomium',name:"L'ATOMIUM",short:'ATOMIUM',quartier:'Heysel · le final',stars:5,map:[140,62],theme:'atomium',w:110,time:175,
  desc:"5h, le ciel commence à pâlir. Les palissades du Heysel au pied de l'Atomium. Le dernier spot, le plus surveillé : drones, chiens, sécurité. Signe la ville une dernière fois.",
  obj:"4 spots dont 2 en hauteur · 3 drones · c'est le final, garde tes bombes",
  build(B,F){B.ground(0,109);B.concrete(0,109,7);B.lamp(2);B.lamp(24);B.lamp(46);B.lamp(84);
   B.spot(9,9);B.enemy('secu',20,F,4,25);B.hide(3,'bush');B.can(6,11);
   B.block(26,10,28,11);B.can(27,9);B.ladder(31,6,11);B.plat(30,42,6);B.spot(34,3);B.can(40,5);B.drone(36,1,28,46);
   B.enemy('dog',50,F,30,58);B.enemy('cop',58,F,44,64);B.hide(46,'shadow');B.can(54,11);
   B.ladder(68,8,11);B.plat(68,80,8);B.ladder(79,3,7);B.plat(70,82,3);B.spot(72,0);B.enemy('secu',75,8,69,79);B.can(71,7);B.hide(62,'dumpster');
   B.spot(90,9);B.enemy('secu',98,F,84,104);B.enemy('dog',92,F,86,102);B.drone(92,4,82,104);B.hide(86,'dumpster');B.hide(100,'bush');B.can(88,11);B.can(96,11);
   B.drone(60,2,50,70);B.exit(106);}},
 {id:'effaceur',name:"L'EFFACEUR",short:"L'EFFACEUR",quartier:'Heysel · le lever du jour',stars:5,map:[96,34],theme:'atomium',w:46,time:240,boss:true,
  desc:"6h du matin. Tous tes murs sont signés… mais le chef de la brigade anti-graffiti débarque avec son camion et son karcher. Il veut tout effacer. Dernier combat de la nuit.",
  obj:"3 pièces géantes à peindre pendant qu'il les efface · PHASE 2 : son jet d'eau te fait glisser · PHASE 3 : aveugle-le 3 fois avec ton spray quand il SURCHAUFFE · puis finis ta dernière pièce et file",
  build(B,F){B.ground(0,45);B.concrete(0,45,7);B.truck(0);B.lamp(13);B.lamp(33);B.start(6);
   B.spot(8,9);B.spot(20,9);B.spot(32,9);
   B.ladder(16,7,11);B.plat(15,19,7);B.ladder(28,7,11);B.plat(27,31,7);B.can(17,6);B.can(29,6);B.can(6,11);B.can(40,11);B.hide(26,'shadow');
   B.exit(43);}}
];
const ET={cop:{w:10,h:22,sp:.55,ch:1.35,range:110},guard:{w:10,h:22,sp:.5,ch:1.3,range:100},secu:{w:10,h:22,sp:.6,ch:1.45,range:125},dog:{w:18,h:12,sp:.8,ch:2.05,range:80},boss:{w:12,h:22,sp:.55,ch:1.85,range:125},drone:{w:16,h:8,sp:.7,ch:.7,range:130}};
function mkEnemy(type,x,f,x0,x1){const t=ET[type];const e={type,...t,x:x*TS,y:type==='drone'?f*TS:f*TS-t.h,x0:x0*TS,x1:(x1+1)*TS,dir:-1,state:'patrol',timer:0,anim:0,lastX:0,pause:0,excl:0,alarm:0};e.sx=e.x;e.sy=e.y;return e;}

function buildLevel(i){
 const D=LEVELS[i],w=D.w,h=D.h||14,F=h-2,grid=[...Array(h)].map(()=>Array(w).fill('.'));
 const lv={i,def:D,w,h,g:grid,theme:D.theme,spots:[],hides:[],cans:[],enemies:[],deco:[],start:{x:2,f:F},exit:null};
 const B={
  ground(x0,x1){for(let x=x0;x<=x1;x++){grid[h-2][x]='#';grid[h-1][x]='#';}},
  plat(x0,x1,y,c='='){for(let x=x0;x<=x1;x++)grid[y][x]=c;},
  ladder(x,y0,y1){for(let y=y0;y<=y1;y++)grid[y][x]='H';},
  block(x0,y0,x1,y1){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)grid[y][x]='C';},
  wire(x0,x1,y=F-1){for(let x=x0;x<=x1;x++)grid[y][x]='x';},
  wagon(x,ww){lv.deco.push({t:'wagon',x,y:F-3,w:ww,h:3});B.plat(x,x+ww-1,F-3,'-');},
  facade(x0,x1,y0){lv.deco.push({t:'brick',x:x0,y:y0,w:x1-x0+1,h:F-y0});},
  concrete(x0,x1,y0){lv.deco.push({t:'concrete',x:x0,y:y0,w:x1-x0+1,h:F-y0});},
  deck(x0,x1,y1){lv.deco.push({t:'deck',x:x0,y:0,w:x1-x0+1,h:y1+1});},
  pillar(x){lv.deco.push({t:'pillar',x,y:4,w:2,h:F-4});},
  dome(x,y,w,h){lv.deco.push({t:'dome',x,y,w,h});},
  drum(x,y,w,h){lv.deco.push({t:'drum',x,y,w,h});},
  heli(x,y,x0,x1){const e=mkEnemy('drone',x,y,x0,x1);Object.assign(e,{heli:true,w:44,h:18,sp:.8,range:250,cone:.5});lv.enemies.push(e);},
  shop(x,w,name){lv.deco.push({t:'shop',x,y:3,w,h:F-3,name});},
  crewSpot(x,name,col){B.spot(x,9);lv.spots[lv.spots.length-1].crew={name,col};},
  vault(x0,x1){lv.deco.push({t:'vault',x:x0,y:0,w:x1-x0+1,h:F});},
  barrier(x0,y0,x1,y1){B.block(x0,y0,x1,y1);(lv.barriers=lv.barriers||[]).push([x0,y0,x1,y1]);},
  spot2(x,y){B.spot(x,y);lv.spots[lv.spots.length-1].need2=true;},
  truck(x){lv.deco.push({t:'truck',x,y:F-2,w:5,h:2});},
  quaywall(x0,x1,y0){lv.deco.push({t:'quaywall',x:x0,y:y0,w:x1-x0+1,h:F-y0});},
  malterie(x,y,w){lv.deco.push({t:'malterie',x,y,w,h:F-y});},
  stib(x){lv.deco.push({t:'stib',x,y:F-4,w:1,h:4});},
  obelisk(x,y){lv.deco.push({t:'obelisk',x,y,w:2,h:F-y});},
  elevator(x,y){lv.deco.push({t:'elevator',x,y,w:3,h:F-y});},
  house(x,y,w){lv.deco.push({t:'house',x,y,w,h:F-y});},
  board(x0,x1,y0,y1){lv.deco.push({t:'board',x:x0,y:y0,w:x1-x0+1,h:y1-y0+1});},
  post(x,y0,y1){lv.deco.push({t:'post',x,y:y0,w:1,h:y1-y0+1});},
  gantry(x0,x1,y){lv.deco.push({t:'gantry',x:x0,y,w:x1-x0+1,h:F-y});},
  lamp(x){lv.deco.push({t:'lamp',x,y:F-5,w:1,h:5});},
  water(x0,x1){for(let x=x0;x<=x1;x++){grid[h-2][x]='w';grid[h-1][x]='w';}},
  barge(x0,x1){lv.deco.push({t:'barge',x:x0,y:F,w:x1-x0+1,h:2});B.plat(x0,x1,F,'-');},
  ceiling(x0,x1){for(let x=x0;x<=x1;x++){grid[0][x]='#';grid[1][x]='#';}},
  tiles(x0,x1){lv.deco.push({t:'tiles',x:x0,y:2,w:x1-x0+1,h:F-2});},
  metrotrain(x,ww){lv.deco.push({t:'metrotrain',x,y:F-4,w:ww,h:4});B.plat(x,x+ww-1,F-4,'-');},
  mpis(x){lv.deco.push({t:'mpis',x,y:F-4,w:2,h:4});},
  spot(x,y){lv.spots.push({x:x*TS,y:y*TS,w:6*TS,h:3*TS,prog:0,done:false,piece:null});},
  hide(x,kind='dumpster',f=F){lv.hides.push({x:x*TS,y:(f-2)*TS,w:2*TS,h:2*TS,kind});},
  can(x,y){lv.cans.push({x:x*TS+4,y:y*TS+2,w:8,h:12,taken:-1});},
  enemy(type,x,f,x0,x1){lv.enemies.push(mkEnemy(type,x,f,x0,x1));},
  drone(x,y,x0,x1){lv.enemies.push(mkEnemy('drone',x,y,x0,x1));},
  start(x,f=F){lv.start={x,f};},
  exit(x,f=F){lv.exit={x:x*TS,y:(f-3)*TS,w:2*TS,h:3*TS};}
 };
 D.build(B,F);
 lv.spots.forEach((s,k)=>{s.piece=makePiece(s.crew?s.crew.name:G.blaze,s.w,s.h,PALS[(i*3+k)%PALS.length],i*10+k+1,s.crew?['tag','throw','block','piece'][k%4]:G.style);});
 lv.layer=drawLayer(lv);lv.par=makeParallax(lv.theme);
 return lv;}
const tile=(lv,x,y)=>(x<0||x>=lv.w)?'#':(y<0||y>=lv.h)?'.':lv.g[y][x];
const solid=c=>c==='#'||c==='C';

/* ============ ART : LAYER ============ */
const TBASE={palais:'billboard',atomium:'highway'};
const TH={canal:['#2a2836','#4a4658','#6a6680'],metro:['#2c2c36','#3c3c48','#e0b020'],depot:['#2b2320','#4b3f39','#6b5d55'],street:['#2e2824','#4a4038','#6a5a4c'],senne:['#1e1a18','#2e2824','#3e352c'],rueneuve:['#3a3f47','#5e636b','#8a8f96'],highway:['#3a3942','#6a6974','#8a8996'],billboard:['#2a2420','#4a3f36','#6a5c50']};
function drawLayer(lv){
 const L=mk(lv.w*TS,lv.h*TS),q=L.getContext('2d');
 const ord={vault:0,truck:4,quaywall:0,malterie:1,obelisk:1,elevator:1,stib:4,house:1,shop:1,dome:0,drum:0,concrete:0,brick:0,board:0,tiles:0,deck:1,pillar:2,post:2,wagon:3,gantry:3,metrotrain:3,barge:3,mpis:3,lamp:4};const tt=TBASE[lv.theme]||lv.theme;
 [...lv.deco].sort((a,b)=>ord[a.t]-ord[b.t]).forEach(d=>DECO[d.t](q,d,lv));
 for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++){const c=lv.g[y][x],X=x*TS,Y=y*TS;
  if(c==='w'){drawWater(q,X,Y,x,y,y===0||lv.g[y-1][x]!=='w');}
  else if(c==='#'&&tt==='metro'&&y<2){px(q,X,Y,16,16,'#17161f');px(q,X,Y,16,1,'#22212c');if(y===1){px(q,X,Y+14,16,2,'#2a2934');if(x%4===0)px(q,X+1,Y+12,14,2,'#fff7d0');}}
  else if(c==='#'){const C=TH[tt],top=y===0||lv.g[y-1][x]!=='#';px(q,X,Y,16,16,C[0]);noise(q,X,Y,16,16,[C[1]],6,x*7+y);
   if(top){px(q,X,Y,16,5,C[1]);px(q,X,Y,16,1,C[2]);
    if(tt==='metro'){px(q,X,Y,16,3,'#e0b020');for(let i=1;i<16;i+=3)px(q,X+i,Y+1,1,1,'#a07a10');}
    if(tt==='canal'){px(q,X,Y,16,2,'#7a7690');if(x%7===0){px(q,X+5,Y-5,6,5,'#1a1a22');px(q,X+5,Y-5,6,1,'#3a3a46');}}
    if(tt==='depot'){px(q,X,Y+1,16,1,'#8f9aaa');for(let i=0;i<16;i+=4)px(q,X+i+1,Y+3,2,2,'#5c3b26');}
    if(tt==='street'){px(q,X,Y,16,2,'#5b6670');for(let k=0;k<4;k++){px(q,X+k*4+((x+y)%2)*2,Y+2,3,3,k%2?'#5a4c40':'#4a4038');px(q,X+k*4,Y+5,1,3,'#2a2420');}}
    if(tt==='rueneuve'){for(let k=0;k<4;k++)px(q,X+k*4,Y,4,5,['#5e636b','#4e535b','#6e737b','#565b63'][(k+x*3)%4]);px(q,X,Y+5,16,1,'#2e3238');}
    if(tt==='highway'&&x%3===0)px(q,X+2,Y+2,10,1,'#c9a227');}}
  else if(c==='C'){const top=lv.g[y-1]&&lv.g[y-1][x]!=='C';
   if(tt==='depot'){const cols=['#a3362f','#2f6f8f','#c27a2a','#3f7a3a'],col=cols[Math.floor(x/3)%4];px(q,X,Y,16,16,col);for(let i=1;i<16;i+=3)px(q,X+i,Y,1,16,'rgba(0,0,0,.25)');if(top)px(q,X,Y,16,2,'rgba(255,255,255,.25)');}
   else if(tt==='highway'||tt==='metro'){px(q,X,Y+2,16,14,'#8a8996');px(q,X+2,Y,12,3,'#9d9caa');for(let i=0;i<16;i+=8)px(q,X+i,Y+5,4,3,'#c33b4b');px(q,X,Y+14,16,2,'#55545e');}
   else{px(q,X,Y,16,16,'#7a5530');px(q,X,Y,16,1,'#a4794a');px(q,X,Y+7,16,1,'#5a3d22');px(q,X,Y+15,16,1,'#4a321c');px(q,X,Y,1,16,'#5a3d22');px(q,X+15,Y,1,16,'#5a3d22');for(let i=0;i<14;i++)px(q,X+1+i,Y+1+Math.floor(i/2),1,1,'#5a3d22');}}
  else if(c==='='&&tt==='street'){px(q,X,Y,16,4,'#5b6670');px(q,X,Y,16,1,'#7a8590');px(q,X,Y-9,16,1,'#2b2b2b');for(let i=0;i<16;i+=3)px(q,X+i,Y-8,1,8,'#2b2b2b');px(q,X+7,Y-6,2,2,'#2b2b2b');}
  else if(c==='='){px(q,X,Y,16,3,'#7a8292');px(q,X,Y,16,1,'#b9c1d0');for(let i=0;i<16;i++)px(q,X+i,Y+3+(i%8<4?i%4:3-i%4),1,1,'#4a5060');px(q,X,Y+7,16,1,'#4a5060');}
  else if(c==='H'){px(q,X+2,Y,2,16,'#9aa2ae');px(q,X+12,Y,2,16,'#9aa2ae');px(q,X+2,Y+3,12,2,'#c0c6d0');px(q,X+2,Y+11,12,2,'#c0c6d0');px(q,X+2,Y,1,16,'#d0d6e0');}
  else if(c==='x'){px(q,X,Y+15,16,1,'#333');for(let k=0;k<2;k++){const cx=X+4+k*8,cy=Y+10;for(let a=0;a<16;a++){const an=a/16*Math.PI*2;px(q,Math.round(cx+Math.cos(an)*5),Math.round(cy+Math.sin(an)*5),1,1,'#9aa2ae');}}for(let i=0;i<16;i+=3)px(q,X+i,Y+5+(i%2)*9,1,1,'#e0e6f0');px(q,X+7,Y+3,2,13,'#4a3a2a');}
 }
 return L;}
const DECO={
 wagon(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,top=Y,bot=Y+H-7;
  px(q,X,top,W,bot-top,'#7d8999');px(q,X,top,W,3,'#b4bfcc');px(q,X,bot-4,W,4,'#5b6573');
  for(let i=X+8;i<X+W-12;i+=22){px(q,i,top+7,12,7,'#22314a');px(q,i,top+7,12,1,'#3e5679');}
  px(q,X,top+20,W,3,'#b33a48');for(let i=X+W/2-8;i<X+W/2+8;i+=8)px(q,i,top+4,1,bot-top-6,'#5b6573');
  const R=rng(d.x);for(let k=0;k<6;k++){const cols=['#2de2e655','#ff3fa455','#ffd31955','#ffffff44'];px(q,X+Math.floor(R()*(W-20)),top+26+Math.floor(R()*10),8+Math.floor(R()*14),2+Math.floor(R()*4),cols[k%4]);}
  px(q,X+4,bot,W-8,3,'#2a2a30');for(const wx of [X+10,X+26,X+W-40,X+W-24]){px(q,wx,bot+1,12,6,'#121212');px(q,wx+4,bot+3,4,2,'#666');}
  px(q,X-3,top+18,3,4,'#333');px(q,X+W,top+18,3,4,'#333');},
 brick(q,d,lv){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#3a211c');
  for(let r=0;r<H/4;r++){const off=(r%2)*4;for(let i=-8;i<W;i+=8){const bx=X+i+off,x0=Math.max(bx,X),x1=Math.min(bx+7,X+W);if(x1>x0)px(q,x0,Y+r*4,x1-x0,3,hash(i+d.x,r,3)>.5?'#7e3a2c':'#6a3022');}}
  if(d.y<=1){px(q,X-4,Y,W+8,6,'#2a1a16');px(q,X-4,Y,W+8,2,'#4a2c24');}
  for(let wx=X+16;wx<X+W-24;wx+=48)for(let wy=Y+12;wy<Y+H-40;wy+=40){const hit=lv.spots.some(s=>wx<s.x+s.w+4&&wx+24>s.x-4&&wy<s.y+s.h+4&&wy+28>s.y-4);if(hit)continue;
   const lit=hash(wx,wy,2)>.6;px(q,wx-2,wy-2,28,32,'#24130f');px(q,wx,wy,24,28,lit?'#e8b25a':'#1c1a33');if(lit)px(q,wx,wy,24,3,'#ffe0a0');px(q,wx+11,wy,2,28,'#24130f');px(q,wx,wy+13,24,2,'#24130f');px(q,wx-3,wy+28,30,3,'#5a5560');}
  px(q,X+W-6,Y,3,H,'#4a4a52');px(q,X+W-7,Y,1,H,'#6a6a72');},
 concrete(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#5d5c68');noise(q,X,Y,W,H,['#52515c','#6a6975','#4a4954'],W,9);
  for(let i=X;i<X+W;i+=32)px(q,i,Y,1,H,'#4a4954');px(q,X,Y+H-4,W,4,'#45444e');
  const R=rng(5);for(let k=0;k<W/40;k++){px(q,X+Math.floor(R()*W),Y+20+Math.floor(R()*40),6+Math.floor(R()*12),2,['#2de2e633','#ff3fa433','#ffffff22'][k%3]);}},
 deck(q,d){const X=d.x*TS,W=d.w*TS,H=d.h*TS;px(q,X,0,W,H,'#1c1a2a');px(q,X,H-10,W,10,'#2a2838');px(q,X,H-3,W,3,'#3a3848');for(let i=X;i<X+W;i+=24){px(q,i,H-10,3,10,'#151320');}for(let i=X+12;i<X+W;i+=64){px(q,i,H-2,10,2,'#ffcf7a');}},
 pillar(q,d){const X=d.x*TS,Y=d.y*TS,H=d.h*TS;px(q,X,Y,32,H,'#4f4e5a');px(q,X,Y,4,H,'#62616e');px(q,X+28,Y,4,H,'#3e3d48');px(q,X-4,Y,40,6,'#5a5966');noise(q,X,Y,32,H,['#45444f','#5a5966'],H,3);},
 board(q,d,lv){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;
  if(lv&&lv.theme==='palais'){px(q,X-6,Y-6,W+12,H+12,'#3a3e48');px(q,X,Y,W,H,'#b3a891');noise(q,X,Y,W,H,['#a39880','#c2b8a2','#988d76'],W*3,6);
   for(let x=X+6;x<X+W;x+=40){px(q,x,Y+20,14,H-34,'#c9bfa8');px(q,x+12,Y+20,2,H-34,'#8a806a');px(q,x-2,Y+H-16,18,4,'#9a8f78');px(q,x-2,Y+16,18,4,'#9a8f78');}
   px(q,X,Y+8,W,4,'#9a8f78');px(q,X,Y+H-10,W,3,'#8a806a');
   for(let y=Y-6;y<Y+H+6;y+=48)px(q,X-6,y,W+12,3,'#5a5e68');for(let x=X-6;x<X+W+6;x+=64)px(q,x,Y-6,3,H+12,'#5a5e68');
   for(let x=X;x<X+W;x+=24){px(q,x,Y-1,2,2,'#e8e0d0');px(q,x,Y+H-1,2,2,'#e8e0d0');}return;}
  px(q,X-4,Y-4,W+8,H+8,'#18171f');px(q,X,Y,W,H,'#d3cdbf');noise(q,X,Y,W,H,['#bfb8a8','#e8e2d4','#c9c2b2'],W*3,4);
  px(q,X+24,Y+24,90,70,'#e3a04c');px(q,X+40,Y+38,58,42,'#f1c27a');px(q,X+150,Y+30,W-200,10,'#7d8291');px(q,X+150,Y+52,W-260,10,'#7d8291');px(q,X+150,Y+74,W-230,6,'#a9adb7');
  px(q,X+W-60,Y+100,40,30,'#c94a4a');px(q,X+W-120,Y+8,30,16,'#bfb8a8');
  for(let i=X+12;i<X+W;i+=48){px(q,i,Y-10,4,6,'#2b2b33');px(q,i-2,Y-12,8,3,'#fff1b5');}},
 house(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,GO='#e8c040',GD='#9a7428';
  px(q,X,Y,W,H,'#5a2050');noise(q,X,Y,W,H,['#4a1842','#6a2a5e'],W*2,17);
  px(q,X-4,Y-6,W+8,6,GO);px(q,X-4,Y-6,W+8,1,'#fff0a0');px(q,X-4,Y-1,W+8,1,GD);
  for(let k=1;k<4;k++)px(q,X,Y+k*48-2,W,3,GD);
  for(const fy of [Y+8,Y+56]){for(let wx=X+12;wx<X+W-20;wx+=40){px(q,wx-2,fy-2,24,32,GO);px(q,wx,fy,20,28,'#2a0a28');px(q,wx+1,fy+1,18,12,'#c0802a');px(q,wx+1,fy+1,18,2,'#ffd080');
   for(let bx=wx+3;bx<wx+20;bx+=5)px(q,bx,fy,1,28,GD);}}
  const dx=X+7*TS,dy=Y+H-3*TS;px(q,dx-6,dy-10,2*TS+12,3*TS+10,GO);px(q,dx-3,dy-6,2*TS+6,3*TS+6,GD);px(q,dx,dy,2*TS,3*TS,'#3a1030');px(q,dx+TS-1,dy,2,3*TS,GO);px(q,dx+6,dy+22,4,4,GO);px(q,dx+22,dy+22,4,4,GO);
  text(q,'VIP',dx+7,dy-20,'#ffd319',1,false);px(q,dx+2,dy-23,28,1,'#ff3fa4');px(q,dx+2,dy-12,28,1,'#ff3fa4');
  for(const lx of [dx-20,dx+2*TS+10]){px(q,lx,dy+3*TS-14,12,14,GD);px(q,lx+1,dy+3*TS-20,10,8,GO);px(q,lx+7,dy+3*TS-24,4,5,GO);px(q,lx+8,dy+3*TS-22,1,1,'#111');}
  px(q,dx-10,dy+3*TS-3,2*TS+20,3,'#e8e0e8');
  px(q,X+W-14,Y+4,10,6,'#222');px(q,X+W-6,Y+6,6,3,'#333');px(q,X+W-13,Y+6,2,2,'#ff4757');
  px(q,X-3,Y,3,H,GD);px(q,X+W,Y,3,H,GD);},
 shop(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,R=rng(d.x*7+3);
  const fac=[['#c9c2b2','#a39c8c'],['#8a9aa8','#6a7a88'],['#b88a6a','#8a6248'],['#d6cfa8','#aaa27e'],['#9a8ab0','#76688c']][Math.floor(R()*5)];
  px(q,X,Y,W,H,fac[0]);noise(q,X,Y,W,H,[fac[1]],W,d.x);px(q,X,Y,W,3,fac[1]);
  for(let wx=X+6;wx<X+W-14;wx+=20){px(q,wx,Y+8,14,22,'#1c1a33');px(q,wx,Y+8,14,2,'#2c2a50');if(R()>.7){px(q,wx+1,Y+10,12,19,'#e8b25a');px(q,wx+1,Y+10,12,2,'#ffe0a0');}px(q,wx-1,Y+30,16,2,fac[1]);}
  const sy=Y+3*TS,neon=['#ff3fa4','#2de2e6','#ffd319','#7cff4f','#ff7b1c'][d.x%5];
  px(q,X-2,sy,W+4,2*TS,'#16131f');px(q,X-2,sy,W+4,2,neon);px(q,X-2,sy+2*TS-2,W+4,2,neon);
  const nm=d.name,tw=textW(nm);text(q,nm,Math.round(X+W/2-tw/2),sy+12,neon,1,false);
  const shy=Y+5*TS,shH=H-5*TS;px(q,X,shy,W,shH,'#7d828e');
  for(let y=shy;y<shy+shH;y+=4){px(q,X,y,W,1,'#5d626e');px(q,X,y+1,W,1,'#9aa0ac');}
  px(q,X,shy,W,4,'#2a2830');px(q,X-3,shy,3,shH,'#3a3844');px(q,X+W,shy,3,shH,'#3a3844');px(q,X+W/2-6,shy+shH-4,12,3,'#3a3844');},
 dome(q,d){const cx=Math.round((d.x+d.w/2)*TS),base=(d.y+d.h)*TS,rx=d.w*TS/2,ry=(d.h-3)*TS,top=base-ry;
  for(let y=0;y<ry;y++){const k=1-y/ry,w=Math.round(rx*Math.sqrt(1-(1-k)*(1-k)*0+0)*Math.sqrt(Math.max(0,1-Math.pow(y/ry,2))));
   const Y=base-1-y;px(q,cx-w,Y,w*2,1,'#3f4a52');px(q,cx-w,Y,Math.round(w*.55),1,'#55636c');px(q,cx+Math.round(w*.7),Y,Math.round(w*.3),1,'#2e373e');
   for(let r=-3;r<=3;r++){const x=cx+Math.round(w*Math.sin(r*Math.PI/8));px(q,x,Y,2,1,y%6<1?'#e8c862':'#b8923a');}
   if(y%22===10){px(q,cx-w,Y,w*2,2,'#2a3238');}}
  for(let y=6;y<ry-10;y+=22){const w=Math.round(rx*Math.sqrt(Math.max(0,1-Math.pow(y/ry,2))));for(let x=cx-w+10;x<cx+w-10;x+=18)px(q,x,base-y-14,6,8,'#1a1f2a');}
  px(q,cx-rx-6,base-4,rx*2+12,4,'#8a8070');px(q,cx-rx-6,base-4,rx*2+12,1,'#b3a891');
  // lanterne + couronne
  const L=top;px(q,cx-14,L-26,28,26,'#8a8070');for(let x=cx-12;x<cx+12;x+=6){px(q,x,L-24,2,22,'#5a5248');px(q,x+2,L-22,3,16,'#1a1f2a');}
  px(q,cx-16,L-28,32,3,'#b3a891');px(q,cx-16,L-2,32,3,'#6a6258');
  for(let y=0;y<10;y++){const w=Math.round(12*Math.sqrt(1-Math.pow(y/10,2)));px(q,cx-w,L-29-y,w*2,1,'#3f4a52');}
  const C='#e8c862',D='#9a7428';px(q,cx-8,L-46,16,6,C);px(q,cx-8,L-41,16,1,D);for(const x of [-8,-3,2,7])px(q,cx+x,L-52,2,6,C);px(q,cx-1,L-56,2,4,C);px(q,cx-3,L-54,6,2,C);
  px(q,cx-6,L-44,2,2,'#ff4757');px(q,cx+4,L-44,2,2,'#2de2e6');px(q,cx-1,L-44,2,2,'#7cff4f');
  px(q,cx-rx+20,top+30,3,3,'#fff6d0');},
 drum(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#9a8f78');noise(q,X,Y,W,H,['#8a806a','#a89c86'],W*2,11);
  px(q,X,Y,W,6,'#b3a891');px(q,X,Y+6,W,2,'#6a6258');px(q,X,Y+H-6,W,6,'#7a705e');
  for(let x=X+8;x<X+W-8;x+=28){px(q,x,Y+10,8,H-18,'#c2b8a2');px(q,x+6,Y+10,2,H-18,'#7a705e');px(q,x-2,Y+10,12,3,'#d0c6b0');px(q,x-2,Y+H-11,12,3,'#d0c6b0');
   if(x+28<X+W-8){px(q,x+12,Y+22,12,H-36,'#2a2630');px(q,x+12,Y+20,12,2,'#5a5248');px(q,x+13,Y+19,10,1,'#5a5248');}}
  px(q,X,Y,4,H,'#6a6258');px(q,X+W-4,Y,4,H,'#5a5248');},
 post(q,d){const X=d.x*TS,Y=d.y*TS,H=d.h*TS;px(q,X+4,Y,8,H,'#3a3e48');px(q,X+4,Y,2,H,'#5a5f6a');for(let y=Y;y<Y+H;y+=16){px(q,X+4,y,8,1,'#2a2e36');}},
 gantry(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;for(const x of [X+4,X+W-10]){px(q,x,Y,6,H,'#4a5060');px(q,x,Y,2,H,'#6a7080');}px(q,X+W/2-10,Y+8,20,10,'#1a1a1f');px(q,X+W/2-6,Y+11,4,4,'#ff4757');px(q,X+W/2+2,Y+11,4,4,'#3a3a3a');},
 lamp(q,d){const X=d.x*TS+7,Y=d.y*TS,H=d.h*TS;const gr=q.createRadialGradient(X+6,Y+6,2,X+6,Y+40,60);gr.addColorStop(0,'rgba(255,200,110,.28)');gr.addColorStop(1,'rgba(255,200,110,0)');q.fillStyle=gr;q.fillRect(X-60,Y-10,130,H+20);
  px(q,X,Y+4,2,H-4,'#2a2a33');px(q,X,Y+2,12,2,'#2a2a33');px(q,X+8,Y+4,6,3,'#3a3a44');px(q,X+9,Y+7,4,1,'#fff1b5');}
};
function drawHide(q,h,ox,oy){const X=Math.round(h.x-ox),Y=Math.round(h.y-oy);
 if(h.kind==='dumpster'){px(q,X,Y+30,32,2,'rgba(0,0,0,.5)');px(q,X+1,Y+10,30,20,'#2e6b4a');px(q,X,Y+8,32,4,'#1f4a33');px(q,X+1,Y+12,30,1,'#4a9a6c');for(let i=6;i<30;i+=8)px(q,X+i,Y+14,1,14,'#225238');px(q,X+3,Y+30,4,2,'#111');px(q,X+25,Y+30,4,2,'#111');}
 else if(h.kind==='bush'){px(q,X+1,Y+29,30,3,'rgba(0,0,0,.45)');px(q,X+2,Y+12,28,18,'#1d5a32');px(q,X+6,Y+7,20,6,'#1d5a32');px(q,X,Y+16,4,12,'#1d5a32');px(q,X+28,Y+16,4,12,'#1d5a32');px(q,X+8,Y+9,6,3,'#3c8f4f');px(q,X+18,Y+14,6,3,'#3c8f4f');px(q,X+5,Y+20,4,3,'#2f7a44');px(q,X+20,Y+23,6,3,'#14402a');}
 else if(h.kind==='box'){px(q,X+2,Y+8,28,24,'#4a5060');px(q,X+2,Y+8,28,2,'#6a7080');px(q,X+6,Y+14,8,6,'#2a2e36');px(q,X+18,Y+14,8,2,'#ffd319');px(q,X+18,Y+18,8,2,'#2a2e36');}
 else{q.fillStyle='rgba(0,0,0,.6)';q.fillRect(X-4,Y-6,40,38);q.fillStyle='rgba(0,0,0,.35)';q.fillRect(X-8,Y-10,48,42);}}

const hitSpot=(lv,x,y,w,h)=>lv.spots.some(s=>x<s.x+s.w+4&&x+w>s.x-4&&y<s.y+s.h+4&&y+h>s.y-4);
Object.assign(DECO,{
 tiles(q,d,lv){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#aaa392');
  for(let x=X;x<X+W;x+=8)px(q,x,Y,1,H,'#948d7c');for(let y=Y;y<Y+H;y+=8)px(q,X,y,W,1,'#948d7c');
  noise(q,X,Y,W,H,['#9c9584','#b8b1a0','#8a8372'],W*2,11);
  px(q,X,Y+H-58,W,10,'#c8641e');px(q,X,Y+H-58,W,1,'#e8843e');px(q,X,Y+H-49,W,1,'#8a4410');
  px(q,X,Y+H-8,W,8,'#5a5648');
  for(let x=X+40;x<X+W-90;x+=150){const y=Y+14;if(hitSpot(lv,x,y,84,14))continue;px(q,x,y,84,14,'#1f5fb8');px(q,x,y,84,1,'#5a8ad8');text(q,'DE BROUCKERE',x+6,y+4,'#fff',1,false);
   px(q,x+90,y,14,14,'#fff');px(q,x+91,y+1,12,12,'#1f5fb8');text(q,'M',x+95,y+4,'#fff',1,false);}
  for(let x=X+110;x<X+W-60;x+=180){const y=Y+40;if(hitSpot(lv,x,y,52,36))continue;px(q,x,y,52,36,'#2a2a36');px(q,x+3,y+3,46,30,['#3a7ac0','#c04a6a','#4aa070'][(x>>4)%3]);px(q,x+8,y+8,20,14,'#e8e0d0');px(q,x+8,y+25,34,3,'#e8e0d0');}},
 metrotrain(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,bot=Y+H-5;
  px(q,X,Y+2,W,bot-Y-2,'#c3c9d1');px(q,X,Y+2,W,3,'#e0e4ea');px(q,X,Y,W,3,'#8a919b');
  for(let i=X+10;i<X+W-24;i+=28){px(q,i,Y+10,18,13,'#1d2a40');px(q,i,Y+10,18,2,'#3a5070');}
  for(let i=X+60;i<X+W-40;i+=96){px(q,i,Y+8,22,bot-Y-8,'#a9b0ba');px(q,i+10,Y+8,1,bot-Y-8,'#5a606a');px(q,i+2,Y+12,7,10,'#1d2a40');px(q,i+13,Y+12,7,10,'#1d2a40');}
  px(q,X,Y+29,W,3,'#2a62c0');px(q,X,Y+33,W,2,'#f0a020');px(q,X,bot-4,W,4,'#5a606a');px(q,X,bot,W,5,'#2a2a30');
  const R=rng(d.x+7);for(let k=0;k<5;k++)px(q,X+Math.floor(R()*(W-20)),Y+38+Math.floor(R()*8),8+Math.floor(R()*12),2+Math.floor(R()*3),['#2de2e655','#ff3fa455','#ffd31955'][k%3]);},
 barge(q,d){const X=d.x*TS-8,Y=d.y*TS,W=d.w*TS+16;
  for(let r=0;r<14;r++){const ins=Math.max(0,6-r);px(q,X+ins,Y+r,W-ins*2,1,r<2?'#6a4a3a':'#3a2224');}
  px(q,X+4,Y+3,W-8,1,'#c33b4b');for(let i=X+10;i<X+W-10;i+=18)pcirc(q,i,Y+7,2,'#151515');px(q,X+W-18,Y-10,14,10,'#d8d0c0');px(q,X+W-16,Y-8,4,3,'#ffd36b');px(q,X+W-10,Y-8,4,3,'#2a3a50');px(q,X+W-20,Y-11,18,2,'#3a2224');},
 mpis(q,d){const X=d.x*TS,Y=d.y*TS;drawMpis(q,X+16,Y+44,2);},
 ceilingdeco(){}
});
/* ============ DÉCORS BRUXELLOIS (d'après recherches sur l'architecture réelle) ============ */
const BXP={};
function bxTower(q,x,w,h,body,win,dens,seed,light){const y=VH-h;px(q,x,y,w,h,body);
 for(let wy=y+4;wy<VH-2;wy+=5)for(let wx=x+2;wx<x+w-2;wx+=4)if(hash(wx+seed,wy,seed)>dens)px(q,wx,wy,2,2,win);
 if(light)px(q,x+Math.floor(w/2)-1,y-2,2,2,'#e0302a');}
function bxCrane(q,x,top,col){for(let y=top;y<VH;y+=6){px(q,x,y,1,6,col);px(q,x+5,y,1,6,col);px(q,x,y,6,1,col);}px(q,x-30,top,60,2,col);px(q,x-30,top+2,6,4,col);px(q,x+3,top-6,1,6,col);px(q,x+2,top-8,3,2,'#e0302a');}
function bxSteps(q,x,y,w,steps,col){const sw=Math.floor(w/(steps*2+1));for(let k=0;k<steps;k++){px(q,x+k*sw,y+(steps-k)*sw,w-k*sw*2,sw,col);}}
function bxGableRow(q,x0,x1,base,col,win,seed,styles){let x=x0;while(x<x1){const w=26+Math.floor(hash(x,1,seed)*16),h=40+Math.floor(hash(x,2,seed)*30),y=base-h,st=styles[Math.floor(hash(x,3,seed)*styles.length)];
  px(q,x,y,w,h,col);
  if(st==='step'){for(let k=0;k<4;k++)px(q,x+k*3,y-4-k*4,w-k*6,4,col);}
  else if(st==='volute'){for(let k=0;k<10;k++){const ww=Math.round((w-6)*Math.sqrt(1-k/10));px(q,x+(w-ww)/2,y-k*2,ww,2,col);}px(q,x+w/2-1,y-24,2,4,col);}
  else if(st==='mansard'){px(q,x-1,y-6,w+2,6,'#2a2c38');}
  for(let wy=y+6;wy<base-8;wy+=11)for(let wx=x+4;wx<x+w-6;wx+=8)px(q,wx,wy,4,6,hash(wx,wy,seed)>.62?win:'#1a1830');
  x+=w+1;}}
/* --- Canal : Up-site, quartier Nord, Koekelberg, grues / Tour & Taxis, Gare maritime, silos, KANAL --- */
BXP.canal=(f,m)=>{
 px(f,20,VH-78,70,40,'#141a2e');pcirc(f,55,VH-80,18,'#1f4a44');px(f,37,VH-80,37,18,'#141a2e');px(f,52,VH-104,6,8,'#2a5a52');px(f,54,VH-110,2,6,'#3a7a6e');px(f,48,VH-84,14,2,'#3f7f6e');
 bxCrane(f,170,VH-150,'#1a2234');
 for(const [x,w,h] of [[330,26,118],[360,30,128],[396,24,110],[424,34,124],[462,26,104]])bxTower(f,x,w,h,'#162034','#9fc6e0',.72,x,true);
 bxTower(f,290,22,196,'#1a2236','#f2d9a0',.6,7,true);px(f,288,VH-198,26,3,'#232c44');
 bxCrane(f,480,VH-140,'#1a2234');
 // milieu : Tour & Taxis (pignons de brique), Gare maritime (pignons vitrés), silos, KANAL
 m.save();m.translate(0,-48);
 const B1='#3a1c1a',B2='#4a2420';px(m,0,VH-86,210,86,B1);for(let x=4;x<206;x+=40){bxSteps(m,x,VH-101,34,4,B2);px(m,x+4,VH-80,26,60,B2);for(let wy=VH-76;wy<VH-24;wy+=14)for(let wx=x+7;wx<x+28;wx+=8)px(m,wx,wy,4,9,hash(wx,wy,3)>.7?'#c99a4a':'#22121a');}
 for(let k=0;k<3;k++){const x=218+k*34;px(m,x,VH-70,32,70,'#1e2236');for(let r=0;r<16;r++)px(m,x+r,VH-70-r,32-r*2,1,'#1e2236');for(let gx=x+4;gx<x+30;gx+=6)px(m,gx,VH-82,1,60,'#3a5470');for(let gy=VH-66;gy<VH;gy+=8)px(m,x+2,gy,28,1,'#3a5470');}
 for(let k=0;k<3;k++)px(m,328+k*16,VH-104,14,104,'#2a2e3a');px(m,326,VH-108,50,5,'#343846');
 px(m,392,VH-60,110,60,'#1c2638');px(m,392,VH-60,110,3,'#2c3a52');for(let gx=396;gx<500;gx+=10)px(m,gx,VH-56,8,40,'#46607a');px(m,494,VH-60,8,60,'#2c3a52');
 m.restore();
};
/* --- Rue d'Aerschot : tours du quartier Nord / caténaires et mur du chemin de fer --- */
BXP.depot=(f,m)=>{
 const T='#1c2433',W='#cfe3f0';
 bxTower(f,96,26,176,T,W,.74,1,false);bxSteps(f,94,VH-196,30,3,T);px(f,108,VH-200,2,4,'#e0302a');
 bxTower(f,200,22,128,T,W,.76,2,true);bxTower(f,228,22,128,T,W,.76,3,false);px(f,238,VH-170,2,42,T);px(f,240,VH-170,4,2,'#111');px(f,240,VH-168,4,2,'#f2c230');px(f,240,VH-166,4,2,'#e0302a');
 bxTower(f,290,24,134,T,W,.72,4,true);bxTower(f,316,22,134,T,W,.72,5,false);
 bxTower(f,360,28,130,T,W,.74,6,true);bxTower(f,404,30,126,T,W,.74,7,true);
 bxTower(f,452,24,104,T,W,.74,8,false);pcirc(f,464,VH-104,12,T);
 // mur de soutènement en brique, grillage, barbelés, broussaille
 const wy=VH-58;px(m,0,wy,512,58,'#4a2620');for(let r=0;r<14;r++)for(let x=(r%2)*5;x<512;x+=10)px(m,x,wy+4+r*4,9,3,hash(x,r,5)>.5?'#5a2e26':'#522a22');
 px(m,0,wy,512,4,'#6e6a66');for(let x=0;x<512;x+=4)px(m,x,wy-14,1,14,'#3a3c44');px(m,0,wy-14,512,1,'#4a4c54');for(let x=0;x<512;x+=3)px(m,x,wy-16+(x%6<3?0:1),2,1,'#7a7c84');
 for(let x=0;x<512;x+=7)px(m,x,wy-6-Math.floor(hash(x,9,9)*6),6,6,'#1a2a1c');
 for(let k=0;k<6;k++)px(m,30+k*90,wy+18,14+k%3*6,3,['#2de2e644','#ff3fa444','#ffd31944'][k%3]);
 // portiques caténaires en treillis + fils
 for(let x=0;x<512;x+=128){px(m,x+10,40,3,wy-40,'#3a4050');px(m,x+110,40,3,wy-40,'#3a4050');px(m,x+10,40,103,3,'#3a4050');px(m,x+10,48,103,1,'#3a4050');for(let k=0;k<100;k+=6)pline(m,x+12+k,41,x+15+k,48,'#3a4050');}
 px(m,0,58,512,1,'#5a6070');px(m,0,64,512,1,'#4a5060');
};
/* --- Rue Neuve : tour Rogier, quartier Nord / façades XIXe à mansardes, Notre-Dame du Finistère --- */
BXP.rueneuve=(f,m)=>{
 bxTower(f,420,26,178,'#1a1f30','#cfe3f0',.74,11,true);bxSteps(f,418,VH-196,30,3,'#1a1f30');
 for(const [x,w,h] of [[340,24,120],[366,28,128],[460,30,116]])bxTower(f,x,w,h,'#161b2c','#9fc6e0',.75,x,true);
 bxGableRow(m,0,512,VH,'#3a3628','#f2d9a0',21,['mansard','mansard','flat']);
 // Notre-Dame du Finistère
 const cx=230,b=VH;px(m,cx-34,b-96,68,96,'#5a5442');px(m,cx-38,b-100,76,6,'#6a6450');for(let x=cx-28;x<cx+28;x+=10)px(m,x,b-60,4,60,'#6e6852');
 for(let r=0;r<14;r++)px(m,cx-30+r*2,b-114+r,60-r*4,1,'#5a5442');
 px(m,cx-12,b-150,24,40,'#5a5442');px(m,cx-14,b-152,28,3,'#6e6852');pcirc(m,cx,b-156,11,'#3f7f6e');px(m,cx-11,b-156,22,11,'#5a5442');
 px(m,cx-4,b-176,8,14,'#3f7f6e');px(m,cx-1,b-184,2,8,'#3f7f6e');pcirc(m,cx,b-136,5,'#f4e1b0');px(m,cx,b-139,1,3,'#333');px(m,cx,b-136,3,1,'#333');
};
/* --- Manneken-Pis : flèche de l'Hôtel de Ville, sommets de la Grand-Place --- */
BXP.street=(f,m)=>{
 for(let x=0;x<512;x+=34){const h=50+Math.floor(hash(x,4,4)*30);px(f,x,VH-h,32,h,'#161230');}
 bxGableRow(m,0,512,VH,'#221a3a','#e8a24a',31,['step','volute','volute','step','mansard']);
 // dorures des maisons de la Grand-Place
 for(let x=20;x<512;x+=70)px(m,x,VH-118+Math.floor(hash(x,1,1)*20),3,3,'#e8b04a');
 // Hôtel de Ville : base, lanterne octogonale à 3 niveaux, flèche dorée, saint Michel
 const tx=380,T='#1c1636';px(m,tx-60,VH-96,120,96,T);for(let x=tx-56;x<tx+56;x+=8)px(m,x,VH-104,4,8,T);
 px(m,tx-12,VH-150,24,60,T);for(let k=0;k<3;k++){const w=20-k*4,y=VH-150-(k+1)*18;px(m,tx-w/2,y,w,18,T);for(let x=tx-w/2+2;x<tx+w/2-2;x+=4)px(m,x,y+4,2,9,'#e8a24a');}
 for(let k=0;k<16;k++)px(m,tx-Math.round((8-k*.45)),VH-204-k*2,Math.max(1,Math.round(16-k*.9)),2,'#c09030');
 px(m,tx-1,VH-238,2,6,'#e8b04a');px(m,tx-3,VH-236,6,2,'#e8b04a');
 for(let y=VH-140;y<VH-20;y+=14)px(m,tx-2,y,4,8,'#e8a24a');
};
/* --- Palais de Justice : ville basse illuminée, Hôtel de Ville, Koekelberg, Atomium au loin --- */
BXP.senne=(f,m)=>{};
BXP.palais=(f,m)=>{
 pcirc(f,90,VH-96,8,'#1f3a3a');px(f,74,VH-96,32,20,'#141a2e');px(f,89,VH-108,2,5,'#2a4a46');
 drawAtomium(f,440,VH-90,1.4,true,true);
 px(f,250,VH-120,6,80,'#1a1838');for(let k=0;k<10;k++)px(f,253-Math.round(4-k*.4),VH-140-k*2,Math.max(1,Math.round(8-k*.8)),2,'#3a3060');
 for(let x=0;x<512;x+=4){const h=10+Math.floor(hash(x,7,7)*30);px(m,x,VH-h,4,h,'#120e26');}
 for(let i=0;i<260;i++){const x=Math.floor(hash(i,1,13)*512),y=VH-Math.floor(hash(i,2,13)*36);px(m,x,y,1,1,hash(i,3,13)>.3?'#e8913a':'#fff1c0');}
};
/* --- Atomium : Palais 5 Art déco, mâts du stade / l'Atomium en inox à facettes --- */
BXP.atomium=(f,m)=>{
 const P='#1a1838';px(f,40,VH-70,170,70,P);for(let k=0;k<4;k++){const x=70+k*36;px(f,x,VH-118,12,48,P);px(f,x-2,VH-120,16,4,'#24204a');px(f,x+3,VH-130,6,10,'#2a2650');}
 for(let k=0;k<3;k++)px(f,50+k*6,VH-76-k*6,150-k*12,6,P);
 for(const x of [440,490]){px(f,x,VH-150,3,150,'#1a1a30');px(f,x-6,VH-156,15,6,'#2a2a44');for(let k=0;k<3;k++)px(f,x-5+k*5,VH-154,3,2,'#e8e2c8');}
 for(let x=230;x<420;x+=14){const h=12+Math.floor(hash(x,2,2)*14);px(f,x,VH-h,10,h,'#151230');}
 drawAtom2(m,300,78,3.4);
};
function atomGeo(cx,cy,s){const P=[[0,-13],[11,-6.5],[11,6.5],[0,13],[-11,6.5],[-11,-6.5]].map(([x,y])=>[cx+x*s,cy+y*s]);return {P,C:[cx,cy],r:Math.round(4.2*s)};}
function drawAtom2(q,cx,cy,s){const {P,C,r}=atomGeo(cx,cy,s),tw=Math.max(2,Math.round(s));
 for(const [a,b] of [[4,-17],[2,17],[3,0]])pline(q,P[a][0],P[a][1],cx+b*s,cy+26*s,'#2a3048',tw);
 for(const [a,b] of [[4,-21],[2,21]])pline(q,P[a][0],P[a][1],cx+b*s,cy+26*s,'#2a3048',tw);
 for(let i=0;i<6;i++){const a=P[i],b=P[(i+1)%6];pline(q,a[0],a[1],b[0],b[1],'#4a5670',tw);pline(q,a[0],a[1],C[0],C[1],'#3e4a62',tw);}
 for(const [x,y] of [...P,C]){pcirc(q,x,y,r+1,'#141a2c');pcirc(q,x,y,r,'#3a4660');
  for(let k=-2;k<=2;k++){const xx=Math.round(x+k*r*.38);for(let yy=-r+2;yy<r-1;yy++)if(Math.abs(xx-x)**2+yy*yy<r*r)px(q,xx,Math.round(y+yy),1,1,'#4a5670');}
  for(let yy=-r+3;yy<r;yy+=Math.round(r/2.5)){const w=Math.round(Math.sqrt(Math.max(0,r*r-yy*yy)));px(q,Math.round(x-w),Math.round(y+yy),w*2,1,'#4a5670');}
  pcirc(q,Math.round(x-r*.38),Math.round(y-r*.4),Math.max(2,Math.round(r*.28)),'#9aa6b8');px(q,Math.round(x-r*.45),Math.round(y-r*.5),2,2,'#e6eef8');}
 px(q,cx-26,cy+26*s,52,5,'#2a3048');for(let k=0;k<5;k++)px(q,cx-28+k*14,cy+26*s-3+(k%2),12,3,'#6a7488');}
function atomLEDs(g,ox,oy,t){const {P,C,r}=atomGeo(ox+300,oy+78,3.4);let j=0;
 for(const [x,y] of [...P,C]){j++;for(let k=-2;k<=2;k++){const xx=Math.round(x+k*r*.38);for(let n=0;n<6;n++){const yy=-r+3+n*Math.round((2*r-5)/5);if(Math.abs(xx-x)**2+yy*yy>=r*r)continue;
   const on=((Math.floor(t/5)+n+j*2)%6)===0;px(g,xx,Math.round(y+yy),1,1,on?'#ffffff':'#8fb0e0');if(on){g.fillStyle='rgba(191,216,255,.35)';g.fillRect(xx-1,Math.round(y+yy)-1,3,3);}}}}}
/* --- Premier plan --- */
const _brick=DECO.brick,_concrete=DECO.concrete,_board=DECO.board,_lamp=DECO.lamp,_tiles=DECO.tiles,_shop=DECO.shop;
Object.assign(DECO,{
 quaywall(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#5e666b');
  for(let r=0;r*8<H;r++){const off=(r%2)*12;for(let x=X-24+off;x<X+W;x+=24){const c=hash(x,r,4);px(q,Math.max(X,x+1),Y+r*8+1,22,7,c>.66?'#6b7378':c>.33?'#5a6267':'#646c71');}}
  noise(q,X,Y,W,H,['#4a5258','#525a60'],W,21);px(q,X,Y,W,6,'#4a5560');px(q,X,Y,W,1,'#7a8590');px(q,X,Y+6,W,1,'#2e353a');
  for(let x=X+70;x<X+W;x+=190){for(let y=Y+10;y<Y+H-4;y+=6)px(q,x,y,8,1,'#1a1d20');px(q,x,Y+8,1,H-10,'#1a1d20');px(q,x+7,Y+8,1,H-10,'#1a1d20');}
  for(let x=X+30;x<X+W;x+=96){pcirc(q,x,Y+20,3,'#1a1d20');pcirc(q,x,Y+20,1,'#5e666b');}
  for(let x=X+50;x<X+W;x+=150){px(q,x,Y+H-8,8,8,'#141414');px(q,x-1,Y+H-10,10,3,'#222');px(q,x+1,Y+H-7,2,4,'#3a3a3a');}
  const R=rng(7);for(let k=0;k<W/50;k++)px(q,X+Math.floor(R()*W),Y+14+Math.floor(R()*30),6+Math.floor(R()*14),2,['#2de2e633','#ff3fa433','#ffffff22'][k%3]);},
 malterie(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#7a2e22');
  for(let r=0;r*4<H;r++){const off=(r%2)*4;for(let x=X+off;x<X+W;x+=8)px(q,x,Y+r*4,7,3,hash(x,r,8)>.5?'#a0472f':'#8a3a28');}
  px(q,X-4,Y-6,W+8,6,'#4a2018');px(q,X-4,Y-6,W+8,1,'#8a4a38');
  px(q,X+8,Y+6,W-16,12,'#3a1410');text(q,'MALTERIE',Math.round(X+W/2-textW('MALTERIE')/2),Y+9,'#f1ecff',1,false);
  for(let wx=X+12;wx<X+W-20;wx+=28)for(let wy=Y+28;wy<Y+H-30;wy+=46){px(q,wx,wy,18,30,'#22121a');for(let k=0;k<4;k++)px(q,wx+k*2,wy-1-Math.round(Math.sin(k/4*Math.PI/2)*3),18-k*4,1,'#5a2018');px(q,wx+8,wy,2,30,'#5a2018');px(q,wx,wy+14,18,2,'#5a2018');if(hash(wx,wy,2)>.6)px(q,wx+1,wy+1,7,13,'#c99a4a');}
  px(q,X,Y+H-6,W,6,'#4a5560');},
 vault(q,d,lv){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#1c1412');
  for(let r=0;r*5<H;r++){const off=(r%2)*6;for(let x=X+off;x<X+W;x+=12){const c=hash(x,r,13);px(q,x,Y+r*5,11,4,c>.66?'#3a2620':c>.33?'#30201a':'#2a1c18');}}
  for(let x=X;x<X+W;x+=12)for(let k=0;k<3;k++)px(q,x+Math.floor(hash(x,k,2)*10),Y+40+Math.floor(hash(x,k,5)*H*.6),1,6+Math.floor(hash(x,k,7)*14),'#2a3a24');
  const span=10*TS;for(let x=X;x<X+W+span;x+=span){
   px(q,x-10,Y,20,H,'#4a443c');px(q,x-10,Y,3,H,'#5e574c');px(q,x+7,Y,3,H,'#2e2a24');for(let y=Y+10;y<Y+H;y+=14)px(q,x-10,y,20,1,'#3a352e');
   for(let k=0;k<span;k++){const u=k/span,yy=Math.round(Y+34-Math.sin(u*Math.PI)*22);px(q,x+k,Y+30,1,yy-Y-30+6,'#121010');px(q,x+k,yy+4,1,4,'#5a4a3c');}
   const gr=q.createRadialGradient(x,Y+60,2,x,Y+70,46);gr.addColorStop(0,'rgba(255,190,110,.28)');gr.addColorStop(1,'rgba(255,190,110,0)');q.fillStyle=gr;q.fillRect(x-50,Y+20,100,100);
   px(q,x-3,Y+56,6,7,'#1a1410');px(q,x-2,Y+57,4,5,'#ffc870');px(q,x-3,Y+58,6,1,'#1a1410');px(q,x-3,Y+60,6,1,'#1a1410');}
  px(q,X+40,Y+86,52,14,'#3a3a40');px(q,X+41,Y+87,50,12,'#5a5a62');text(q,'SENNE 1871',X+44,Y+90,'#e8e2c8',1,false);
  px(q,X,Y+H-10,W,10,'#2a2420');},
 truck(q,d){const X=d.x*TS,Y=d.y*TS;px(q,X+2,Y+30,78,2,'rgba(0,0,0,.4)');px(q,X,Y+2,60,24,'#e8e8ee');px(q,X,Y+2,60,2,'#ffffff');px(q,X+60,Y+10,20,16,'#e8e8ee');px(q,X+64,Y+12,12,7,'#2a3a50');px(q,X,Y+17,80,3,'#2a6ab0');px(q,X,Y+20,80,1,'#ff7b1c');
  text(q,'PROPRETE',X+6,Y+7,'#2a6ab0',1,false);px(q,X+52,Y-1,6,4,'#ff7b1c');px(q,X+66,Y+7,6,3,'#ff7b1c');for(const wx of [X+8,X+60]){px(q,wx,Y+24,12,8,'#111');px(q,wx+4,Y+27,4,2,'#777');}},
 stib(q,d){const X=d.x*TS+6,Y=d.y*TS;px(q,X+2,Y+18,3,TS*4-18,'#2a2a33');px(q,X-4,Y,16,16,'#ffffff');px(q,X-3,Y+1,14,14,'#0055a4');text(q,'M',X+2,Y+5,'#ffffff',1,false);px(q,X-4,Y+16,16,2,'#c4008f');},
 obelisk(q,d){const X=d.x*TS,Y=d.y*TS,H=d.h*TS,B='#3e4a55';px(q,X-10,Y+H-14,52,14,B);px(q,X-10,Y+H-14,52,2,'#5a6670');
  for(let y=0;y<H-14;y++){const w=Math.round(22-y/(H-14)*10);px(q,X+16-w/2,Y+H-14-y,w,1,y%40<2?'#4a5660':B);}
  const cy=Y+12;px(q,X+6,cy-2,20,8,'#e8b84a');for(const x of [6,11,16,21,24])px(q,X+x,cy-8,2,6,'#e8b84a');px(q,X+15,cy-12,2,4,'#ffe9a0');px(q,X+13,cy-10,6,2,'#ffe9a0');px(q,X+6,cy+5,20,1,'#a8743a');},
 elevator(q,d){const X=d.x*TS,Y=d.y*TS,H=d.h*TS;for(const ox of [0,22]){px(q,X+ox,Y,18,H,'rgba(150,190,220,.18)');px(q,X+ox,Y,2,H,'#5e6b73');px(q,X+ox+16,Y,2,H,'#5e6b73');for(let y=Y;y<Y+H;y+=24)px(q,X+ox,y,18,1,'#5e6b73');}
  px(q,X+2,Y+H*.45,14,20,'#cfe6f0');px(q,X+24,Y+H*.15,14,20,'#cfe6f0');px(q,X-6,Y,52,4,'#5e6b73');},
 brick(q,d,lv){if(lv&&lv.theme==='rueneuve')return bxFacade(q,d,lv,[['#d9cfb8','#bfb39a'],['#cfc6ae','#b0a68c'],['#bdb6a6','#9f9886'],['#e2dccb','#c4bca8']],'mansard');
  if(lv&&lv.theme==='street')return bxFacade(q,d,lv,[['#d9c9a3','#b8a682'],['#8a4a3a','#6a3628'],['#e6d2b0','#c4ae8a'],['#c9a090','#a87e6e'],['#d6c08a','#b49e6a']],'gable');
  return _brick(q,d,lv);},
 concrete(q,d,lv){if(!lv||lv.theme!=='atomium')return _concrete(q,d,lv);const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;
  px(q,X,Y,W,H,'#c8a24a');for(let x=X;x<X+W;x+=32){px(q,x,Y,1,H,'#8a6a2a');px(q,x+1,Y,1,H,'#dcb860');}noise(q,X,Y,W,H,['#b8923a','#d4ae56'],W*2,5);
  px(q,X,Y,W,4,'#3a3f47');for(let x=X;x<X+W;x+=12){px(q,x,Y+H-14,6,6,'#111');px(q,x+6,Y+H-14,6,6,'#f2c230');}
  for(let x=X+40;x<X+W;x+=160){px(q,x,Y-6,6,6,'#ff6a00');px(q,x+1,Y-5,4,2,'#ffb070');}
  const R=rng(9);for(let k=0;k<W/36;k++)px(q,X+Math.floor(R()*W),Y+12+Math.floor(R()*40),6+Math.floor(R()*14),2,['#2de2e655','#ff3fa455','#11111133'][k%3]);},
 board(q,d,lv){if(!lv||lv.theme!=='palais')return _board(q,d,lv);const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;
  px(q,X-6,Y-6,W+12,H+12,'#3e4a55');px(q,X,Y,W,H,'#bdb59c');noise(q,X,Y,W,H,['#ada58c','#c9c1a8','#a09880'],W*3,6);
  for(let x=X+8;x<X+W-8;x+=36){for(const o of [0,14]){px(q,x+o,Y+22,10,H-38,'#d2cab2');px(q,x+o+8,Y+22,2,H-38,'#8c8a80');}px(q,x-2,Y+18,30,4,'#9a927a');px(q,x-2,Y+H-16,30,5,'#3e4a55');}
  px(q,X,Y+6,W,6,'#9a927a');px(q,X,Y+12,W,2,'#3e4a55');px(q,X,Y+H-11,W,11,'#3e4a55');px(q,X,Y+H-11,W,1,'#5a6670');
  for(let y=Y-6;y<Y+H+6;y+=32)px(q,X-6,y,W+12,2,'#5e6b73');for(let x=X-6;x<X+W+6;x+=48){px(q,x,Y-6,2,H+12,'#5e6b73');}
  for(let k=0;k<14;k++){px(q,X+Math.floor(hash(k,1,4)*W),Y+Math.floor(hash(k,2,4)*H),2,3,'#8a5a3c');}
  for(let x=X+60;x<X+W;x+=150)px(q,x,Y-4,40,H*.45,'rgba(217,220,224,.35)');},
 lamp(q,d,lv){const th=lv&&lv.theme;
  if(th==='street'||th==='rueneuve'||th==='palais'){const X=d.x*TS+7,Y=d.y*TS,H=d.h*TS;const gr=q.createRadialGradient(X+4,Y+8,2,X+4,Y+40,60);gr.addColorStop(0,'rgba(255,200,112,.3)');gr.addColorStop(1,'rgba(255,200,112,0)');q.fillStyle=gr;q.fillRect(X-60,Y-10,130,H+20);
   px(q,X+2,Y+12,3,H-12,'#1e1e24');px(q,X,Y+H-6,7,6,'#4a5560');px(q,X-2,Y+4,11,2,'#1e1e24');px(q,X-1,Y+6,9,7,'#2a2a30');px(q,X,Y+7,7,5,'#ffc870');px(q,X+1,Y+1,5,3,'#1e1e24');px(q,X+3,Y-1,1,2,'#1e1e24');return;}
  if(th==='canal'||th==='depot'||th==='atomium'){const X=d.x*TS+7,Y=d.y*TS-8,H=d.h*TS+8;const gr=q.createRadialGradient(X+6,Y+6,2,X+6,Y+44,64);gr.addColorStop(0,th==='depot'?'rgba(232,145,58,.3)':'rgba(242,217,160,.28)');gr.addColorStop(1,'rgba(242,217,160,0)');q.fillStyle=gr;q.fillRect(X-60,Y-10,130,H+20);
   px(q,X+1,Y+4,2,H-4,'#3a3c44');px(q,X-4,Y+2,16,3,'#3a3c44');px(q,X-3,Y+5,14,1,th==='depot'?'#e8913a':'#f2d9a0');return;}
  return _lamp(q,d,lv);},
 tiles(q,d,lv){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;px(q,X,Y,W,H,'#c9ccd1');
  for(let x=X;x<X+W;x+=16)px(q,x,Y,1,H,'#b4b8be');for(let y=Y;y<Y+H;y+=16)px(q,X,y,W,1,'#b4b8be');noise(q,X,Y,W,H,['#bfc2c8','#d2d5da'],W,11);
  px(q,X,Y,W,6,'#2a2d33');for(let x=X;x<X+W;x+=40)px(q,x,Y+2,28,2,'#eef6ff');
  px(q,X,Y+H-60,W,6,'#f2c230');px(q,X,Y+H-54,W,1,'#b08a10');px(q,X,Y+H-8,W,8,'#6e7178');
  for(let x=X+40;x<X+W-110;x+=170){const y=Y+16;if(hitSpot(lv,x,y,104,14))continue;px(q,x,y,84,14,'#0055a4');text(q,'DE BROUCKERE',x+6,y+4,'#fff',1,false);
   px(q,x+88,y,14,14,'#fff');px(q,x+89,y+1,12,12,'#0055a4');text(q,'M',x+93,y+4,'#fff',1,false);px(q,x+104,y+1,10,12,'#c4008f');text(q,'1',x+107,y+4,'#fff',1,false);px(q,x+116,y+1,10,12,'#e6b012');text(q,'5',x+119,y+4,'#111',1,false);}
  for(let x=X+20;x<X+W-80;x+=60){const y=Y+40;if(hitSpot(lv,x,y,56,26))continue;px(q,x,y,56,26,'#e8e6e0');const R=rng(x);for(let k=0;k<6;k++)px(q,x+3+Math.floor(R()*44),y+4+Math.floor(R()*14),4+Math.floor(R()*6),3+Math.floor(R()*8),k%4===0?['#c4008f','#2a6ab0','#e6b012'][k%3]:'#1a1a1a');px(q,x,y+25,56,1,'#9a9890');}
  for(let x=X+150;x<X+W-60;x+=300){const y=Y+74;if(hitSpot(lv,x,y,40,16))continue;px(q,x,y,40,16,'#111');px(q,x+2,y+3,8,4,'#c4008f');px(q,x+12,y+3,24,4,'#e8e8e8');px(q,x+2,y+9,8,4,'#e6b012');px(q,x+12,y+9,18,4,'#e8e8e8');}},
 metrotrain(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,bot=Y+H-5;
  px(q,X,Y+2,W,bot-Y-2,'#b8bec6');px(q,X,Y+2,W,3,'#dde1e6');px(q,X,Y,W,3,'#8a9098');px(q,X,bot-6,W,6,'#7a8088');
  for(let i=X+10;i<X+W-24;i+=28){px(q,i,Y+10,18,14,'#1a1c20');px(q,i+1,Y+11,16,4,'#6b4a32');}
  for(let i=X+60;i<X+W-40;i+=96){px(q,i,Y+8,22,bot-Y-14,'#a8aeb6');px(q,i+10,Y+8,1,bot-Y-14,'#5a606a');px(q,i+2,Y+12,7,12,'#1a1c20');px(q,i+13,Y+12,7,12,'#1a1c20');px(q,i+5,Y+6,3,2,'#33d17a');px(q,i+14,Y+6,3,2,'#33d17a');}
  px(q,X,Y+2,8,bot-Y-2,'#2a2d33');px(q,X+W-8,Y+2,8,bot-Y-2,'#2a2d33');px(q,X,bot,W,5,'#2a2a30');
  const R=rng(d.x+7);for(let k=0;k<5;k++)px(q,X+Math.floor(R()*(W-20)),Y+30+Math.floor(R()*8),8+Math.floor(R()*12),2+Math.floor(R()*3),['#2de2e655','#ff3fa455','#ffd31955'][k%3]);},
 barge(q,d){const X=d.x*TS-8,Y=d.y*TS,W=d.w*TS+16;
  for(let r=0;r<14;r++){const ins=Math.max(0,6-r);px(q,X+ins,Y+r,W-ins*2,1,'#111111');}
  px(q,X+4,Y+3,W-8,2,hash(d.x,1,1)>.5?'#b33a3a':'#2f7a4a');px(q,X+8,Y-3,W-30,3,'#4a5a4a');px(q,X+8,Y-3,W-30,1,'#6a7a6a');
  px(q,X+W-20,Y-12,15,12,'#e9e2cf');px(q,X+W-18,Y-10,4,4,'#ffd36b');px(q,X+W-12,Y-10,4,4,'#2a3a50');px(q,X+W-22,Y-13,19,2,'#3a3a3a');
  px(q,X+6,Y-5,4,2,'#7a3a2a');px(q,X+7,Y-8,2,3,'#3c8f4f');px(q,X+12,Y-5,4,2,'#7a3a2a');px(q,X+13,Y-7,2,2,'#e8384f');
  px(q,X+W-4,Y-18,1,18,'#888');px(q,X+W-3,Y-18,2,4,'#111');px(q,X+W-1,Y-18,2,4,'#f2c230');px(q,X+W+1,Y-18,2,4,'#e0302a');},
 wagon(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,top=Y-6,bot=Y+H-7;
  px(q,X,top,W,bot-top,'#dadde0');px(q,X+2,top-2,W-4,3,'#b8bcc0');px(q,X,bot-9,W,9,'#24364f');
  for(let i=X+8;i<X+W-12;i+=16){px(q,i,top+5,11,7,'#1a2230');px(q,i,top+17,11,7,'#1a2230');px(q,i+1,top+5,4,2,'#3a4a60');}
  for(let i=X+W/2-18;i<X+W/2+18;i+=26){px(q,i,top+4,10,bot-top-12,'#f2c230');px(q,i+4,top+4,1,bot-top-12,'#b08a10');}
  px(q,X+6,bot-7,14,3,'#ffffff');px(q,X+8,bot-6,10,1,'#24364f');
  const R=rng(d.x);for(let k=0;k<6;k++){const cols=['#2de2e655','#ff3fa455','#ffd31955','#11111144'];px(q,X+Math.floor(R()*(W-20)),top+26+Math.floor(R()*8),8+Math.floor(R()*14),2+Math.floor(R()*4),cols[k%4]);}
  px(q,X+4,bot,W-8,3,'#2a2a30');for(const wx of [X+10,X+26,X+W-40,X+W-24]){px(q,wx,bot+1,12,6,'#121212');px(q,wx+4,bot+3,4,2,'#666');}},
 shop(q,d,lv){if(!lv||lv.theme!=='rueneuve')return _shop(q,d,lv);const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,R=rng(d.x*7+3),k=Math.floor(R()*5);
  const modern=k===4,fac=[['#d9cfb8','#bfb39a'],['#cfc6ae','#a99e86'],['#bdb6a6','#9f9886'],['#e2dccb','#c4bca8'],['#3a4050','#2a2f3a']][k];
  px(q,X,Y,W,H,fac[0]);noise(q,X,Y,W,H,[fac[1]],W,d.x);
  if(modern){for(let wy=Y+4;wy<Y+3*TS-4;wy+=10)px(q,X+2,wy,W-4,7,hash(X,wy,1)>.5?'#1a1d24':'#2a3a52');for(let wx=X;wx<X+W;wx+=16)px(q,wx,Y,1,3*TS,'#5a6070');}
  else{px(q,X,Y,W,4,fac[1]);px(q,X-2,Y,W+4,2,'#8a8270');for(let wx=X+6;wx<X+W-14;wx+=20){px(q,wx,Y+8,12,26,'#1a1d24');px(q,wx,Y+8,12,2,'#3a3f4a');px(q,wx-1,Y+34,14,2,fac[1]);px(q,wx-1,Y+6,14,2,fac[1]);if(R()>.75)px(q,wx+1,Y+10,10,23,'#f4e1b0');}
   for(let x=X+2;x<X+W;x+=40)px(q,x,Y+4,3,3*TS-4,fac[1]);}
  const sy=Y+3*TS,acc=['#e63946','#ffffff','#2de2e6','#ffd319','#e63946'][d.x%5];
  px(q,X-2,sy,W+4,2*TS,'#1a1d24');px(q,X-2,sy+2*TS-3,W+4,3,acc);
  const nm=d.name,tw=textW(nm);text(q,nm,Math.round(X+W/2-tw/2),sy+11,'#ffffff',1,false);
  const shy=Y+5*TS,shH=H-5*TS;px(q,X-2,shy-4,W+4,6,'#5e636b');px(q,X,shy+2,W,shH-2,'#8a8f96');
  for(let y=shy+2;y<shy+shH;y+=3){px(q,X,y,W,1,'#6e737a');}
  px(q,X-3,shy,3,shH,'#3a3f47');px(q,X+W,shy,3,shH,'#3a3f47');px(q,X+W/2-6,shy+shH-4,12,3,'#3a3f47');},
 dome(q,d){const cx=Math.round((d.x+d.w/2)*TS),base=(d.y+d.h)*TS,rx=d.w*TS/2,ry=(d.h-3)*TS,top=base-ry;
  for(let y=0;y<ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-Math.pow(y/ry,2)))),Y=base-1-y;
   px(q,cx-w,Y,w*2,1,'#a8743a');px(q,cx-w,Y,Math.round(w*.5),1,'#c08a48');px(q,cx+Math.round(w*.65),Y,Math.round(w*.35),1,'#6b4a2b');
   for(let r=-3;r<=3;r++){const x=cx+Math.round(w*Math.sin(r*Math.PI/8));px(q,x,Y,2,1,y%5<1?'#ffe9a0':'#e8b84a');}
   if(y%30===14)px(q,cx-w,Y,w*2,2,'#e8b84a');}
  for(let y=20;y<ry-20;y+=30){const w=Math.round(rx*Math.sqrt(Math.max(0,1-Math.pow(y/ry,2))));for(let x=cx-w+16;x<cx+w-16;x+=26){pcirc(q,x,base-y-6,3,'#ffe9a0');pcirc(q,x,base-y-6,1,'#a8743a');}}
  px(q,cx-rx-6,base-6,rx*2+12,6,'#c9c1a8');px(q,cx-rx-6,base-6,rx*2+12,1,'#e2dcc6');px(q,cx-rx-6,base-1,rx*2+12,1,'#3e4a55');
  const L=top;px(q,cx-14,L-28,28,28,'#c9c1a8');for(let x=cx-12;x<cx+12;x+=6){px(q,x,L-26,2,24,'#8c8a80');px(q,x+2,L-24,3,18,'#1c2340');}
  px(q,cx-16,L-30,32,3,'#e2dcc6');px(q,cx-16,L-2,32,3,'#3e4a55');
  for(let y=0;y<10;y++){const w=Math.round(12*Math.sqrt(1-Math.pow(y/10,2)));px(q,cx-w,L-31-y,w*2,1,y%3?'#a8743a':'#e8b84a');}
  px(q,cx-2,L-50,4,10,'#e8b84a');pcirc(q,cx,L-52,3,'#ffe9a0');px(q,cx,L-60,1,6,'#ffe9a0');
  px(q,cx-rx+24,top+34,3,3,'#fff6d0');},
 drum(q,d){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS,mid=Y+Math.round(H*.45);
  px(q,X,Y,W,H,'#bdb59c');noise(q,X,Y,W,H,['#ada58c','#c9c1a8'],W*2,11);
  px(q,X,Y,W,5,'#e2dcc6');px(q,X,Y+5,W,2,'#3e4a55');px(q,X,mid,W,3,'#3e4a55');px(q,X,Y+H-6,W,6,'#3e4a55');
  for(let k=0;k<3;k++){const px0=X+Math.round(W*(k+.5)/3)-16;for(let r=0;r<8;r++)px(q,px0+r*2,mid-2-r,32-r*4,1,'#d2cab2');px(q,px0+11,mid-22,10,18,'#4a3a2a');px(q,px0+13,mid-26,6,5,'#4a3a2a');px(q,px0+2,mid-12,6,8,'#3a2e22');px(q,px0+24,mid-12,6,8,'#3a2e22');}
  for(let x=X+8;x<X+W-8;x+=28){for(const o of [0,10]){px(q,x+o,mid+4,6,Y+H-mid-10,'#d2cab2');px(q,x+o+5,mid+4,1,Y+H-mid-10,'#8c8a80');}
   if(x+28<X+W-8){px(q,x+18,mid+10,8,Y+H-mid-20,'#1c2340');}}
  px(q,X,Y,4,H,'#8c8a80');px(q,X+W-4,Y,4,H,'#6a6a60');}
});
function bxFacade(q,d,lv,pals,roof){const X=d.x*TS,Y=d.y*TS,W=d.w*TS,H=d.h*TS;let x=X;
 while(x<X+W){const w=Math.min(X+W-x,48+Math.floor(hash(x,1,d.x)*3)*16),pal=pals[Math.floor(hash(x,2,d.x)*pals.length)],top=Y+Math.floor(hash(x,3,d.x)*2)*8;
  px(q,x,top,w,Y+H-top,pal[0]);noise(q,x,top,w,Y+H-top,[pal[1]],w,x);
  if(pal[0]==='#8a4a3a'||pal[0]==='#8a3a28')for(let r=0;r<(Y+H-top)/4;r++)for(let bx=x+(r%2)*4;bx<x+w;bx+=8)px(q,bx,top+r*4,7,3,'#7a3e30');
  if(roof==='gable'){const st=hash(x,4,d.x)>.5;if(st){for(let k=0;k<4;k++)px(q,x+k*5,top-6-k*6,w-k*10,6,pal[0]);}else{for(let k=0;k<14;k++){const ww=Math.round((w-8)*Math.sqrt(1-k/14));px(q,x+(w-ww)/2,top-k*2,ww,2,pal[0]);}px(q,x+w/2-3,top-30,6,4,'#5b6670');}}
  else{px(q,x-1,top-10,w+2,10,'#3a3f4a');for(let lx=x+8;lx<x+w-10;lx+=18){px(q,lx,top-8,8,8,'#2a2e38');px(q,lx+1,top-7,6,5,hash(lx,top,1)>.6?'#f4e1b0':'#1a1d24');}px(q,x-2,top,w+4,3,'#8a8270');}
  for(let r=1;r<4;r++)px(q,x,top+r*44,w,2,'#5b6670');
  for(let wx=x+8;wx<x+w-14;wx+=16)for(let wy=top+10;wy<Y+H-30;wy+=44){if(hitSpot(lv,wx,wy,12,26))continue;px(q,wx-1,wy-2,14,2,'#5b6670');px(q,wx,wy,12,24,'#1a1830');px(q,wx+5,wy,2,24,pal[1]);px(q,wx,wy+11,12,1,pal[1]);if(hash(wx,wy,5)>.62){px(q,wx+1,wy+1,4,10,'#ffc870');px(q,wx+7,wy+1,4,10,'#ffc870');}px(q,wx-1,wy+24,14,2,'#5b6670');}
  px(q,x+w-1,top,1,Y+H-top,'#2a2430');x+=w;}}

function drawWater(q,X,Y,x,y,top){px(q,X,Y,16,16,'#123050');if(top){px(q,X,Y,16,4,'rgba(0,0,0,0)');q.clearRect(X,Y,16,4);px(q,X,Y+4,16,2,'#2a6aa8');}
 for(let k=0;k<3;k++){const wx=Math.floor(hash(x,y,k)*12),wy=(top?7:2)+Math.floor(hash(y,x,k)*8);px(q,X+wx,Y+wy,4,1,'#3a7ac0');}}

/* ============ ICÔNES BRUXELLES ============ */
function pline(q,x0,y0,x1,y1,col,w=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy;
 while(true){px(q,x0-(w>>1),y0-(w>>1),w,w,col);if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>-dy){err-=dy;x0+=sx;}if(e2<dx){err+=dx;y0+=sy;}}}
function pcirc(q,cx,cy,r,col){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.6)px(q,Math.round(cx+x),Math.round(cy+y),1,1,col);}
function drawAtomium(q,cx,cy,s=1,lit=true,dim=false){
 const P=[[0,-13],[11,-6.5],[11,6.5],[0,13],[-11,6.5],[-11,-6.5]].map(([x,y])=>[cx+x*s,cy+y*s]),C=[cx,cy],tube=dim?'#2e2a52':'#8a93a3',tw=Math.max(1,Math.round(s*1.2));
 pline(q,P[4][0],P[4][1],cx-17*s,cy+26*s,dim?'#26224a':'#5a6070',tw);pline(q,P[2][0],P[2][1],cx+17*s,cy+26*s,dim?'#26224a':'#5a6070',tw);pline(q,P[3][0],P[3][1],cx,cy+26*s,dim?'#26224a':'#5a6070',tw);
 for(let i=0;i<6;i++){const a=P[i],b=P[(i+1)%6];pline(q,a[0],a[1],b[0],b[1],tube,tw);pline(q,a[0],a[1],C[0],C[1],tube,tw);}
 const r=Math.round(4*s);for(const [x,y] of [...P,C]){pcirc(q,x,y,r+1,dim?'#1e1a3c':'#3a4050');pcirc(q,x,y,r,dim?'#3a3668':'#c9d0da');px(q,Math.round(x-r*.4),Math.round(y-r*.5),Math.max(1,s),Math.max(1,s),dim?'#6a66a0':'#ffffff');
  if(lit)for(let k=0;k<3;k++)px(q,Math.round(x-r*.5+k*r*.5),Math.round(y+r*.2),Math.max(1,s>>1||1),Math.max(1,s>>1||1),'#ffe9a0');}}
function drawHeli(g,X,Y,t,e){
 const X0=X;g.save();if(e.dir<0){g.translate(X+e.w,0);g.scale(-1,1);X=0;}
 const r=(x,y,w,h,c)=>px(g,X+x,Y+y,w,h,c);
 r(-14,8,22,3,'#141a30');r(-16,5,4,8,'#141a30');const tr=Math.floor(t/2)%2;r(-18,tr?4:8,8,1,'#8a93a8');
 r(8,4,26,13,'#1f2a4a');r(10,3,20,2,'#2c3a62');r(26,6,9,8,'#6fb7ff');r(27,7,4,3,'#c8e6ff');r(8,12,26,2,'#141a30');
 r(18,0,4,3,'#141a30');const bl=Math.floor(t/3)%3;r(bl===0?-4:bl===1?6:16,1,bl===1?36:28,1,'#c0c8d8');r(-6+bl*2,0,48-bl*4,1,'rgba(200,210,230,.4)');
 r(10,18,24,1,'#0b0f1c');r(13,16,1,2,'#0b0f1c');r(30,16,1,2,'#0b0f1c');
 r(20,16,4,2,'#fff6d0');
 if(Math.floor(t/20)%2)r(-16,4,2,2,'#ff4757');if(Math.floor(t/20+1)%2)r(32,15,2,2,'#7cff4f');
 g.restore();
 if(e.alarm&&Math.floor(t/5)%2)px(g,X0+20,Y+20,3,3,'#ff4757');}
function drawPalais(q,cx,cy,s=1,col='#8a8070'){const R=(x,y,w,h,c)=>px(q,Math.round(cx+x*s),Math.round(cy+y*s),Math.ceil(w*s),Math.ceil(h*s),c);
 R(-20,0,40,10,col);for(let x=-18;x<20;x+=4)R(x,1,1,8,'#5a5248');R(-14,-7,28,7,col);for(let x=-12;x<14;x+=3)R(x,-6,1,5,'#5a5248');
 R(-7,-12,14,5,col);R(-8,-12,16,1,'#a89c88');
 for(let y=-21;y<-12;y++){const w=Math.round(Math.sqrt(Math.max(0,81-(y+12)*(y+12)))) ;R(-w,y,w*2,1,col);}
 R(-1,-25,2,4,col);R(-2,-26,4,1,'#c9a24a');
 for(let x=-9;x<=9;x+=3)R(x,-21,1,9,'#4a4640');for(let y=-20;y<-12;y+=3)R(-9,y,18,1,'#4a4640');
 R(-20,10,40,1,'#4a4640');}
function drawMpis(q,cx,cy,s=1){const R=(x,y,w,h,c)=>px(q,Math.round(cx+x*s),Math.round(cy+y*s),Math.ceil(w*s),Math.ceil(h*s),c);
 R(-7,-14,14,18,'#6a6058');R(-6,-15,12,1,'#6a6058');R(-5,-16,10,1,'#6a6058');R(-5,-12,10,12,'#3e3830');
 R(-2,-4,4,4,'#8a8070');R(-1,-10,2,2,'#b07c3c');R(-1,-8,2,4,'#b07c3c');R(-2,-7,1,2,'#b07c3c');R(1,-7,1,2,'#b07c3c');
 R(1,-6,1,1,'#7fc8ff');R(2,-5,1,1,'#7fc8ff');R(3,-4,1,1,'#7fc8ff');R(3,-3,1,1,'#7fc8ff');R(3,-2,1,1,'#7fc8ff');
 R(-6,0,12,3,'#5a5248');R(-5,1,10,1,'#3a6a9a');R(-8,3,16,1,'#2a2830');for(let x=-7;x<=7;x+=2)R(x,-1,1,4,'#22202a');}
function drawMetroSign(q,cx,cy,s=1){px(q,cx-7*s,cy-7*s,14*s,14*s,'#ffffff');px(q,cx-6*s,cy-6*s,12*s,12*s,'#1f5fb8');text(q,'M',cx-2*s,cy-3*s,'#ffffff',s,false);}
function drawBarge(q,cx,cy,s=1){const R=(x,y,w,h,c)=>px(q,Math.round(cx+x*s),Math.round(cy+y*s),Math.ceil(w*s),Math.ceil(h*s),c);
 R(-12,0,24,3,'#3a2224');R(-11,3,22,1,'#3a2224');R(-12,0,24,1,'#c33b4b');R(4,-4,6,4,'#d8d0c0');R(5,-3,2,1,'#ffd36b');R(-9,-1,10,1,'#6a4a3a');}
function drawAerschot(q,cx,cy,s=1){const R=(x,y,w,h,c)=>px(q,Math.round(cx+x*s),Math.round(cy+y*s),Math.ceil(w*s),Math.ceil(h*s),c);
 R(-18,0,36,9,'#6a3022');for(let x=-15;x<16;x+=10){R(x,3,6,6,'#2a1418');R(x+1,4,4,4,(x/10|0)%2?'#ff4fd8':'#b05cff');}
 R(-16,-4,30,4,'#9aa3b1');R(-16,-4,30,1,'#c8d0dc');R(-13,-3,4,2,'#22314a');R(-6,-3,4,2,'#22314a');R(1,-3,4,2,'#22314a');R(8,-3,4,2,'#22314a');R(-18,-1,36,1,'#4a4a52');}

/* ============ CARTE ============ */
let mapBg=null;
function blob(q,cx,cy,rx,ry,col,seed){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry)+(hash(x+cx,y+cy,seed)-.5)*.25;if(d<1)px(q,cx+x,cy+y,1,1,col);}}
function makeMapBg(){
 const c=mk(VW,VH),q=c.getContext('2d');px(q,0,0,VW,VH,'#110e22');
 for(let i=0;i<900;i++)px(q,Math.floor(hash(i,7,1)*VW),Math.floor(hash(i,8,1)*VH),1,1,hash(i,9,1)>.7?'#1d1a38':'#171430');
 q.globalAlpha=1;for(let x=-240;x<VW+40;x+=18)pline(q,x,0,x+130,VH,'#1a1734');for(let y=8;y<VH;y+=16)pline(q,0,y,VW,y-30,'#1a1734');
 blob(q,140,40,38,24,'#15331f',1);blob(q,300,196,34,20,'#15331f',2);blob(q,372,214,44,30,'#122a1b',3);blob(q,232,110,7,5,'#1c4429',4);blob(q,60,70,22,14,'#15331f',5);
 const canal=[[30,224],[110,174],[150,150],[170,118],[178,96],[196,52],[220,0]];
 for(let i=0;i<canal.length-1;i++){pline(q,canal[i][0],canal[i][1],canal[i+1][0],canal[i+1][1],'#1b4a78',8);}
 for(let i=0;i<canal.length-1;i++){pline(q,canal[i][0],canal[i][1],canal[i+1][0],canal[i+1][1],'#2a6aa8',2);}
 const rail=[[320,0],[270,44],[250,78],[226,112],[200,144],[176,172],[136,224]];
 for(let i=0;i<rail.length-1;i++)pline(q,rail[i][0],rail[i][1],rail[i+1][0],rail[i+1][1],'#4a4660',3);
 for(let i=0;i<rail.length-1;i++)for(let t=0;t<1;t+=.08){const x=rail[i][0]+(rail[i+1][0]-rail[i][0])*t,y=rail[i][1]+(rail[i+1][1]-rail[i][1])*t;px(q,Math.round(x)-1,Math.round(y),3,1,'#8a86a0');}
 const pent=[[176,92],[232,84],[254,120],[226,154],[174,142]];q.fillStyle='#1a1634';q.beginPath();pent.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill();
 for(let i=0;i<5;i++){const a=pent[i],b=pent[(i+1)%5];pline(q,a[0],a[1],b[0],b[1],'#3d3668',3);}
 const m1=[[50,140],[120,132],[205,122],[286,112],[360,100]];for(let i=0;i<m1.length-1;i++)pline(q,m1[i][0],m1[i][1],m1[i+1][0],m1[i+1][1],'#c8509a',2);
 for(let i=0;i<5;i++){const a=pent[i],b=pent[(i+1)%5];for(let t=0;t<1;t+=.12)px(q,Math.round(a[0]+(b[0]-a[0])*t)+2,Math.round(a[1]+(b[1]-a[1])*t)+2,2,2,'#3a8ad0');}
 for(const [x,y] of [[96,136],[350,101]])drawMetroSign(q,x,y,1);
 const lab=(t,x,y,col='#3e3870')=>text(q,t,x,y,col,1,false);
 lab('LAEKEN',226,22);lab('MOLENBEEK',84,118);lab('ANDERLECHT',40,196);lab('SCHAERBEEK',282,46);lab('IXELLES',262,176);lab('ETTERBEEK',316,128);lab('FORET DE SOIGNES',290,214,'#24452e');
 text(q,'BRUXELLES',8,7,'#ffd319',2);text(q,'BY NIGHT',8,24,'#2de2e6',1);
 px(q,VW-22,8,12,14,'#1a1734');text(q,'N',VW-19,12,'#9b92c4',1,false);pline(q,VW-16,24,VW-16,34,'#9b92c4');
 drawAtomium(q,140,32,1);drawAerschot(q,262,66,1);drawPalais(q,236,180,.8);drawMpis(q,222,118,1);drawBarge(q,92,186,1);drawMetroSign(q,318,92,1);
 return c;}
const STAR=['00100','01110','11111','01110','01010'];
function star(q,x,y,col){STAR.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')px(q,x+i,y+j,1,1,col);}));}
const UNLOCK={1:0,2:0,3:1,4:3,5:4};
const doneCount=()=>LEVELS.filter(l=>!l.hidden&&G.prog.done[l.id]).length;
const NMAIN=()=>LEVELS.filter(l=>!l.hidden).length;
const unlocked=l=>l.hidden?!!G.prog.key:l.boss?LEVELS.filter(x=>!x.boss&&!x.hidden).every(x=>G.prog.done[x.id]):doneCount()>=UNLOCK[l.stars];
function drawMap(){
 if(!mapBg)mapBg=makeMapBg();const q=mapCtx;q.imageSmoothingEnabled=false;q.drawImage(mapBg,0,0);const t=G.t;
 LEVELS.forEach((l,i)=>{const [x,y]=l.map,sel=i===G.mapSel,done=!!G.prog.done[l.id],ok=unlocked(l);
  const col=done?'#7cff4f':ok?'#ff3fa4':'#4a4560';
  if(sel){const r=9+Math.round((Math.sin(t/8)+1)*2);for(let a=0;a<24;a++){const an=a/24*Math.PI*2;px(q,Math.round(x+Math.cos(an)*r),Math.round(y+Math.sin(an)*r),1,1,'#ffd319');}}
  pcirc(q,x,y,5,'#0b0a12');pcirc(q,x,y,4,col);px(q,x-1,y+5,3,3,'#0b0a12');px(q,x,y+5,1,2,col);
  if(done){px(q,x-2,y,1,1,'#0b0a12');px(q,x-1,y+1,1,1,'#0b0a12');px(q,x,y,1,1,'#0b0a12');px(q,x+1,y-1,1,1,'#0b0a12');px(q,x+2,y-2,1,1,'#0b0a12');}
  else if(!ok){px(q,x-2,y-1,5,4,'#0b0a12');px(q,x-1,y-3,3,2,'#0b0a12');}
  const name=(l.hidden&&!G.prog.key)?'???':norm(l.short),w=textW(name),lx=Math.round(clamp(x-w/2,2,VW-w-2)),ly=y+10;
  px(q,lx-2,ly-2,w+4,18,'rgba(5,3,15,.82)');text(q,name,lx,ly,sel?'#ffd319':ok?'#f1ecff':'#6a6488',1,false);
  for(let k=0;k<5;k++)star(q,Math.round(x-14+k*6),ly+9,k<l.stars?(ok?'#ffd319':'#6a5a30'):'#2a2640');});
 const tot=LEVELS.reduce((a,l)=>a+(G.prog.best[l.id]||0),0),dn=doneCount();
 const s1=`SPOTS ${dn}/${NMAIN()}`,s2=`SCORE ${tot}`;px(q,VW-112,VH-26,108,22,'rgba(5,3,15,.85)');text(q,s1,VW-106,VH-22,'#7cff4f',1,false);text(q,s2,VW-106,VH-12,'#ffd319',1,false);
}
function updateMapInfo(){const l=LEVELS[G.mapSel],done=!!G.prog.done[l.id],ok=unlocked(l);
 $('#mpName').textContent=(l.hidden&&!G.prog.key)?'???':l.name;$('#mpQ').textContent=l.quartier;$('#mpStars').textContent='★'.repeat(l.stars)+'☆'.repeat(5-l.stars);
 $('#mpDesc').textContent=ok?l.desc:l.hidden?"Un spot secret… Il te faut une clé passe-partout. Ouvre l'œil pendant tes missions : une bulle mystérieuse apparaît parfois.":l.boss?"Verrouillé : signe les 7 spots de la nuit pour affronter L'Effaceur.":`Verrouillé : réussis encore ${UNLOCK[l.stars]-doneCount()} spot${UNLOCK[l.stars]-doneCount()>1?'s':''} pour débloquer ce lieu.`;
 $('#mpState').textContent=done?`RÉUSSI · meilleur score ${G.prog.best[l.id]}`:ok?'À FAIRE':'VERROUILLÉ';
 $('#mpState').style.color=done?'#7cff4f':ok?'#ff3fa4':'#6a6488';
 {const c=G.prog.carry;if(ok&&c)$('#mpState').textContent+=` · TU PARS AVEC ${'♥'.repeat(c.lives)} · PEINTURE ${c.paint}`;const pk=G.prog.perks||[];if(pk.length)$('#mpState').textContent+=' · BONUS : '+pk.map(k=>PERKS[k].name).join(', ');}
 const b=$('#btnGoSpot');b.disabled=!ok;b.textContent=done?'Rejouer ce spot':'Y aller';
 $('#btnFinal').style.display=doneCount()===NMAIN()?'':'none';}
function openMap(){window.LM&&LM.pause(false);window.LM&&LM.stop(.6);G.state='map';G.lv=null;if(!unlocked(LEVELS[G.mapSel])||G.prog.done[LEVELS[G.mapSel].id]){const nx=LEVELS.findIndex(l=>unlocked(l)&&!G.prog.done[l.id]);if(nx>=0)G.mapSel=nx;}
 updateMapInfo();showOv('ovMap');}
function saveProg(){try{localStorage.setItem('grun-bxl',JSON.stringify({prog:G.prog,blaze:G.blaze,style:G.style}));}catch(e){}}
function loadProg(){try{const d=JSON.parse(localStorage.getItem('grun-bxl')||'null');if(d&&d.prog){G.prog=d.prog;if(d.blaze)$('#blaze').value=d.blaze;if(d.style&&STY[d.style])G.style=d.style;}}catch(e){}}
function countSpots(D){let n=0;const B=new Proxy({},{get:(t,k)=>k==='spot'?()=>{n++;}:()=>{}});D.build(B,(D.h||14)-2);return n;}

/* ============ PARALLAX ============ */
const sky=mk(VW,VH);(()=>{const q=sky.getContext('2d'),gr=q.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#07051a');gr.addColorStop(1,'#33195a');q.fillStyle=gr;q.fillRect(0,0,VW,VH);
 for(let i=0;i<70;i++)px(q,Math.floor(hash(i,1,2)*VW),Math.floor(hash(i,2,3)*VH*.6),1,1,hash(i,3,4)>.8?'#fff':'#9d94d8');
 q.fillStyle='#f4ecd0';q.beginPath();q.arc(320,38,14,0,7);q.fill();px(q,314,32,4,3,'#d8cfb0');px(q,322,42,5,3,'#d8cfb0');})();
const PARC={};
function makeParallax(theme){if(PARC[theme])return PARC[theme];
 const far=mk(512,VH),mid=mk(512,VH),f=far.getContext('2d'),m=mid.getContext('2d');
 if(BXP[theme]){BXP[theme](f,m);return PARC[theme]={far,mid};}
 for(let x=0;x<512;x+=12+Math.floor(hash(x,1,9)*14)){const w=14+Math.floor(hash(x,2,9)*18),h=40+Math.floor(hash(x,3,9)*(theme==='billboard'?110:70));px(f,x,VH-h,w,h,'#17123a');
  for(let wy=VH-h+5;wy<VH-4;wy+=7)for(let wx=x+3;wx<x+w-3;wx+=5)if(hash(wx,wy,7)>.78)px(f,wx,wy,2,3,'#c9a24a');
  if(theme==='billboard'&&h>120)px(f,x+w/2,VH-h-3,2,2,'#ff4757');}
 if(theme==='depot'){px(m,0,VH-40,512,40,'#2a1628');for(let x=8;x<512;x+=40){px(m,x,VH-30,22,30,'#140a14');px(m,x+4,VH-26,14,12,hash(x,1,5)>.5?'#ff4fd8':'#b05cff');}for(let x=0;x<512;x+=64){px(m,x+8,60,3,VH-60,'#211a40');px(m,x,62,20,2,'#211a40');}px(m,0,64,512,1,'#2a2250');for(let x=10;x<512;x+=140){px(m,x,VH-58,110,26,'#1f1940');for(let i=x+6;i<x+104;i+=18)px(m,i,VH-52,10,6,'#2b2456');}}
 else if(theme==='street'){let x=0;while(x<512){const w=40+Math.floor(hash(x,4,1)*24),h=90+Math.floor(hash(x,5,1)*50),y=VH-h;px(m,x,y,w,h,'#221a42');
   for(let s=0;s<4;s++)px(m,x+s*4,y-4-s*4,w-s*8,4,'#221a42');
   for(let wy=y+10;wy<VH-20;wy+=18)for(let wx=x+6;wx<x+w-10;wx+=12)px(m,wx,wy,6,10,hash(wx,wy,8)>.65?'#e8a24a':'#2a2252');x+=w+2;}
  const tx=380;px(m,tx,VH-150,24,150,'#1a1338');px(m,tx+4,VH-176,16,26,'#1a1338');px(m,tx+8,VH-196,8,20,'#1a1338');px(m,tx+11,VH-210,2,14,'#1a1338');for(let y=VH-140;y<VH-20;y+=14)px(m,tx+9,y,6,8,'#e8a24a');}
 else if(theme==='highway'){px(m,0,70,512,10,'#1d1838');for(let x=0;x<512;x+=90)px(m,x+30,80,14,VH-80,'#1a1534');for(let x=0;x<512;x+=37)px(m,x,72,6,2,hash(x,1,1)>.5?'#ffcf7a':'#ff4757');}
 else if(theme==='canal'){for(let x=0;x<512;x+=128){px(m,x,VH-92,90,60,'#201a3e');for(let k=0;k<5;k++)px(m,x+k*18,VH-100+(k%2)*4,18,8,'#201a3e');for(let wy=VH-84;wy<VH-40;wy+=12)for(let wx=x+6;wx<x+84;wx+=10)if(hash(wx,wy,3)>.6)px(m,wx,wy,5,6,'#c99a4a');}
  px(m,0,VH-120,512,6,'#1c1838');for(let x=20;x<512;x+=110){px(m,x,VH-114,8,80,'#1c1838');}for(let x=0;x<512;x+=29)px(m,x,VH-122,3,2,'#ffcf7a');}
 else if(theme==='palais'){for(let x=0;x<512;x+=60){const h=60+Math.floor(hash(x,2,2)*40);px(m,x,VH-h,40,h,'#1d1640');}}
 else if(theme==='atomium'){drawAtomium(m,300,VH-120,3,true,true);for(let x=0;x<512;x+=44)if(x<200||x>400){const h=40+Math.floor(hash(x,3,3)*40);px(m,x,VH-h,34,h,'#1d1640');}}
 else if(theme==='metro'){}
 else{for(let x=0;x<512;x+=30){const h=100+Math.floor(hash(x,9,9)*80);px(m,x,VH-h,24,h,'#1d1640');for(let wy=VH-h+6;wy<VH;wy+=8)for(let wx=x+4;wx<x+20;wx+=6)if(hash(wx,wy,4)>.7)px(m,wx,wy,3,4,'#9a7ad8');}}
 return PARC[theme]={far,mid};}

/* ============ GAME STATE ============ */
const G={crew:[],style:'throw',state:'title',time:0,caughtLevel:0,li:0,lives:3,score:0,paint:60,blaze:'DEMA',toasts:[],parts:[],clouds:[],floats:[],cam:{x:0,y:0},shake:0,t:0,allPieces:[],prog:{done:{},best:{}},mapSel:0};
const P={x:0,y:0,w:10,h:22,vx:0,vy:0,onGround:false,facing:1,climb:false,hidden:false,spraying:false,coyote:0,jbuf:0,drop:0,inv:0,anim:0,cool:0,sprayAnim:0};
const I={},prev={},kb={};let touch={};

function startLevel(i,fresh){
 G.li=i;G.lv=buildLevel(i);G.time=0;G.caughtLevel=0;G.parts=[];G.clouds=[];G.floats=[];G.toasts=[];
 if(fresh){G.levelScore0=G.score;G.levelPaint0=G.paint;}
 G.alert=0;G.reinf=0;G.rush=false;P.splats=[];G.crew=[];G.crewIntro=0;hardInit();
 if(G.lv.def.crew){G.lv.spots.filter(s=>s.crew).forEach((sp,k)=>G.crew.push({name:sp.crew.name,col:sp.crew.col,spot:sp,x:-20-k*18,y:(G.lv.h-2)*TS-22,state:'walk',facing:1,duck:0,anim:0,delay:20+k*35,rate:1/(60*(22+k*3)),seen:0}));}
 {const k=G.lv.def.stars-1;for(const e of G.lv.enemies){e.sp*=1+.08*k;e.ch*=1+.08*k;e.range*=1+.1*k;e.nerv=0;}}
 const lv=G.lv;G.check={x:lv.start.x*TS+3,y:lv.start.f*TS-P.h};respawn(true);
 const D=lv.def;$('#inNum').textContent=`${D.quartier.toUpperCase()} · ${'★'.repeat(D.stars)}`;$('#inName').textContent=D.name;$('#inDesc').textContent=D.desc;
 $('#inObj').innerHTML=`<span>OBJECTIF</span> ${D.obj}<br><span>STYLE</span> ${STY[G.style].name} (${STY[G.style].info})<br><span>TEMPS</span> ${D.time} s pour un bonus maximum`;
 showOv('ovIntro');G.state='intro';
}
function respawn(full){
 G.lv.enemies=G.lv.enemies.filter(e=>!e.reinf);G.alert=0;
 Object.assign(P,{x:G.check.x,y:G.check.y,vx:0,vy:0,climb:false,hidden:false,onGround:false,inv:full?0:100,facing:1});
 for(const e of G.lv.enemies){e.x=e.sx;e.y=e.sy;e.state='patrol';e.dir=-1;e.timer=0;e.excl=0;e.alarm=0;}
 G.clouds=[];snapCam();hardRespawn();
}
function snapCam(){const lv=G.lv;G.cam.x=clamp(P.x-VW/2,0,lv.w*TS-VW);G.cam.y=clamp(P.y-VH/2,0,lv.h*TS-VH);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function toast(t,col='#ffd319'){if(G.toasts.length&&G.toasts[G.toasts.length-1].t===t)return;G.toasts.push({t,col,life:150});if(G.toasts.length>3)G.toasts.shift();}
let lastToast={};function toastOnce(t,col){const n=G.t;if(lastToast[t]&&n-lastToast[t]<180)return;lastToast[t]=n;toast(t,col);}
function float(x,y,t,col){G.floats.push({x,y,t,col,life:60});}

/* ============ PHYSICS ============ */
function moveX(e){const lv=G.lv;e.x+=e.vx;const t0=Math.floor(e.y/TS),t1=Math.floor((e.y+e.h-.01)/TS);
 if(e.vx>0){const tx=Math.floor((e.x+e.w-.01)/TS);for(let ty=t0;ty<=t1;ty++)if(solid(tile(lv,tx,ty))){e.x=tx*TS-e.w;e.vx=0;break;}}
 else if(e.vx<0){const tx=Math.floor(e.x/TS);for(let ty=t0;ty<=t1;ty++)if(solid(tile(lv,tx,ty))){e.x=(tx+1)*TS;e.vx=0;break;}}}
function moveY(e){const lv=G.lv;e.y+=e.vy;e.onGround=false;const l=Math.floor(e.x/TS),r=Math.floor((e.x+e.w-.01)/TS);
 if(e.vy>0){const ty=Math.floor((e.y+e.h-.01)/TS),pb=e.y+e.h-e.vy;
  for(let tx=l;tx<=r;tx++){const c=tile(lv,tx,ty),ow=(c==='='||c==='-'||(c==='H'&&tile(lv,tx,ty-1)!=='H'));
   if(solid(c)||(ow&&pb<=ty*TS+.5&&!(e.drop>0))){e.y=ty*TS-e.h;e.vy=0;e.onGround=true;break;}}}
 else if(e.vy<0){const ty=Math.floor(e.y/TS);for(let tx=l;tx<=r;tx++)if(solid(tile(lv,tx,ty))){e.y=(ty+1)*TS;e.vy=0;break;}}}
function onOneWay(){const lv=G.lv,ty=Math.floor((P.y+P.h+1)/TS);for(let tx=Math.floor(P.x/TS);tx<=Math.floor((P.x+P.w-.01)/TS);tx++){const c=tile(lv,tx,ty);if(c==='='||c==='-')return true;}return false;}
function touchTile(e,ch){const lv=G.lv;for(let ty=Math.floor((e.y+4)/TS);ty<=Math.floor((e.y+e.h-1)/TS);ty++)for(let tx=Math.floor((e.x+2)/TS);tx<=Math.floor((e.x+e.w-3)/TS);tx++)if(tile(lv,tx,ty)===ch)return true;return false;}

/* ============ VISION ============ */
function clearLine(x0,y0,x1,y1){const lv=G.lv,d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/4);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(solid(tile(lv,Math.floor(x/TS),Math.floor(y/TS))))return false;}return true;}
const heliSway=e=>Math.sin(G.t/70+e.sx*.01)*.45;
function sees(e){
 if(P.hidden||P.inCrowd||e.state==='stun'||G.state!=='play')return false;
 const cap=hasPerk('capuche')?.8:1;
 const ex=e.x+e.w/2,ey=e.y+(e.type==='dog'?4:6),pxx=P.x+P.w/2,py=P.y+8,dx=pxx-ex,dy=py-ey;
 if(e.type==='drone'){const sl=e.heli?heliSway(e):0;return dy>0&&dy<e.range*cap&&Math.abs(dx-dy*sl)<14+dy*(e.cone||.42)&&clearLine(ex,ey,pxx,py);}
 const range=(e.state==='chase'?e.range*1.3:e.range)*cap;
 if(Math.abs(dx)>range)return false;
 if(Math.sign(dx)!==e.dir&&Math.abs(dx)>8)return false;
 if(Math.abs(dy)>Math.abs(dx)*.45+16)return false;
 return clearLine(ex,ey,pxx,py);}

/* ============ DIFFICULTÉS AVANCÉES · BONUS · BOSS ============ */
const PERKS={
 baskets:{name:'BASKETS',desc:'+10 % de vitesse'},
 bombe:{name:'GROSSE BOMBE',desc:'peinture -20 %, recharges +10'},
 capuche:{name:'CAPUCHE',desc:'les gardes te voient 20 % moins loin'},
 fumi:{name:'FUMIGÈNE',desc:'nuage plus grand, aveugle plus longtemps'},
 vie:{name:'4E VIE',desc:'4 cœurs au début de chaque mission'}};
const PERK_TIERS=[2,4,6];
const hasPerk=k=>!!(G.prog&&G.prog.perks&&G.prog.perks.includes(k));
const maxLives=()=>hasPerk('vie')?4:3;
const hardLv=()=>G.li>=2;
function perkDue(){const t=G.prog.perkTier||0;return t<PERK_TIERS.length&&doneCount()>=PERK_TIERS[t];}
function showPerk(then){const own=G.prog.perks||[];const pick=Object.keys(PERKS).filter(k=>!own.includes(k)).sort(()=>Math.random()-.5).slice(0,3);
 if(!pick.length){then();return;}
 $('#perkBtns').innerHTML=pick.map(k=>`<button class="pink" data-k="${k}">${PERKS[k].name}<br><small style="font-size:7px;opacity:.85">${PERKS[k].desc}</small></button>`).join('');
 $('#perkBtns').querySelectorAll('button').forEach(b=>b.onclick=()=>{G.prog.perks=[...own,b.dataset.k];G.prog.perkTier=(G.prog.perkTier||0)+1;saveProg();beep(880,.1);hideOv();then();});
 showOv('ovPerk');}
function hardInit(){const lv=G.lv,D=lv.def;G.hz={cars:[],carT:60,train:{state:'idle',t:300,x:0},bo:0,crowdX:-260,can2:false};P.clog=0;P.wet=0;P.inCrowd=false;
 lv.spots.forEach(s=>{s.lastPaint=0;s.drip=0;});
 G.boss=D.boss?{x:(lv.w-8)*TS,y:(lv.h-2)*TS-26,w:14,h:26,dir:-1,hp:3,phase:1,state:'walk',t:0,jet:0,heat:0,stun:0,anim:0,ko:false,sx:(lv.w-8)*TS,erasing:null}:null;
 if(D.boss)setTimeout(()=>{if(G.lv===lv){toast("L'EFFACEUR ARRIVE AVEC SON KARCHER !",'#ff4757');if(G.prog.indelible)toast('TA BOMBE INDÉLÉBILE RÉSISTE AU KARCHER !','#b46cff');}},600);}
function hardRespawn(){if(!G.hz)return;P.clog=0;P.wet=0;const T=G.hz.train;T.state='idle';T.t=240;G.hz.cars=[];
 if(G.boss&&!G.boss.ko){G.boss.x=G.boss.sx;G.boss.state='walk';G.boss.stun=60;G.boss.t=0;}}
function hardBlock(spot,sp){const lv=G.lv;
 if(P.clog>0){if(sp){P.clog--;beep(300+P.clog*90,.05,'square');for(let k=0;k<5;k++)G.parts.push({x:P.x+P.w/2+P.facing*6,y:P.y+8,vx:(Math.random()-.5)*2,vy:-Math.random()*2,life:14,col:'#ffd319'});
   if(P.clog===0){toast('ÇA REPART !','#7cff4f');beep(900,.08);}}return true;}
 if(spot.need2&&spot.prog>=.5&&!G.hz.can2){toastOnce('IL TE FAUT LA BOMBE CYAN POUR FINIR !','#2de2e6');return true;}
 if(lv.def.boss&&G.boss&&!G.boss.ko&&lv.spots.filter(s=>s.done).length>=2){toastOnce("METS L'EFFACEUR K.O. D'ABORD !",'#ff4757');return true;}
 if(hardLv()&&Math.random()<1/(60*(11-lv.def.stars))){P.clog=4;toast('BOMBE BOUCHÉE ! SECOUE-LA : SPRAY x4','#ffd319');beep(160,.2,'sawtooth');return true;}
 spot.lastPaint=G.time;spot.drip=0;return false;}
function hardPre(){const lv=G.lv,D=lv.def,H=G.hz;let slip=1,mul=hasPerk('baskets')?1.1:1,push=0;P.inCrowd=false;
 const feet=P.y+P.h,ground=(lv.h-2)*TS;
 if(D.rain){slip=.35;for(const [a,b] of D.puddles||[])if(P.x+P.w>a*TS&&P.x<(b+1)*TS&&Math.abs(feet-ground)<3)slip=.07;}
 if(P.wet>0){P.wet--;slip=Math.min(slip,.12);}
 if(D.demo){const c0=H.crowdX,c1=H.crowdX+170;if(P.x+P.w>c0&&P.x<c1&&Math.abs(feet-ground)<4){P.inCrowd=true;mul*=.5;push=.3;}}
 G.slip=slip;G.spdMul=mul;G.push=push;}
function hardPost(){const lv=G.lv,D=lv.def,H=G.hz,ground=(lv.h-2)*TS;
 if(hardLv())for(const s of lv.spots){if(s.done||s.crew||s.prog<=0||s.prog>=1)continue;
  if(G.time-s.lastPaint>150&&!(G.boss&&G.boss.erasing===s)){s.drip=(s.drip||0)+1;s.prog=Math.max(0,s.prog-.00045*(G.prog.indelible?.3:1));if(s.drip===1)toastOnce('TON TAG COULE : REVIENS LE FINIR !','#ff7b1c');}}
 if(D.traffic){const [a,b]=D.traffic;if(--H.carT<=0){const big=Math.random()<.25;H.cars.push({x:(b+1)*TS,y:ground-(big?20:14),w:big?44:30,h:big?20:14,sp:big?1.8:2.2+Math.random()*1.3,col:big?'#e8e2c8':['#e8c040','#2a6ab0','#c03a3a','#dadde0','#3a3a44'][Math.floor(Math.random()*5)],big});H.carT=60+Math.floor(Math.random()*80);}
  for(const c of H.cars){c.x-=c.sp;if(P.inv===0&&!P.hidden&&overlap(P,c)){P.vx=-4.2;P.vy=-3.4;P.onGround=false;P.inv=70;G.paint=Math.max(0,G.paint-10);G.shake=8;toast('KLAXON ! LA VOITURE TE BOUSCULE','#ff7b1c');beep(330,.15,'square');setTimeout(()=>beep(277,.2,'square'),130);}}
  H.cars=H.cars.filter(c=>c.x+c.w>a*TS);}
 if(D.trains){const [a,b]=D.trains,T=H.train;T.t--;
  if(T.state==='idle'&&T.t<=0){T.state='warn';T.t=110;if(!H.trainSeen){H.trainSeen=1;toast('ATTENTION : RAME EN APPROCHE !','#ffd319');}}
  else if(T.state==='warn'){if(T.t%20===0)beep(880,.06,'square',.02);if(T.t<=0){T.state='pass';T.x=(b+1)*TS+20;beep(140,.6,'sawtooth',.04);}}
  else if(T.state==='pass'){T.x-=9;const x0=Math.max(T.x,a*TS),x1=Math.min(T.x+330,(b+1)*TS),tr={x:x0,y:ground-30,w:x1-x0,h:30};
   if(tr.w>0&&P.inv===0&&!P.hidden&&overlap(P,tr)){T.state='idle';T.t=300;caught('LA RAME !');return true;}
   if(T.x+330<a*TS){T.state='idle';T.t=240+Math.floor(Math.random()*120);}}}
 if(D.demo){H.crowdX+=.45;if(H.crowdX>lv.w*TS+40)H.crowdX=-260;}
 if(D.can2&&!H.can2){const c={x:D.can2*TS+4,y:ground-12,w:8,h:12};if(overlap(P,c)){H.can2=true;toast('BOMBE CYAN RÉCUPÉRÉE !','#2de2e6');beep(660,.07);setTimeout(()=>beep(1180,.1),80);}}
 if(D.keyBubble&&!G.prog.key){const ph=G.time%3600;H.kbOn=ph>=1500&&ph<2700;if(ph===1500)toast('UNE BULLE MYSTÉRIEUSE EST APPARUE PRÈS DU DÔME…','#b46cff');
  if(H.kbOn){const [kx,ky]=D.keyBubble,b={x:kx*TS-4,y:ky*TS-6+Math.sin(G.time/20)*4,w:24,h:24};if(overlap(P,b)){G.prog.key=true;saveProg();toast('CLÉ PASSE-PARTOUT !','#ffd319');toast("UN SPOT CACHÉ S'OUVRE SUR LA CARTE",'#b46cff');
   for(let k=0;k<30;k++)G.parts.push({x:b.x+12,y:b.y+12,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,life:40,col:k%2?'#ffd319':'#b46cff'});beep(660,.08);setTimeout(()=>beep(880,.08),90);setTimeout(()=>beep(1320,.15),180);}}}
 if(D.blackout){H.bo=(G.time+600)%1560;if(H.bo===1190)toast('COUPURE DE COURANT !','#ffd319');if(H.bo===0&&G.time>700)toast('LE COURANT REVIENT','#7cff4f');}
 if(G.boss&&bossUpdate())return true;
 return false;}
function bossUpdate(){const B=G.boss,lv=G.lv,done=lv.spots.filter(s=>s.done).length;B.anim+=.1;if(B.ko)return false;
 const phase=Math.min(3,1+done);if(phase!==B.phase){B.phase=phase;toast(phase===2?"PHASE 2 : IL SORT LE JET D'EAU !":"PHASE 3 : AVEUGLE-LE QUAND IL SURCHAUFFE !",'#ff4757');G.shake=10;beep(220,.3,'sawtooth');}
 if(B.stun>0){B.stun--;B.jet=0;B.erasing=null;return false;}
 const pcx=P.x+P.w/2,bcx=B.x+B.w/2,tgt=lv.spots.filter(s=>!s.done&&s.prog>.02).sort((a,b)=>b.prog-a.prog)[0];
 B.t++;let goal=pcx,mode='walk';
 if(phase===1){goal=tgt?tgt.x+tgt.w/2:pcx;}
 else{const cyc=B.t%420;if(phase===3&&cyc>=290)mode='heat';else if(cyc<230||!tgt)mode='chase';else goal=tgt.x+tgt.w/2;}
 B.state=mode;B.jet=0;
 if(mode==='heat'){B.heat=1;B.erasing=null;if(B.t%420===290){toast('IL SURCHAUFFE : SPRAY !','#ffd319');}if(G.t%5===0)G.parts.push({x:bcx-B.dir*6+(Math.random()-.5)*6,y:B.y+8,vx:(Math.random()-.5)*.4,vy:-1.1,life:30,col:'#e8eef8'});}
 else{B.heat=0;const near=tgt&&mode!=='chase'&&Math.abs(tgt.x+tgt.w/2-bcx)<tgt.w/2+18;
  if(near){B.erasing=tgt;tgt.prog=Math.max(0,tgt.prog-.0032*(G.prog.indelible?.35:1));if(G.t%3===0)G.parts.push({x:tgt.x+tgt.w*tgt.prog,y:tgt.y+6+Math.random()*(tgt.h-12),vx:(Math.random()-.5),vy:Math.random()*.6,life:20,col:Math.random()<.5?'#ffffff':'#9fd8ff'});toastOnce("L'EFFACEUR NETTOIE TON TAG !",'#9fd8ff');}
  else{B.erasing=null;const d=goal-bcx;if(Math.abs(d)>4){B.dir=Math.sign(d);B.x+=B.dir*(mode==='chase'?1.4:1.05)*(1+.12*(phase-1));}}
  if(phase>=2&&mode==='chase'&&!P.hidden&&Math.abs(pcx-bcx)<150&&Math.abs((P.y+P.h)-(B.y+B.h))<26&&Math.sign(pcx-bcx)===B.dir){B.jet=Math.abs(pcx-bcx);if(P.inv===0){P.vx+=B.dir*.55;P.wet=90;G.paint=Math.max(0,G.paint-.15);if(G.t%25===0)beep(1900,.05,'sawtooth',.01);}}}
 B.x=clamp(B.x,8,lv.w*TS-B.w-8);
 if(P.inv===0&&!P.hidden&&overlap(P,B)){caught('NETTOYÉ AU KARCHER !');return true;}
 for(const c of G.clouds){if(Math.hypot(bcx-c.x,B.y+10-c.y)>=c.r+12)continue;c.life=0;
  if(B.heat){B.hp--;B.stun=150;B.heat=0;G.shake=12;beep(200,.3,'sawtooth');G.score+=500;float(B.x,B.y-10,'TOUCHÉ !','#ff3fa4');
   if(B.hp<=0){B.ko=true;B.jet=0;B.erasing=null;toast("L'EFFACEUR EST K.O. !",'#7cff4f');toast('FINIS TA DERNIÈRE PIÈCE ET FILE','#7cff4f');G.score+=1500;}}
  else{float(B.x,B.y-10,'MASQUE !','#9fd8ff');toastOnce("IL A SON MASQUE : ATTENDS QU'IL SURCHAUFFE",'#9fd8ff');}}
 return false;}
/* ----- rendu ----- */
function hardBack(cx,cy,t){const lv=G.lv,D=lv.def,H=G.hz;if(!H)return;const gy=(lv.h-2)*TS-cy;
 for(const s of lv.spots){if(!s.drip||s.prog<=0||s.done)continue;const col=PALS[(G.li*3+lv.spots.indexOf(s))%PALS.length][0],w=s.w*s.prog;
  for(let k=0;k<6;k++){const x=Math.round(s.x-cx+4+(w-8)*hash(k,s.x,3)),L=Math.min(16,Math.floor(s.drip/12)+k%3*2);if(x>s.x-cx+w)continue;px(g,x,Math.round(s.y-cy+s.h*.6),2,L,col);px(g,x,Math.round(s.y-cy+s.h*.6+L),2,2,col);}}
 if(D.puddles)for(const [a,b] of D.puddles){const X=a*TS-cx,W=(b-a+1)*TS;px(g,X,gy-1,W,3,'rgba(90,140,200,.55)');for(let x=X+2;x<X+W-2;x+=6)px(g,x+Math.floor((t/10+x)%4),gy,3,1,'rgba(220,235,255,.7)');}
 if(D.traffic){const [a,b]=D.traffic,X=a*TS-cx,W=(b-a+1)*TS;px(g,X,gy,W,5,'#24242c');for(let x=X+6;x<X+W;x+=20)px(g,x,gy+2,10,1,'#e8e2c8');
  for(const x of [X-10,X+W]){px(g,x,gy-14,10,14,'#9a9aa4');px(g,x,gy-14,10,3,'#e63946');px(g,x+1,gy-8,8,2,'#e63946');}}
 if(D.trains){const [a,b]=D.trains,X=a*TS-cx,W=(b-a+1)*TS;px(g,X,gy,W,6,'#3a3036');for(let x=X;x<X+W;x+=6)px(g,x,gy+1,3,5,'#5c3b26');px(g,X,gy+1,W,1,'#cfd8e4');px(g,X,gy+4,W,1,'#cfd8e4');
  px(g,X-2,gy-30,2,30,'#2a2d33');px(g,X+W,gy-30,2,30,'#2a2d33');text(g,'VOIES',X+W/2-14,gy-40,'#ffd319',1);}
 for(const r of lv.barriers||[]){const [x0,y0,x1,y1]=r,X=x0*TS-cx,Y=y0*TS-cy,W=(x1-x0+1)*TS,Hh=(y1-y0+1)*TS;px(g,X,Y,W,Hh,'#e8e2d8');for(let k=-Hh;k<W;k+=8)for(let y=0;y<Hh;y++){const x=k+y;if(x>=0&&x<W&&(Math.floor((x-y+400)/4)%2))px(g,X+x,Y+y,1,1,'#e63946');}
  px(g,X,Y,W,2,'#ffb000');px(g,X+W/2-1,Y-3,3,3,Math.floor(t/12)%2?'#ffb000':'#6a4a00');if(Hh>=40)text(g,'X',X+W/2-2,Y+Hh/2-3,'#111',1);}
 if(D.keyBubble&&!G.prog.key&&H.kbOn){const [kx,ky]=D.keyBubble,X=Math.round(kx*TS+8-cx),Y=Math.round(ky*TS+6+Math.sin(G.time/20)*4-cy);
  g.fillStyle='rgba(180,108,255,.22)';g.beginPath();g.arc(X,Y,12,0,7);g.fill();g.strokeStyle='rgba(220,190,255,.8)';g.lineWidth=1;g.beginPath();g.arc(X,Y,12,0,7);g.stroke();px(g,X-7,Y-8,3,2,'#ffffff');
  pcirc(g,X-3,Y,3,'#ffd319');pcirc(g,X-3,Y,1,'#7a5a10');px(g,X,Y-1,8,2,'#ffd319');px(g,X+5,Y+1,2,3,'#ffd319');px(g,X+2,Y+1,2,2,'#ffd319');
  if(Math.floor(t/6)%2)px(g,X+9+Math.floor(Math.random()*3),Y-11,2,2,'#fff');text(g,'?',X-2,Y-22,'#b46cff',1);}
 if(D.can2&&!H.can2){const X=D.can2*TS+4-cx,Y=gy-13+Math.round(Math.sin(t/12)*1.5);px(g,X,Y+2,8,10,'#0b0a12');px(g,X+1,Y+3,6,8,'#2de2e6');px(g,X+1,Y+3,2,8,'#bff7ff');px(g,X+2,Y,4,3,'#f1f1f1');if(Math.floor(t/20)%2)text(g,'CYAN',X-6,Y-10,'#2de2e6',1);}
}
function drawCar(c,cx,cy){const X=Math.round(c.x-cx),Y=Math.round(c.y-cy);if(X>VW+70||X+c.w<-10)return;
 g.fillStyle='rgba(255,246,192,.13)';g.beginPath();g.moveTo(X,Y+c.h-9);g.lineTo(X-70,Y+c.h-22);g.lineTo(X-70,Y+c.h+2);g.fill();
 px(g,X+2,Y+c.h-1,c.w-4,2,'rgba(0,0,0,.5)');
 if(c.big){px(g,X,Y,c.w,c.h-4,c.col);px(g,X+2,Y+3,8,7,'#2a3a50');for(let x=X+14;x<X+c.w-4;x+=8)px(g,x,Y+3,6,5,'#1a2230');px(g,X,Y+9,c.w,2,'#e63946');}
 else{px(g,X+7,Y,c.w-15,6,c.col);px(g,X+9,Y+1,c.w-19,4,'#2a3a50');px(g,X,Y+5,c.w,c.h-9,c.col);if(c.col==='#e8c040')px(g,X+c.w/2-3,Y-2,6,2,'#fff');}
 for(const wx of [X+4,X+c.w-11]){px(g,wx,Y+c.h-6,7,6,'#111');px(g,wx+2,Y+c.h-4,3,2,'#666');}
 px(g,X-1,Y+c.h-10,2,3,'#fff6c0');px(g,X+c.w-1,Y+c.h-10,2,3,'#ff3030');}
function drawBoss(cx,cy,t){const B=G.boss;if(!B)return;const X=Math.round(B.x-cx),Y=Math.round(B.y-cy),d=B.dir;
 if(X<-80||X>VW+80)return;
 if(B.ko){px(g,X-6,Y+20,28,7,'#f1f1f1');px(g,X-6,Y+23,28,2,'#2a6ab0');px(g,X+20,Y+18,8,9,'#e8e8f0');px(g,X+21,Y+20,5,3,'#2a3a50');px(g,X-10,Y+21,5,5,'#c8c8d0');
  for(let k=0;k<3;k++){const a=t/8+k*2.1;px(g,Math.round(X+8+Math.cos(a)*9),Math.round(Y+14+Math.sin(a)*2),2,2,'#ffd319');}text(g,'K.O.',X,Y+6,'#7cff4f',1);return;}
 const r=(x,y,w,h,c)=>px(g,d>0?X+x:X+B.w-x-w,Y+y,w,h,c);
 px(g,X-2,Y+B.h-1,B.w+4,2,'rgba(0,0,0,.45)');
 const step=B.stun?0:Math.floor(B.anim*2)%2;
 r(-3,10,5,10,'#c8c8d0');r(-3,10,5,2,'#e8e8f0');r(-2,13,3,2,B.heat&&Math.floor(t/4)%2?'#ff3030':'#8a8a94');
 r(3,0,9,4,'#e8e8f0');r(3,1,9,1,'#ffd319');r(3,4,9,3,'#2a3a50');r(4,5,3,1,'#9fd8ff');r(4,7,7,3,'#3a3a44');r(3,8,2,2,'#666');r(10,8,2,2,'#666');
 r(2,10,11,10,'#f1f1f1');r(2,14,11,2,'#2a6ab0');r(2,17,11,1,'#ff7b1c');
 r(step?3:4,20,4,5,'#d8d8e0');r(step?8:7,20,4,5,'#d8d8e0');r(2,24,5,2,'#222');r(8,24,5,2,'#222');
 if(B.stun){r(0,4,3,7,'#f1f1f1');r(11,4,3,7,'#f1f1f1');for(let k=0;k<3;k++){const a=t/8+k*2.1;px(g,Math.round(X+7+Math.cos(a)*8),Math.round(Y-4+Math.sin(a)*2),2,2,'#ffd319');}}
 else{r(10,12,5,3,'#f1f1f1');r(13,11,8,3,'#ffd319');r(14,12,2,4,'#ffd319');r(21,12,6,1,'#444');}
 r(0,19,1,3,'#222');for(let k=0;k<8;k++)r(1+k,21+(k%2),1,1,'#222');
 const nx=d>0?X+27:X+B.w-27,ny=Y+12;
 if(B.jet>0){for(let k=0;k<B.jet;k+=2){const yy=ny+Math.round(Math.sin((k+t*3)/6)*1);if(Math.random()<.85)px(g,nx+d*k,yy,2,2,k%6<3?'#bfe6ff':'#ffffff');}
  for(let k=0;k<4;k++)px(g,nx+d*B.jet+(Math.random()-.5)*8,ny+(Math.random()-.5)*8,2,2,'#ffffff');}
 if(B.erasing){const s=B.erasing,tx=Math.round(s.x+s.w*s.prog-cx),ty=Math.round(s.y+s.h/2-cy);const n=24;for(let k=0;k<n;k++){const u=k/n;if(Math.random()<.8)px(g,Math.round(nx+(tx-nx)*u),Math.round(ny+(ty-ny)*u-Math.sin(u*Math.PI)*10),2,2,k%3?'#bfe6ff':'#fff');}}
 if(B.heat&&Math.floor(t/8)%2)text(g,'SURCHAUFFE !',X-18,Y-12,'#ffd319',1);}
function hardMid(cx,cy,t){const H=G.hz;if(!H)return;for(const c of H.cars)drawCar(c,cx,cy);drawBoss(cx,cy,t);}
function hardFront(cx,cy,t){const lv=G.lv,D=lv.def,H=G.hz;if(!H)return;const ground=(lv.h-2)*TS;
 if(D.demo){const SL=['MURS LIBRES','ART POUR TOUS'];
  for(let k=0;k<14;k++){const x=Math.round(H.crowdX+k*12+Math.sin(k*1.7)*3-cx),bob=Math.floor((t/8+k)%2),y=ground-cy-21-bob-(k%3);if(x<-20||x>VW+20)continue;
   const sh=['#3a3550','#5a2a3a','#2a4a5a','#4a4a2a','#2a2a2a'][k%5],sk=['#c98b5e','#8d5a3b','#e0b090','#6a4028'][k%4];
   px(g,x+2,y,6,6,sk);px(g,x+1,y-1,8,2,k%4===0?'#1a1a1a':'#3a2a1a');px(g,x,y+6,10,10,sh);px(g,x+1,y+16,3,5,'#222');px(g,x+6,y+16,3,5,'#222');if(k%4===1)px(g,x+9,y+2,1,6,sk);}
  for(let k=0;k<2;k++){const s=SL[k],w=textW(s)+6,x=Math.round(H.crowdX+8+k*86-cx),y=ground-cy-48-k*12;if(x<-w||x>VW+10)continue;px(g,x+w/2-1,y+12,2,16,'#6a4a2a');px(g,x,y,w,12,'#f1ecff');px(g,x,y+11,w,1,'#9a9890');text(g,s,x+3,y+3,['#e63946','#2a6ab0','#111'][k],1,false);}
  if(P.inCrowd)text(g,'DANS LA FOULE',Math.round(P.x-cx-26),Math.round(P.y-cy-16),'#2de2e6',1);}
 if(D.trains){const [a,b]=D.trains,T=H.train,X0=a*TS-cx,W=(b-a+1)*TS,gy=ground-cy;
  for(const x of [X0-8,X0+W+4]){px(g,x,gy-44,3,44,'#3a3c44');const on=(T.state==='warn'&&Math.floor(t/8)%2)||T.state==='pass';px(g,x-2,gy-50,7,7,'#111');px(g,x-1,gy-49,5,5,on?(T.state==='pass'?'#ff3030':'#ffb000'):'#3a2a10');}
  if(T.state==='pass'){g.save();g.beginPath();g.rect(X0,0,W,VH);g.clip();const X=Math.round(T.x-cx),Y=gy-30;
   g.fillStyle='rgba(255,250,220,.3)';g.fillRect(X-50,Y+12,50,12);px(g,X,Y,330,28,'#b8bec6');px(g,X,Y,330,2,'#dde1e6');px(g,X,Y+22,330,6,'#7a8088');px(g,X,Y,10,28,'#2a2d33');px(g,X+1,Y+16,3,4,'#fffbe0');
   for(let i=X+16;i<X+320;i+=26){px(g,i,Y+6,16,10,'#1a1c20');px(g,i+1,Y+7,14,3,'#6b4a32');}g.restore();}}}
let DARK=null;
function hardOver(cx,cy,t){const lv=G.lv,D=lv.def,H=G.hz;if(!H)return;
 if(D.rain){g.fillStyle='rgba(20,30,60,.16)';g.fillRect(0,0,VW,VH);g.fillStyle='rgba(170,200,255,.5)';for(let i=0;i<80;i++){const x=Math.round(((hash(i,1,3)*VW-t*1.2-i*5)%(VW+20)+VW+20)%(VW+20)-10),y=Math.round((hash(i,2,3)*VH+t*6+i*11)%VH);g.fillRect(x,y,1,4);}}
 if(D.boss){const gr=g.createLinearGradient(0,0,0,VH*.6);gr.addColorStop(0,'rgba(255,120,150,.22)');gr.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=gr;g.fillRect(0,0,VW,VH);}
 if(D.blackout){const bo=H.bo;let a=0;if(bo>=1260)a=.94;else if(bo>=1190)a=(Math.floor(t/3)%3===0)?.75:0;
  if(a){if(!DARK)DARK=mk(VW,VH);const q=DARK.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,VW,VH);q.fillStyle=`rgba(2,2,10,${a})`;q.fillRect(0,0,VW,VH);
   q.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{const gr=q.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(x-r,y-r,r*2,r*2);};
   hole(P.x+P.w/2-cx,P.y+10-cy,42);for(const e of lv.enemies)if(!e.heli)hole(e.x+e.w/2+e.dir*16-cx,e.y+8-cy,15);
   g.drawImage(DARK,0,0);for(const e of lv.enemies)if(!e.heli)px(g,Math.round(e.x+e.w/2-cx+e.dir*5),Math.round(e.y+7-cy),2,2,'#fff6c0');}}}
function hardHUD(){const H=G.hz;if(!H||!G.lv)return;let y=30;
 if(P.clog>0){const w=textW('BOMBE BOUCHEE x'+P.clog);px(g,VW/2-w/2-4,y,w+8,11,'rgba(0,0,0,.75)');text(g,'BOMBE BOUCHEE x'+P.clog,Math.round(VW/2-w/2),y+2,Math.floor(G.t/6)%2?'#ffd319':'#fff',1);y+=13;}
 if(G.lv.def.can2){px(g,VW-60,19,56,11,'rgba(5,3,15,.7)');text(g,'CYAN',VW-56,21,H.can2?'#2de2e6':'#4a5a6a',1);px(g,VW-24,21,6,7,H.can2?'#2de2e6':'#2a3440');}
 const B=G.boss;if(B){const w=120,x=VW-w-6;px(g,x-4,19,w+8,18,'rgba(5,3,15,.8)');text(g,"L'EFFACEUR",x,21,B.ko?'#7cff4f':'#ff4757',1);
  for(let k=0;k<3;k++)px(g,x+70+k*16,21,12,7,k<B.hp?'#ff4757':'#3a2a40');text(g,'PHASE '+B.phase,x,30,'#ffd319',1);}
 const pk=G.prog.perks||[];pk.forEach((k,i)=>{px(g,4+i*12,VH-12,10,10,'rgba(5,3,15,.75)');text(g,PERKS[k].name[0],6+i*12,VH-10,'#7cff4f',1);});}

/* ============ UPDATE ============ */
function update(){
 const lv=G.lv;G.time++;
 if(P.inv>0)P.inv--;if(P.cool>0)P.cool--;if(P.drop>0)P.drop--;if(P.sprayAnim>0)P.sprayAnim--;
 const jp=I.jump&&!prev.jump,sp=I.spray&&!prev.spray;
 hardPre();
 const hz=lv.hides.find(h=>overlap(P,h));
 if(P.hidden){if(!I.down||!hz)P.hidden=false;}
 else if(I.down&&hz&&P.onGround&&!P.climb&&!I.jump){if(lv.enemies.some(e=>e.type!=='drone'&&sees(e)))toastOnce('TROP TARD : ON TE VOIT !','#ff4757');else{P.hidden=true;beep(180,.08,'triangle');}}
 const cxT=Math.floor((P.x+P.w/2)/TS);
 const ladBody=tile(lv,cxT,Math.floor((P.y+P.h/2)/TS))==='H'||tile(lv,cxT,Math.floor((P.y+P.h-2)/TS))==='H';
 const ladBelow=tile(lv,cxT,Math.floor((P.y+P.h+2)/TS))==='H';
 if(!P.climb&&!P.hidden){if(I.up&&ladBody){P.climb=true;P.vx=0;P.vy=0;}else if(I.down&&P.onGround&&ladBelow&&!hz){P.climb=true;P.y+=3;P.vx=0;}}
 P.spraying=false;
 if(P.hidden){P.vx=0;P.vy=0;}
 else if(P.climb){
  P.vy=I.up?-1.3:I.down?1.3:0;P.y+=P.vy;if(P.vy)P.anim+=.12;
  P.x+=((cxT*TS+TS/2-P.w/2)-P.x)*.5;
  const bodyT=tile(lv,cxT,Math.floor((P.y+P.h/2)/TS)),fy=Math.floor((P.y+P.h-1)/TS),feetT=tile(lv,cxT,fy);
  if(P.vy<0&&bodyT!=='H'&&feetT==='H'&&tile(lv,cxT,fy-1)!=='H'){P.y=fy*TS-P.h;P.climb=false;P.onGround=true;}
  else if(bodyT!=='H'&&feetT!=='H')P.climb=false;
  if(P.vy>0&&solid(tile(lv,cxT,Math.floor((P.y+P.h)/TS)))){P.y=Math.floor((P.y+P.h)/TS)*TS-P.h;P.climb=false;P.onGround=true;}
  if(jp&&(I.left||I.right)){P.climb=false;P.vy=-3.5;P.vx=(I.right?1:-1)*1.6;P.facing=Math.sign(P.vx);}
 }else{
  const tgt=(I.right?1:0)-(I.left?1:0);if(tgt)P.facing=tgt;
  const spot=lv.spots.find(s=>!s.done&&!s.crew&&overlap(P,s));
  if(I.spray&&spot&&P.onGround&&G.paint>0&&!hardBlock(spot,sp)){
   P.spraying=true;P.vx=0;spot.prog=Math.min(1,spot.prog+1/STY[G.style].t);G.paint=Math.max(0,G.paint-STY[G.style].paint*(1+.1*(lv.def.stars-1))*(hasPerk('bombe')?.8:1));
   P.facing=(spot.x+spot.w/2>P.x+P.w/2)?1:-1;
   if(G.t%3===0){const ex=spot.x+spot.w*spot.prog;G.parts.push({x:ex+(Math.random()-.5)*4,y:spot.y+4+Math.random()*(spot.h-8),vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,life:18,col:PALS[(G.li*3+lv.spots.indexOf(spot))%PALS.length][Math.random()<.5?0:1]});}
   if(G.t%7===0)beep(1700+Math.random()*900,.03,'sawtooth',.008);
   for(const e of lv.enemies)if(e.type!=='drone'&&e.state==='patrol'&&Math.abs(e.x-P.x)<75&&Math.abs(e.y-P.y)<30){e.dir=Math.sign(P.x-e.x)||1;e.pause=25;}
   for(const e of lv.enemies)if(e.type==='boss'&&e.state!=='stun'&&Math.abs(e.x-P.x)<220&&Math.abs(e.y-P.y)<90&&G.t%30===0){if(e.state!=='chase'){e.excl=45;toastOnce('LE PROXÉNÈTE ENTEND LA BOMBE !','#ff3fa4');}e.state='chase';e.lastX=P.x+P.w/2;e.timer=140;}
   if(spot.prog>=1)completeSpot(spot);
  }else{
   if(sp&&!spot)sprayAttack();else if(sp&&spot&&G.paint<=0)toastOnce('PLUS DE PEINTURE !','#ff4757');
   const acc=P.onGround?.3*G.slip:.18;P.vx+=(tgt*SPEED*G.spdMul-P.vx)*acc+(P.onGround?G.push*.3:0);if(Math.abs(P.vx)<.05)P.vx=0;
  }
  if(P.onGround)P.coyote=6;else if(P.coyote>0)P.coyote--;
  if(jp)P.jbuf=7;else if(P.jbuf>0)P.jbuf--;
  if(P.jbuf>0&&P.coyote>0&&!P.spraying){
   if(I.down&&onOneWay()){P.drop=14;P.y+=2;}else{P.vy=JUMP;beep(440,.06);beep(660,.05);}
   P.jbuf=0;P.coyote=0;}
  if(!I.jump&&P.vy<-2.2)P.vy*=.62;
  P.vy=Math.min(P.vy+GRAV,7);
  moveX(P);moveY(P);
  P.anim+=Math.abs(P.vx)*.09;
 }
 if(P.inv===0&&touchTile(P,'x')){caught('AÏE ! LES BARBELÉS');return;}
 if(touchTile(P,'w')||P.y>lv.h*TS+24){caught(lv.theme==='canal'?'PLOUF !':'CHUTE !');return;}
 for(const c of lv.cans){if(c.taken>=0){if(G.time-c.taken>1500+300*(lv.def.stars-1))c.taken=-1;continue;}
  if(overlap(P,c)){c.taken=G.time;G.paint=Math.min(100,G.paint+30-3*(lv.def.stars-1)+(hasPerk('bombe')?10:0));G.score+=50;float(c.x,c.y,'+PEINTURE','#ff3fa4');beep(660,.07);setTimeout(()=>beep(990,.09),70);}}
 for(const e of lv.enemies){updEnemy(e);if(e.type!=='drone'&&e.state!=='stun'&&!P.hidden&&P.inv===0&&overlap(P,e)){if(e.type==='boss')startPainted(e);else caught('ATTRAPÉ !');return;}}
 if(G.crew.length)updCrew(lv);
 {const seen=lv.enemies.some(e=>(e.type==='drone'&&e.alarm===60)||(e.state==='chase'&&e.timer===200));
  G.alert=clamp(G.alert+(seen?.55:-.1),0,100);
  if(G.alert>=99.9){if(G.reinf<2){spawnReinforcement();G.alert=35;}else G.alert=99;}}
 for(const c of G.clouds){c.x+=c.dir*2.6;c.r+=.35;c.life--;
  if(G.t%2===0)G.parts.push({x:c.x+(Math.random()-.5)*c.r*2,y:c.y+(Math.random()-.5)*c.r*2,vx:c.dir*.5,vy:-.1,life:22,col:'#ff3fa4'});
  for(const e of lv.enemies)if(e.type!=='drone'&&e.state!=='stun'&&Math.hypot(e.x+e.w/2-c.x,e.y+e.h/2-c.y)<c.r+9){e.state='stun';e.timer=hasPerk('fumi')?330:220;G.score+=50;float(e.x,e.y-10,'AVEUGLÉ !','#2de2e6');c.life=0;beep(300,.15,'triangle');}}
 G.clouds=G.clouds.filter(c=>c.life>0);
 if(hardPost())return;
 if(lv.exit&&overlap(P,lv.exit)){const left=lv.spots.filter(s=>!s.done).length;if(left===0){levelDone();return;}toastOnce(`ENCORE ${left} TAG${left>1?'S':''} !`);}
 const tl=lv.def.time*60-G.time;if(tl===60*30){G.rush=true;toast('LE JOUR VA SE LEVER !','#ff4757');toast('LES AGENTS ACCÉLÈRENT','#ff4757');beep(330,.25,'sawtooth');}if(tl===0){caught('LE JOUR SE LÈVE');G.time-=60*45;return;}
}
function crewThreat(c,lv){const cx=c.x+5;return lv.enemies.some(e=>e.type!=='drone'&&e.state!=='stun'&&Math.abs(e.y+e.h-(c.y+22))<24&&Math.abs(e.x+e.w/2-cx)<e.range*.75&&(Math.sign(cx-e.x)===e.dir||Math.abs(e.x+e.w/2-cx)<34));}
function updCrew(lv){
 if(!G.crewIntro){G.crewIntro=1;toast('LE CREW DÉBARQUE !','#7cff4f');toast(G.crew.map(c=>c.name).join(' · ')+' + '+G.blaze,'#2de2e6');}
 for(const c of G.crew){if(c.delay>0){c.delay--;continue;}
  if(c.state==='walk'){const tx=c.spot.x+c.spot.w/2-5,d=tx-c.x;c.facing=Math.sign(d)||1;c.x+=Math.sign(d)*Math.min(1.6,Math.abs(d));c.anim+=.18;if(Math.abs(d)<1)c.state='paint';}
  else if(c.state==='paint'){
   if(crewThreat(c,lv)){c.state='duck';c.duck=100;toastOnce(c.name+' SE PLANQUE !',c.col);continue;}
   c.spot.prog=Math.min(1,c.spot.prog+c.rate);c.facing=1;
   if(G.t%3===0){const ex=c.spot.x+c.spot.w*c.spot.prog;G.parts.push({x:ex+(Math.random()-.5)*4,y:c.spot.y+4+Math.random()*(c.spot.h-8),vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,life:18,col:c.col});}
   if(c.spot.prog>=1){c.spot.done=true;c.state='cheer';c.duck=70;G.score+=150;float(c.x,c.y-6,c.name+' OK',c.col);toast(c.name+' A FINI SA PIÈCE !',c.col);beep(660,.08);setTimeout(()=>beep(880,.1),80);
    for(let k=0;k<24;k++)G.parts.push({x:c.spot.x+Math.random()*c.spot.w,y:c.spot.y+Math.random()*c.spot.h,vx:(Math.random()-.5)*2,vy:-Math.random()*2,life:36,col:c.col});
    const left=lv.spots.filter(s=>!s.done).length;if(left===0)toast('TOUTE LA RUE EST RETOURNÉE ! FILE À LA SORTIE','#7cff4f');}}
  else if(c.state==='duck'){if(crewThreat(c,lv))c.duck=100;else if(--c.duck<=0)c.state='paint';}
  else if(c.state==='cheer'){if(--c.duck<=0)c.state='idle';}
  else if(c.state==='idle'){c.facing=Math.sign(P.x-c.x)||1;}
 }
}
const CFIG={};
function crewFig(st,f,col){const k=st+f+col;if(CFIG[k])return CFIG[k];const b=fig('player',st,f),c=mk(b.width,b.height),q=c.getContext('2d');q.drawImage(b,0,0);
 const d=q.getImageData(0,0,c.width,c.height),p=d.data,[r,gg,bb]=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
 for(let i=0;i<p.length;i+=4){if(p[i]===232&&p[i+1]===56&&p[i+2]===79){p[i]=r;p[i+1]=gg;p[i+2]=bb;}else if(p[i]===165&&p[i+1]===36&&p[i+2]===56){p[i]=r*.65;p[i+1]=gg*.65;p[i+2]=bb*.65;}}
 q.putImageData(d,0,0);return CFIG[k]=c;}
function drawCrew(g,cx,cy,t){
 for(const c of G.crew){if(c.delay>0)continue;const X0=c.x-cx;if(X0<-30||X0>VW+30)continue;
  let st='idle',f=0;if(c.state==='walk'){st='run';f=Math.floor(c.anim)%2;}else if(c.state==='paint')st='spray';else if(c.state==='duck')st='crouch';else if(c.state==='cheer'){st=Math.floor(t/10)%2?'jump':'idle';}
  const fg=crewFig(st,f,c.col),X=Math.round(X0+5-fg.width/2),Y=Math.round(c.y-cy+22-(fg.height-2))-(c.state==='cheer'&&st==='jump'?3:0);
  px(g,Math.round(X0-1),Math.round(c.y-cy+21),12,2,'rgba(0,0,0,.45)');
  g.save();if(c.facing<0){g.translate(X+fg.width,Y);g.scale(-1,1);g.drawImage(fg,0,0);}else g.drawImage(fg,X,Y);g.restore();
  const w=textW(c.name);text(g,c.name,Math.round(X0+5-w/2),Math.round(c.y-cy-12),c.col,1);
  if(c.state==='duck'&&Math.floor(t/8)%2)text(g,'...',Math.round(X0),Math.round(c.y-cy-20),'#fff',1);}
}
/* ============ GAME OVER : LE JUGE ============ */
const JUP=-1.75,JDOWN=.42,JPIV=[254,100];
function judgeAngle(t){if(t<20)return JDOWN+(JUP-JDOWN)*Math.min(1,t/20);const k=Math.min(2,Math.floor((t-20)/38)),p=(t-20)-k*38;
 if(t>20+2*38+26)return JDOWN;if(p<20)return JDOWN+(JUP-JDOWN)*(1-Math.pow(1-p/20,2));if(p<26)return JUP+(JDOWN-JUP)*((p-20)/6);return JDOWN;}
function judgeBang(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
 const o=AC.createOscillator(),gn=AC.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(38,t+.3);gn.gain.setValueAtTime(.55,t);gn.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(gn);gn.connect(AC.destination);o.start(t);o.stop(t+.55);
 const b=AC.createBuffer(1,AC.sampleRate*.25,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*.03));
 const n=AC.createBufferSource(),f=AC.createBiquadFilter(),ng=AC.createGain();n.buffer=b;f.type='lowpass';f.frequency.value=1400;ng.gain.value=.6;n.connect(f);f.connect(ng);ng.connect(AC.destination);n.start(t);}catch(e){}}
function stepJudge(){const t=++G.judgeT,F=G.judgeFx;
 for(let k=0;k<3;k++)if(t===20+k*38+26){F.bangs=k+1;F.flash=1;F.shake=10;judgeBang();
  for(let i=0;i<22;i++)F.parts.push({x:347+(Math.random()-.5)*24,y:146,vx:(Math.random()-.5)*3,vy:-Math.random()*2.5,life:30,col:Math.random()<.5?'#c9a24a':'#8a6a4a'});}
 if(t===140){F.shake=6;beep(220,.25,'sawtooth',.05);setTimeout(()=>beep(165,.4,'sawtooth',.05),180);}
 if(t===215)showOv('ovOver');
 F.flash*=.82;F.shake*=.85;for(const p of F.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.life--;}F.parts=F.parts.filter(p=>p.life>0);}
let JARM=null;
function judgeArm(){if(JARM)return JARM;const c=mk(112,40),q=c.getContext('2d');
 px(q,0,12,58,16,'#101018');for(let x=8;x<56;x+=12)px(q,x,14,2,12,'#262630');px(q,0,12,58,2,'#2a2a36');
 px(q,56,11,5,18,'#f1f1f1');px(q,61,13,11,14,'#d29a72');px(q,61,24,11,3,'#a8704a');
 px(q,70,17,26,5,'#7a4a22');px(q,70,17,26,1,'#a06a3a');
 px(q,94,5,17,30,'#5a2e12');px(q,94,5,17,2,'#7a4a22');px(q,94,11,17,3,'#e8c040');px(q,94,26,17,3,'#e8c040');px(q,109,5,2,30,'#3a1c0c');
 return JARM=c;}
function drawJudge(){
 const t=G.judgeT||0,F=G.judgeFx,cx=192;g.save();
 if(F.shake>.3)g.translate(Math.round((Math.random()-.5)*F.shake),Math.round((Math.random()-.5)*F.shake));
 px(g,-10,-10,VW+20,VH+20,'#1c0e16');
 for(let x=0;x<VW;x+=32){px(g,x,0,30,VH,'#26131c');px(g,x+30,0,2,VH,'#140a10');}
 // tenture
 px(g,96,0,192,170,'#4a1020');for(let x=100;x<288;x+=12){px(g,x,0,3,170,'#3a0c18');px(g,x+4,0,1,170,'#5a1a2a');}
 // balance de la justice
 const C='#e8c040';px(g,cx-1,6,2,22,C);px(g,cx-22,10,44,2,C);px(g,cx-4,26,8,3,C);
 for(const sx of [-22,22]){px(g,cx+sx,12,1,8,C);px(g,cx+sx-7,20,15,2,C);px(g,cx+sx-5,22,11,1,C);}
 // colonnes en perspective (contre-plongée)
 for(const side of [-1,1])for(let y=0;y<VH;y++){const k=y/VH,w=Math.round(30+k*34),x0=side<0?Math.round(34-k*28):Math.round(VW-34+k*28-w);
  px(g,x0,y,w,1,'#8a8070');for(let f=1;f<4;f++)px(g,x0+Math.round(w*f/4),y,1,1,'#6a6258');px(g,side<0?x0+w-3:x0,y,3,1,'#5a5248');}
 for(const side of [-1,1]){const x0=side<0?2:VW-72;px(g,x0,0,70,8,'#9a8f78');px(g,x0,8,70,2,'#5a5248');}
 // robe
 for(let y=92;y<165;y++){const k=(y-92)/73,w=Math.round(76+k*24);px(g,cx-w,y,w*2,1,'#101018');}
 for(let x=-70;x<=70;x+=18)px(g,cx+x,110,2,55,'#22222c');
 px(g,cx-16,92,32,5,'#f1f1f1');px(g,cx-10,96,9,30,'#f1f1f1');px(g,cx+1,96,9,30,'#f1f1f1');px(g,cx-10,96,1,30,'#c8c8d0');px(g,cx+9,96,1,30,'#c8c8d0');
 // cou + tête vue d'en bas
 px(g,cx-14,80,28,14,'#a8704a');
 for(let y=28;y<88;y++){let w;if(y<48)w=22+(y-28)*.6;else if(y<74)w=34;else w=34-(y-74)*1.3;w=Math.round(w);
  px(g,cx-w,y,w*2,1,y>66?'#e8b88a':'#d29a72');px(g,cx-w,y,3,1,'#a8704a');px(g,cx+w-3,y,3,1,'#a8704a');}
 px(g,cx-22,84,44,2,'#8a5a3a');px(g,cx-16,88,32,1,'#8a5a3a');
 px(g,cx-36,40,6,22,'#c8c8d0');px(g,cx+30,40,6,22,'#c8c8d0');px(g,cx-37,48,4,12,'#c98b5e');px(g,cx+33,48,4,12,'#c98b5e');
 px(g,cx-26,30,52,4,'#c8c8d0');
 // sourcils froncés
 for(let i=0;i<14;i++){px(g,cx-24+i,40+Math.floor(i/3),1,3,'#e0e0e8');px(g,cx+23-i,40+Math.floor(i/3),1,3,'#e0e0e8');}
 // lunettes
 for(const ox of [-24,6]){px(g,cx+ox,46,18,10,'#111');px(g,cx+ox+2,48,14,6,'#7fa8c8');px(g,cx+ox+3,48,3,2,'#e0f0ff');}
 px(g,cx-6,49,12,2,'#111');px(g,cx-16,51,4,3,'#111');px(g,cx+12,51,4,3,'#111');
 // nez vu d'en bas
 px(g,cx-9,60,18,6,'#e8b88a');px(g,cx-8,66,6,3,'#4a2a1a');px(g,cx+2,66,6,3,'#4a2a1a');
 // bouche sévère
 px(g,cx-12,75,24,2,'#5a2a1a');px(g,cx-15,77,3,2,'#5a2a1a');px(g,cx+12,77,3,2,'#5a2a1a');
 // bras gauche posé
 px(g,cx-118,126,58,24,'#101018');px(g,cx-62,128,6,20,'#f1f1f1');px(g,cx-56,130,14,16,'#d29a72');
 // bras au marteau
 const a=judgeAngle(t),arm=judgeArm();g.save();g.translate(JPIV[0],JPIV[1]);g.rotate(a);g.drawImage(arm,-8,-20);g.restore();
 px(g,JPIV[0]-14,JPIV[1]-12,26,24,'#101018');
 // tribune au premier plan
 for(let y=150;y<VH+10;y++){const k=(y-150)/74,w=Math.round(150+k*60);px(g,cx-w,y,w*2,1,'#5a2e18');}
 px(g,cx-150,150,300,3,'#e8c040');px(g,cx-150,153,300,2,'#7a4224');
 for(let x=-130;x<=110;x+=60){px(g,cx+x,162,48,60,'#4a2412');px(g,cx+x+2,164,44,56,'#5a2e18');px(g,cx+x,162,48,1,'#7a4224');}
 px(g,cx-42,168,84,16,'#c9a24a');px(g,cx-40,170,80,12,'#a07a2a');text(g,'LE JUGE',cx-20,173,'#2a1608',1,false);
 px(g,330,144,34,8,'#3a1c0c');px(g,330,144,34,2,'#6a3a1a');
 // lumière par en dessous
 const gr=g.createRadialGradient(cx,230,10,cx,180,220);gr.addColorStop(0,'rgba(255,200,120,.18)');gr.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 const vg=g.createRadialGradient(cx,110,90,cx,110,260);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vg;g.fillRect(0,0,VW,VH);
 for(const p of F.parts)px(g,Math.round(p.x),Math.round(p.y),2,2,p.col);
 // coups de marteau
 if(F.flash>.05){g.fillStyle=`rgba(255,255,255,${F.flash*.55})`;g.fillRect(0,0,VW,VH);}
 for(let k=0;k<3;k++){const on=k>=F.bangs;HEART.forEach((r,y)=>[...r].forEach((b,x)=>{if(b==='1')px(g,12+k*26+x*3,12+y*3,3,3,on?'#ff4757':'#3a2a40');}));
  if(!on){px(g,12+k*26+9,12,2,18,'#1c0e16');}}
 const lastBang=20+(F.bangs-1)*38+26;if(F.bangs&&t-lastBang<24){const w=textW('BANG !',2);text(g,'BANG !',Math.min(VW-w-4,322-w/2),118-(t-lastBang),'#ffd319',2);}
 if(t>=140){const sc=t<146?5:4,w=textW('COUPABLE',sc);px(g,cx-w/2-8,186-4,w+16,7*sc+8,'rgba(0,0,0,.8)');text(g,'COUPABLE',Math.round(cx-w/2),186,'#ff4757',sc);}
 g.restore();}
function startPainted(e){G.state='painted';G.paintT=160;G.painter=e;P.vx=0;P.spraying=false;P.splats=P.splats||[];G.shake=8;
 toast("LE PROXÉNÈTE T'A CHOPÉ !",'#ff3fa4');toast('IL TE REPEINT À LA BOMBE…','#ff3fa4');beep(180,.3,'sawtooth',.05);}
function stepPainted(){const e=G.painter;e.dir=Math.sign(P.x+P.w/2-(e.x+e.w/2))||1;
 const can={x:e.x+e.w/2+e.dir*10,y:e.y+5};
 if(G.t%2===0){const c=['#ff3fa4','#7cff4f','#ffd319','#2de2e6'][Math.floor(G.t/24)%4];
  G.parts.push({x:can.x,y:can.y,vx:(P.x+P.w/2-can.x)*.06+(Math.random()-.5),vy:(P.y+10-can.y)*.06+(Math.random()-.5),life:16,col:c});
  if(G.t%6===0&&P.splats.length<70)P.splats.push({x:Math.floor(Math.random()*12),y:Math.floor(Math.random()*23),c,s:1+Math.floor(Math.random()*3)});}
 if(G.t%7===0)beep(1500+Math.random()*900,.04,'sawtooth',.012);
 if(--G.paintT<=0){G.paint=Math.max(0,G.paint-25);e.state='patrol';e.pause=90;G.painter=null;caught('REPEINT !');}}
function spawnReinforcement(){
 const lv=G.lv,F=lv.h-2,ground=x=>x>=0&&x<lv.w&&lv.g[F][x]==='#'&&!'#C'.includes(lv.g[F-1][x]);
 const pT=Math.floor((P.x+P.w/2)/TS),right=(P.x-G.cam.x)<VW/2;
 let x=Math.floor((right?G.cam.x+VW+12:G.cam.x-24)/TS);x=clamp(x,0,lv.w-1);
 const step=right?-1:1;while(!ground(x)&&x!==pT){x+=step;if(x<0||x>=lv.w)return;}
 if(!ground(x)||Math.abs(x-pT)<4)return;
 let x0=x,x1=x;while(ground(x0-1))x0--;while(ground(x1+1))x1++;
 const k=lv.def.stars-1,e=mkEnemy(lv.def.stars>=3?'secu':'cop',x,F,x0,x1);
 e.sp*=1+.08*k;e.ch*=1+.08*k;e.range*=1+.1*k;e.nerv=2;e.reinf=true;
 e.state='chase';e.lastX=P.x+P.w/2;e.timer=200;e.excl=45;e.dir=right?-1:1;
 lv.enemies.push(e);G.reinf++;G.shake=6;
 toast('ALERTE : RENFORTS EN APPROCHE !','#ff4757');beep(400,.3,'sawtooth');setTimeout(()=>beep(300,.3,'sawtooth'),180);
}
function updEnemy(e){
 e.anim+=e.state==='chase'?.2:.1;
 if(e.type==='drone'){e.x+=e.dir*e.sp;if(e.x<e.x0){e.x=e.x0;e.dir=1;}if(e.x>e.x1-e.w){e.x=e.x1-e.w;e.dir=-1;}
  if(sees(e)){if(!e.alarm){toast(e.heli?'HÉLICO : PROJECTEUR SUR TOI !':'DRONE : ALERTE !','#ff4757');beep(880,.2,'sawtooth');}e.alarm=60;
   for(const o of G.lv.enemies)if(o!==e&&o.type!=='drone'&&o.state!=='stun'&&Math.abs(o.x-P.x)<260){if(o.state!=='chase')o.excl=40;o.state='chase';o.lastX=P.x+P.w/2;o.timer=220;}}
  else if(e.alarm>0)e.alarm--;return;}
 if(e.state==='stun'){if(--e.timer<=0){e.state='patrol';e.pause=30;}return;}
 const s=sees(e);
 if(s){if(e.state!=='chase'){e.excl=45;beep(520,.12,'sawtooth');if(e.type==='boss')toastOnce("IL T'A VU : COURS !",'#ff3fa4');}e.state='chase';e.lastX=P.x+P.w/2;e.timer=200;}
 if(e.state==='chase'){const d=e.lastX-e.w/2-e.x;if(Math.abs(d)>2){e.dir=Math.sign(d);e.x+=e.dir*Math.min(e.ch,Math.abs(d));}else if(!s){e.timer-=3;}
  if(!s&&--e.timer<=0){e.state='patrol';e.pause=60;}}
 else{if(e.pause>0){e.pause--;if(e.pause===30&&Math.random()<.5)e.dir*=-1;}else e.x+=e.dir*e.sp*(G.rush?1.35:1);if(e.pause<=0&&!G.rush&&Math.random()<.003/(1+(e.nerv||0)))e.pause=80;}
 if(e.x<e.x0){e.x=e.x0;if(e.state==='patrol'){e.dir=1;e.pause=G.rush?8:30;}}
 if(e.x>e.x1-e.w){e.x=e.x1-e.w;if(e.state==='patrol'){e.dir=-1;e.pause=G.rush?8:30;}}
 if(e.excl>0)e.excl--;}
function sprayAttack(){if(P.cool>0||P.climb)return;if(G.paint<6){toastOnce('PLUS DE PEINTURE !','#ff4757');return;}
 G.paint-=6;P.cool=26;P.sprayAnim=14;G.clouds.push({x:P.x+P.w/2+P.facing*10,y:P.y+9,dir:P.facing,life:hasPerk('fumi')?34:24,r:hasPerk('fumi')?7:4});beep(1200,.12,'sawtooth',.02);}
function completeSpot(s){const pts=STY[G.style].pts;s.done=true;
 for(const e of G.lv.enemies){e.range*=1.1;e.sp*=1.06;e.ch*=1.04;e.nerv=(e.nerv||0)+1;}
 if(G.lv.spots.some(o=>!o.done))toast('LA SÉCURITÉ EST SUR LES NERFS','#ff7b1c');G.score+=pts;G.check={x:clamp(s.x+s.w/2-P.w/2,0,G.lv.w*TS-P.w),y:s.y+s.h-P.h};
 for(let k=0;k<40;k++)G.parts.push({x:s.x+Math.random()*s.w,y:s.y+Math.random()*s.h,vx:(Math.random()-.5)*2,vy:-Math.random()*2,life:40,col:['#ff3fa4','#ffd319','#2de2e6','#fff'][k%4]});
 const left=G.lv.spots.filter(x=>!x.done).length;
 toast(left?`${STY[G.style].name} RÉUSSI ! ENCORE ${left}`:'TOUT EST TAGUÉ : FILE À LA SORTIE ►','#7cff4f');float(s.x+s.w/2-20,s.y-6,'+'+pts,'#7cff4f');
 beep(523,.1);setTimeout(()=>beep(659,.1),100);setTimeout(()=>beep(784,.16),200);}
function caught(msg){G.lives--;G.caughtLevel++;G.shake=14;G.state='caught';G.caughtT=80;G.caughtMsg=msg;P.hidden=false;beep(200,.4,'sawtooth',.05);}
function levelDone(){
 window.LM&&LM.stop(1.4);G.state='done';const lv=G.lv,tl=Math.max(0,Math.floor((lv.def.time*60-G.time)/60)),tb=tl*5,cb=G.caughtLevel===0?300:0;G.score+=tb+cb;
 beep(523,.12);setTimeout(()=>beep(659,.12),120);setTimeout(()=>beep(784,.12),240);setTimeout(()=>beep(1046,.25),360);
 lv.spots.forEach(s=>G.allPieces.push({c:pieceSnapshot(lv,s),name:lv.def.name}));
 $('#dnName').textContent=lv.def.name;const gal=$('#dnGal');gal.innerHTML='';lv.spots.forEach(s=>gal.appendChild(pieceSnapshot(lv,s)));
 $('#dnLines').innerHTML=[[STY[G.style].name,`${lv.spots.length} × ${STY[G.style].pts}`],['Bonus temps ('+tl+' s)',tb],['Bonus discrétion',cb?'300':'0 (attrapé)'],['SCORE',G.score]].map(([a,b],k)=>`<div class="${k===3?'tot':''}"><span>${a}</span><span>${b}</span></div>`).join('');
 G.prog.done[lv.def.id]=true;if(lv.def.id==='senne'&&!G.prog.indelible){G.prog.indelible=true;setTimeout(()=>toast('BOMBE INDÉLÉBILE OBTENUE ! L\'EFFACEUR VA SOUFFRIR','#b46cff'),700);}{const bonus=G.caughtLevel===0&&G.lives<maxLives();G.prog.carry={lives:Math.min(maxLives(),G.lives+(bonus?1:0)),paint:Math.min(100,Math.round(G.paint)+15)};if(bonus)setTimeout(()=>toast('SANS TE FAIRE PRENDRE : +1 VIE','#7cff4f'),600);}G.prog.best[lv.def.id]=Math.max(G.prog.best[lv.def.id]||0,G.score);saveProg();
 $('#btnNext').textContent=doneCount()===NMAIN()?'Voir le final':'Retour à la carte';
 setTimeout(()=>showOv('ovDone'),500);}
function pieceSnapshot(lv,s){const c=mk(s.w+16,s.h+16),q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(lv.layer,s.x-8,s.y-8,s.w+16,s.h+16,0,0,s.w+16,s.h+16);q.drawImage(s.piece,8,8);return c;}
function gameOver(){window.LM&&LM.stop(.25);G.state='judge';G.judgeT=0;G.judgeFx={flash:0,shake:0,parts:[],bangs:0};G.prog.carry=null;saveProg();G.prog.best=G.prog.best||{};hideOv();$('#ovText').textContent=`Trois arrestations sur la mission « ${G.lv.def.name} ». Le juge a tranché : coupable. Score : ${G.score}`;}
function victory(){window.LM&&LM.stop(1);G.state='win';const s=LEVELS.reduce((a,l)=>a+(G.prog.best[l.id]||0),0);
 G.allPieces=[];LEVELS.forEach((l,i)=>{if(l.hidden&&!G.prog.done[l.id])return;const n=countSpots(l);for(let k=0;k<n;k++){const c=mk(112,64),q=c.getContext('2d');px(q,0,0,112,64,'#55545f');noise(q,0,0,112,64,['#4a4954','#62616c'],400,i*9+k);q.drawImage(makePiece(G.blaze,96,48,PALS[(i*3+k)%PALS.length],i*10+k+1,G.style),8,8);text(q,norm(l.short).slice(0,17),3,56,'#fff',1);G.allPieces.push({c});}});
 $('#winText').textContent=`${G.blaze} a signé ${G.allPieces.length} murs de Bruxelles, du canal à l'Atomium, en ${STY[G.style].name.toLowerCase()} avant le lever du jour.`;
 const base=STY[G.style].pts*G.allPieces.length;$('#medal').textContent=s>=base+5200?'★★★ RANG : KING':s>=base+3400?'★★ RANG : LÉGENDE':'★ RANG : TOY QUI MONTE';
 const gal=$('#winGal');gal.innerHTML='';G.allPieces.forEach(p=>gal.appendChild(p.c));
 $('#winLines').innerHTML=[...LEVELS.map(l=>[l.name,G.prog.best[l.id]||0]),['TOTAL',s]].map(([a,b],k)=>`<div class="${k===LEVELS.length?'tot':''}"><span>${a}</span><span>${b}</span></div>`).join('');
 showOv('ovWin');}

/* ============ RENDER ============ */
function render(){
 const lv=G.lv;g.imageSmoothingEnabled=false;
 if(G.state==='judge'){drawJudge();return;}
 if(!lv){g.drawImage(sky,0,0);return;}
 let sx=0,sy=0;if(G.shake>0){sx=(Math.random()-.5)*G.shake*.6;sy=(Math.random()-.5)*G.shake*.6;}
 const cx=Math.round(G.cam.x+sx),cy=Math.round(G.cam.y+sy),maxY=lv.h*TS-VH;
 if(lv.theme==='metro'||lv.theme==='senne'){px(g,0,0,VW,VH,'#0e0c16');}else g.drawImage(sky,0,0);
 const par=lv.par;for(const [layer,fct] of [[par.far,.15],[par.mid,.4]]){const off=-Math.floor(cx*fct)%512,oy=Math.round((maxY-cy)*fct*.5);for(let x=off;x<VW;x+=512){g.drawImage(layer,x,oy);if(lv.theme==='atomium'&&layer===par.mid)atomLEDs(g,x,oy,G.t);}}
 g.drawImage(lv.layer,cx,cy,VW,VH,0,0,VW,VH);
 const t=G.t;
 for(const s of lv.spots){const X=s.x-cx,Y=s.y-cy;if(X>VW||X+s.w<0)continue;
  if(s.prog>0){const w=Math.ceil(s.w*s.prog);g.drawImage(s.piece,0,0,w,s.h,X,Y,w,s.h);}
  if(!s.done&&s.crew){g.globalAlpha=.6;g.strokeStyle=s.crew.col;g.setLineDash([2,3]);g.lineWidth=1;g.strokeRect(X+.5,Y+.5,s.w-1,s.h-1);g.setLineDash([]);g.globalAlpha=1;
   if(s.prog>0){px(g,X,Y+s.h+2,s.w,3,'#000');px(g,X,Y+s.h+2,s.w*s.prog,3,s.crew.col);}}
  else if(!s.done){const a=.45+.45*Math.sin(t/12);g.strokeStyle=`rgba(255,63,164,${a})`;g.setLineDash([4,3]);g.lineWidth=1;g.strokeRect(X+.5,Y+.5,s.w-1,s.h-1);g.setLineDash([]);
   if(s.prog===0)text(g,'TAG',X+s.w/2-8,Y+s.h/2-3,`rgba(255,63,164,${a})`,1,false);
   else{px(g,X,Y+s.h+2,s.w,3,'#000');px(g,X,Y+s.h+2,s.w*s.prog,3,'#7cff4f');}}}
 hardBack(cx,cy,t);
 if(lv.exit){const e=lv.exit,X=e.x-cx,Y=e.y-cy,open=lv.spots.every(s=>s.done);px(g,X,Y,e.w,e.h,'#151320');px(g,X+2,Y+2,e.w-4,e.h-2,open?'#1d3a26':'#2a1a26');
  for(let i=4;i<e.w-2;i+=5)px(g,X+i,Y+4,1,e.h-4,'#3a3550');px(g,X+e.w/2-3,Y-6,6,4,open?'#7cff4f':'#ff4757');
  text(g,'EXIT',X+4,Y+10,open?'#7cff4f':'#ff4757',1);if(open){const b=Math.round(Math.sin(t/8)*2);text(g,'>',X+e.w+4+b,Y+e.h/2,'#7cff4f',2);}}
 for(const h of lv.hides)if(h.x-cx<VW+40&&h.x-cx>-40)drawHide(g,h,cx,cy);
 for(const c of lv.cans){if(c.taken>=0)continue;const X=c.x-cx,Y=c.y-cy+Math.round(Math.sin(t/14+c.x)*1.5);if(X<-10||X>VW)continue;
  px(g,X-1,c.y-cy+13,10,2,'rgba(0,0,0,.4)');px(g,X,Y+2,8,10,'#0b0a12');px(g,X+1,Y+3,6,8,'#ff3fa4');px(g,X+1,Y+3,2,8,'#ff9ad0');px(g,X+2,Y,4,3,'#f1f1f1');px(g,X+1,Y+7,6,1,'#ffd319');}
 for(const e of lv.enemies){if(e.state==='stun')continue;const ex=e.x+e.w/2-cx,ey=e.y+(e.type==='dog'?4:6)-cy;if(ex<-150||ex>VW+150)continue;
  g.fillStyle=e.state==='chase'||e.alarm?'rgba(255,70,70,.16)':'rgba(255,240,150,.12)';g.beginPath();
  if(e.type==='drone'){const cn=e.cone||.42,sl=e.heli?heliSway(e):0,yy=e.heli?ey+12:ey;if(e.heli&&!e.alarm)g.fillStyle='rgba(225,238,255,.17)';g.moveTo(ex-3,yy+4);g.lineTo(ex+e.range*sl-14-e.range*cn,ey+e.range);g.lineTo(ex+e.range*sl+14+e.range*cn,ey+e.range);g.lineTo(ex+3,yy+4);}
  else{const R=e.state==='chase'?e.range*1.3:e.range;g.moveTo(ex+e.dir*6,ey+2);g.lineTo(ex+e.dir*R,ey+2-R*.45-16);g.lineTo(ex+e.dir*R,ey+2+R*.45+16);}
  g.closePath();g.fill();}
 for(const e of lv.enemies){const X=e.x-cx,Y=e.y-cy;if(X<-60||X>VW+60)continue;let c;
  if(e.heli){drawHeli(g,Math.round(X),Math.round(Y),t,e);continue;}
  if(e.type==='drone')c=fig('drone','f',Math.floor(t/3)%2);else if(e.type==='dog')c=fig('dog','w',e.state==='patrol'&&e.pause>0?0:Math.floor(e.anim)%2);
  else c=fig(e.type,(G.state==='painted'&&e===G.painter)?'spray':e.state==='stun'?'stun':(e.pause>0&&e.state==='patrol'?'idle':'walk'),Math.floor(e.anim)%2);
  const dx=Math.round(X+e.w/2-c.width/2),dy=Math.round(e.type==='drone'?Y-3:Y+e.h-(c.height-2));
  if(e.type!=='drone')px(g,Math.round(X-1),Math.round(Y+e.h-1),e.w+2,2,'rgba(0,0,0,.45)');
  g.save();if(e.dir<0){g.translate(dx+c.width,dy);g.scale(-1,1);g.drawImage(c,0,0);}else g.drawImage(c,dx,dy);g.restore();
  if(e.state==='stun'){for(let k=0;k<3;k++){const a=t/8+k*2.1;px(g,Math.round(X+e.w/2+Math.cos(a)*7),Math.round(Y-4+Math.sin(a)*2),2,2,'#ffd319');}}
  if((e.excl>0||e.state==='chase')&&Math.floor(t/8)%2===0)text(g,'!',Math.round(X+e.w/2-2),Math.round(Y-12),'#ff4757',1);
  if(e.alarm&&Math.floor(t/5)%2)px(g,dx+10,dy+10,2,2,'#fff');}
 hardMid(cx,cy,t);
 if(G.crew&&G.crew.length)drawCrew(g,cx,cy,t);
 if(G.state!=='caught'||Math.floor(t/4)%2){
  let st='idle',f=0;
  if(P.hidden)st='crouch';else if(P.climb){st='climb';f=Math.floor(P.anim)%2;}else if(P.spraying||P.sprayAnim>0)st='spray';else if(!P.onGround)st='jump';else if(Math.abs(P.vx)>.3){st='run';f=Math.floor(P.anim)%2;}
  const c=fig('player',st,f),X=Math.round(P.x-cx+P.w/2-c.width/2),Y=Math.round(P.y-cy+P.h-(c.height-2));
  if(!(P.inv>0&&Math.floor(t/4)%2)){if(P.onGround)px(g,Math.round(P.x-cx-1),Math.round(P.y-cy+P.h-1),P.w+2,2,'rgba(0,0,0,.45)');
   g.save();if(P.hidden)g.globalAlpha=.55;if(P.facing<0){g.translate(X+c.width,Y);g.scale(-1,1);g.drawImage(c,0,0);}else g.drawImage(c,X,Y);g.restore();}
  if(P.splats&&P.splats.length&&!P.hidden)for(const sp of P.splats)px(g,Math.round(P.x-cx)+sp.x-1,Math.round(P.y-cy)+sp.y,sp.s,sp.s,sp.c);
  if(G.state==='painted'&&Math.floor(t/10)%2)text(g,'BLOQUÉ !',Math.round(P.x-cx-18),Math.round(P.y-cy-16),'#ff3fa4',1);
  if(P.hidden){const h=G.lv.hides.find(h=>overlap(P,h));if(h&&h.kind!=='shadow')drawHide(g,h,cx,cy);text(g,'CACHÉ',Math.round(P.x-cx-10),Math.round(P.y-cy-14),'#2de2e6',1);}}
 hardFront(cx,cy,t);
 for(const p of G.parts){px(g,Math.round(p.x-cx),Math.round(p.y-cy),2,2,p.col);}
 for(const c of G.clouds){g.fillStyle='rgba(255,63,164,.35)';g.beginPath();g.arc(c.x-cx,c.y-cy,c.r,0,7);g.fill();}
 for(const f of G.floats)text(g,f.t,Math.round(f.x-cx),Math.round(f.y-cy),f.col,1);
 hardOver(cx,cy,t);
 if(G.state!=='title'){drawHUD();hardHUD();}
 if(G.state==='caught'){g.fillStyle='rgba(255,40,60,.18)';g.fillRect(0,0,VW,VH);const m=G.caughtMsg,w=textW(m,3);px(g,VW/2-w/2-8,VH/2-18,w+16,34,'rgba(0,0,0,.75)');text(g,m,Math.round(VW/2-w/2),VH/2-10,'#ff4757',3);}
}
const HEART=['0110110','1111111','1111111','0111110','0011100','0001000'];
function drawHUD(){
 const lv=G.lv;px(g,0,0,VW,16,'rgba(5,3,15,.78)');px(g,0,16,VW,1,'#3d3468');
 if(G.alert>0||G.rush){const hot=G.alert>70&&Math.floor(G.t/8)%2===0;px(g,2,19,96,11,'rgba(5,3,15,.7)');text(g,'ALERTE',5,21,hot?'#fff':'#ff4757',1);
  px(g,44,22,50,5,'#000');px(g,45,23,Math.round(48*G.alert/100),3,G.alert>70?'#ff4757':G.alert>40?'#ff7b1c':'#ffd319');
  if(G.reinf)text(g,'+'+G.reinf,100,21,'#ff4757',1);
  if(G.rush)text(g,'AUBE',VW-30,21,Math.floor(G.t/15)%2?'#ff4757':'#ffd319',1);}
 for(let i=0;i<maxLives();i++){const col=i<G.lives?'#ff4757':'#3a2a40';HEART.forEach((r,y)=>[...r].forEach((b,x)=>{if(b==='1')px(g,4+i*10+x,5+y,1,1,col);}));}
 px(g,38,4,6,9,'#0b0a12');px(g,39,5,4,7,'#ff3fa4');px(g,40,3,2,2,'#f1f1f1');
 px(g,47,6,42,5,'#000');px(g,48,7,Math.round(40*G.paint/100),3,G.paint<20?'#ff4757':'#ffd319');
 const done=lv.spots.filter(s=>s.done).length;text(g,`TAGS ${done}/${lv.spots.length}`,96,5,done===lv.spots.length?'#7cff4f':'#ff3fa4',1);
 const tl=Math.max(0,Math.ceil((lv.def.time*60-G.time)/60));text(g,`${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}`,170,5,tl<20?'#ff4757':'#2de2e6',1);
 const sc=String(G.score).padStart(6,'0');text(g,sc,VW-38-textW(sc),5,'#7cff4f',1);
 for(let k=0;k<lv.def.stars;k++)star(g,204+k*0,5,'#ffd319');text(g,String(lv.def.stars),211,5,'#ffd319',1);
 const bx=222,bw=VW-bx-90,by=7;px(g,bx,by,bw,3,'#241e42');
 for(const s of lv.spots)px(g,bx+Math.round((s.x+s.w/2)/(lv.w*TS)*bw)-1,by-1,3,5,s.done?'#7cff4f':'#ff3fa4');
 if(lv.exit)px(g,bx+Math.round(lv.exit.x/(lv.w*TS)*bw),by-2,2,7,'#fff');
 px(g,bx+Math.round((P.x)/(lv.w*TS)*bw)-1,by-2,3,7,'#2de2e6');
 G.toasts.forEach((o,k)=>{const w=textW(o.t),y=26+k*14;px(g,VW/2-w/2-5,y-3,w+10,13,'rgba(0,0,0,.75)');text(g,o.t,Math.round(VW/2-w/2),y,o.col,1);});
}

/* ============ LOOP ============ */
function step(){
 G.t++;
 for(const k of ['left','right','up','down','jump','spray'])I[k]=!!(kb[k]||touch[k]);
 if(G.state==='play')update();
 else if(G.state==='judge')stepJudge();
 else if(G.state==='painted')stepPainted();
 else if(G.state==='caught'){if(--G.caughtT<=0){if(G.lives<=0)gameOver();else{respawn(false);G.state='play';G.paint=Math.max(G.paint,25);toast(`${G.lives} VIE${G.lives>1?'S':''} RESTANTE${G.lives>1?'S':''}`,'#ff4757');}}}
 else if(G.state==='title'&&G.lv){G.cam.x=(G.cam.x+.4)%(G.lv.w*TS-VW);for(const e of G.lv.enemies)if(e.type!=='drone'||true){e.anim+=.1;if(e.type==='drone'){e.x+=e.dir*e.sp;if(e.x<e.x0||e.x>e.x1-e.w)e.dir*=-1;}else{e.x+=e.dir*e.sp;if(e.x<e.x0){e.x=e.x0;e.dir=1;}if(e.x>e.x1-e.w){e.x=e.x1-e.w;e.dir=-1;}}}}
 if(G.state==='play'||G.state==='caught'||G.state==='painted'){
  const lv=G.lv,tx=clamp(P.x+P.w/2-VW/2+P.facing*36,0,lv.w*TS-VW),ty=clamp(P.y-VH/2+10,0,lv.h*TS-VH);G.cam.x+=(tx-G.cam.x)*.1;G.cam.y+=(ty-G.cam.y)*.12;}
 if(G.shake>0)G.shake*=.88;if(G.shake<.3)G.shake=0;
 for(const p of G.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.03;p.life--;}G.parts=G.parts.filter(p=>p.life>0);
 for(const f of G.floats){f.y-=.4;f.life--;}G.floats=G.floats.filter(f=>f.life>0);
 for(const o of G.toasts)o.life--;G.toasts=G.toasts.filter(o=>o.life>0);
 Object.assign(prev,I);
}
let last=performance.now(),acc=0;
function frame(now){acc+=Math.min(100,now-last);last=now;while(acc>=1000/60){step();acc-=1000/60;}if(G.state==='title'&&G.lv)P.x=-999;if(G.state==='map')drawMap();else render();requestAnimationFrame(frame);}

/* ============ INPUT ============ */
const KM={ArrowLeft:'left',a:'left',q:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',z:'up',ArrowDown:'down',s:'down',' ':'jump',k:'jump',x:'spray',j:'spray',X:'spray',Shift:'spray'};
addEventListener('keydown',e=>{if(document.activeElement&&document.activeElement.tagName==='INPUT'){if(e.key==='Enter')$('#btnStart').click();return;}
 const k=KM[e.key]||KM[e.key.toLowerCase()];if(k){kb[k]=true;e.preventDefault();}
 if((e.key==='p'||e.key==='P'||e.key==='Escape')&&(G.state==='play'))pause();
 if(G.state==='map'){if(e.key==='ArrowRight'||e.key==='ArrowDown'){G.mapSel=(G.mapSel+1)%LEVELS.length;updateMapInfo();}if(e.key==='ArrowLeft'||e.key==='ArrowUp'){G.mapSel=(G.mapSel+LEVELS.length-1)%LEVELS.length;updateMapInfo();}if(e.key==='Enter')$('#btnGoSpot').click();return;}
 if(e.key==='Enter'){const o=document.querySelector('.ov.show button');if(o)o.click();}});
addEventListener('keyup',e=>{const k=KM[e.key]||KM[e.key.toLowerCase()];if(k)kb[k]=false;});
addEventListener('blur',()=>{for(const k in kb)kb[k]=false;});
const pad=$('#pad'),ptr=new Map();
function keyAt(e){const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest&&el.closest('[data-k]');return b?b.dataset.k:null;}
function sync(){touch={};for(const k of ptr.values())if(k)touch[k]=true;pad.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',!!touch[b.dataset.k]));}
pad.addEventListener('pointerdown',e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId);}catch(_){}ptr.set(e.pointerId,keyAt(e));sync();});
pad.addEventListener('pointermove',e=>{if(ptr.has(e.pointerId)){ptr.set(e.pointerId,keyAt(e));sync();}});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>pad.addEventListener(t,e=>{ptr.delete(e.pointerId);sync();}));
pad.addEventListener('contextmenu',e=>e.preventDefault());

function showOv(id){document.querySelectorAll('.ov').forEach(o=>o.classList.toggle('show',o.id===id));}
function hideOv(){document.querySelectorAll('.ov').forEach(o=>o.classList.remove('show'));}
function pause(){if(G.state!=='play')return;G.state='pause';showOv('ovPause');window.LM&&LM.pause(true);}
function toMenu(){openMap();}
$('#btnStart').onclick=()=>{beep(660,.1);G.blaze=(norm($('#blaze').value).replace(/[^A-Z0-9]/g,'')||'DEMA').slice(0,7);saveProg();openMap();};
$('#btnHelp').onclick=()=>{G.helpFrom='ovTitle';showOv('ovHelp');};
$('#btnHelp2').onclick=()=>{G.helpFrom='ovPause';showOv('ovHelp');};
$('#btnHelpClose').onclick=()=>showOv(G.helpFrom||'ovTitle');
$('#btnGo').onclick=()=>{hideOv();G.state='play';beep(784,.1);if(window.LM){LM.play(G.lv.def.id);const so=LM.SONGS[G.lv.def.id];if(so)toast('♪ '+so.name,'#2de2e6');}};
$('#btnNext').onclick=()=>{const go=()=>{if(doneCount()===NMAIN()&&!G.finalSeen){G.finalSeen=1;victory();}else openMap();};if(perkDue())showPerk(go);else go();};
$('#btnRetry').onclick=()=>startMission(G.li);
function startMission(i){const c=G.prog.carry;G.lives=c?Math.min(maxLives(),c.lives):maxLives();G.paint=c?c.paint:60;G.score=0;startLevel(i,true);}
$('#btnGoSpot').onclick=()=>{const l=LEVELS[G.mapSel];if(unlocked(l)){beep(784,.1);startMission(G.mapSel);}};
$('#btnFinal').onclick=()=>victory();
$('#btnMapBack').onclick=()=>{G.state='title';G.lv=buildLevel(2);G.cam.y=0;showOv('ovTitle');};
$('#btnReset').onclick=()=>{const b=$('#btnReset');if(!b.dataset.c){b.dataset.c=1;b.textContent='Sûr ? Re-cliquer';setTimeout(()=>{b.dataset.c='';b.textContent='Effacer';},3000);return;}b.dataset.c='';b.textContent='Effacer';G.prog={done:{},best:{},carry:null,perks:[],perkTier:0};G.finalSeen=0;saveProg();G.mapSel=0;updateMapInfo();};
const mapCv=$('#mapCv'),mapCtx=mapCv.getContext('2d');
mapCv.addEventListener('pointerdown',e=>{const r=mapCv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*VW,y=(e.clientY-r.top)/r.height*VH;let best=-1,bd=1e9;
 LEVELS.forEach((l,i)=>{const d=Math.hypot(l.map[0]-x,l.map[1]-y);if(d<bd){bd=d;best=i;}});if(bd<26){G.mapSel=best;beep(600,.04);updateMapInfo();}});
$('#btnOvMenuMap').onclick=()=>openMap();
$('#btnResume').onclick=()=>{hideOv();G.state='play';window.LM&&LM.pause(false);};
$('#pauseBtn').onclick=()=>{if(G.state==='play')pause();else if(G.state==='pause'){hideOv();G.state='play';window.LM&&LM.pause(false);}};
[$('#btnMenu1'),$('#btnMenu2'),$('#btnMenu3')].forEach(b=>b.onclick=toMenu);$('#btnMenu1').textContent='Retour à la carte';$('#btnMenu2').textContent='Retour à la carte';$('#btnMenu3').textContent='Quitter (carte)';
$('#btnAgain').onclick=()=>$('#btnStart').click();
function renderStyles(){const bl=(norm($('#blaze').value).replace(/[^A-Z0-9]/g,'')||'DEMA').slice(0,7),box=$('#styles');box.innerHTML='';
 Object.keys(STY).forEach((k,idx)=>{const b=document.createElement('button');b.className=k===G.style?'sel':'';b.type='button';
  const c=mk(104,56),q=c.getContext('2d');px(q,0,0,104,56,'#55545f');noise(q,0,0,104,56,['#4a4954','#62616c'],300,idx+3);for(let x=0;x<104;x+=26)px(q,x,0,1,56,'#45444e');
  q.drawImage(makePiece(bl,96,48,PALS[idx],3,k),4,4);b.appendChild(c);
  b.insertAdjacentHTML('beforeend',`<b>${STY[k].name}</b><i>${STY[k].info}</i>`);
  b.onclick=()=>{G.style=k;beep(700,.05);renderStyles();};box.appendChild(b);});}
$('#blaze').addEventListener('input',renderStyles);renderStyles();
Promise.all(["'TitanOne'","'ArchivoBlack'","'PermanentMarker'"].map(f=>document.fonts.load('40px '+f).catch(()=>{}))).then(()=>renderStyles());
window.__G=G;window.__P=P;window.__kb=kb;window.__start=startLevel;

loadProg();renderStyles();
G.lv=buildLevel(2);
requestAnimationFrame(frame);
})();
