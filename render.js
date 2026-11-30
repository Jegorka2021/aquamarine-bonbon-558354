import {MENU} from './engine.js';

// Simulation stays in its tested 640 × 360 space; projection is shared with hit testing.
export function project(x,y){const depth=Math.max(0,Math.min(1,(y-152)/192));return {x:320+(x-320)*(.86+.14*depth),y:196+(y-152)*.78,scale:.86+.14*depth};}
export function hitTable(t,x,y){const p=project(t.x,t.y);return (Math.abs(x-p.x)<71*p.scale&&y>p.y-45*p.scale&&y<p.y+29*p.scale)||(Math.abs(x-p.x)<40&&Math.abs(y-(p.y-64*p.scale))<9);}
const FRAMES=[[117,19,259,419],[526,20,256,418],[1000,23,262,415],[1386,25,334,404],[22,532,400,326],[450,503,421,352],[901,513,420,342]];
const FOODS={coffee:[1356,589,118,148],beer:[1477,589,125,148],burger:[1605,589,158,148]};
export function renderer(canvas){
 const c=canvas.getContext('2d'),bg=new Image(),atlas=new Image();
 bg.src='assets/interior-v2.webp';atlas.src='assets/sprites-v2.webp';
 let facing=1,lastX=312,lastY=328,travel=0;
 const ready=im=>im.complete&&im.naturalWidth>0;
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const text=(s,x,y,col='#f7deb0',size=7)=>{c.fillStyle=col;c.font=`600 ${size}px system-ui,sans-serif`;c.textAlign='center';c.fillText(s,x,y)};
 function badge(s,x,y,active=false){c.font='600 6.5px system-ui,sans-serif';let w=c.measureText(s).width+13;c.fillStyle=active?'#deb15a':'#271d16e8';c.strokeStyle=active?'#fff1bd':'#c5944d';c.lineWidth=.55;c.beginPath();c.roundRect(x-w/2,y-8,w,13,2);c.fill();c.stroke();text(s,x,y+.5,active?'#291c10':'#eed9ae',6.5);}
 function sprite(frame,x,bottom,height,flip=false){if(!ready(atlas))return;let [sx,sy,sw,sh]=FRAMES[frame],w=sw/sh*height;c.save();c.translate(x,bottom);if(flip)c.scale(-1,1);c.drawImage(atlas,sx,sy,sw,sh,-w/2,-height,w,height);c.restore();}
 function shadow(x,y,w=17){c.fillStyle='#160c0866';c.beginPath();c.ellipse(x,y,w,w*.24,0,0,Math.PI*2);c.fill();}
 function food(type,x,y,size=13){if(!ready(atlas))return;const f=FOODS[type];c.drawImage(atlas,...f,x-size/2,y-size,size,size);}
 function steam(x,y,t){c.save();c.strokeStyle='#fff4d766';c.lineWidth=.6;for(let i=0;i<2;i++){c.beginPath();c.moveTo(x+i*2,y);c.quadraticCurveTo(x-2+i*2+Math.sin(t+i),y-4,x+i*2,y-8);c.stroke()}c.restore();}
 function table(t,now){let p=project(t.x,t.y),s=p.scale;shadow(p.x,p.y+24*s,54*s);let f=t.party?(t.id%2?5:6):4;
 // Match furniture scale across empty and occupied atlas frames.
 let h=FRAMES[f][3]/400*133*s;sprite(f,p.x,p.y+28*s,h);
 if(t.state==='dirty'){for(let i=0;i<2;i++){c.fillStyle='#ead8b7';c.beginPath();c.ellipse(p.x-16+i*30,p.y-22,8,3,0,0,7);c.fill();rect(p.x-18+i*30,p.y-23,5,1,'#6d4326')}}
 badge(String(t.id),p.x,p.y-12,false);
 if(t.party&&t.state==='eating')steam(p.x-19,p.y-29,now/800);
 }
 function waiter(g,now){let v=g.v,p=project(v.x,v.y),moving=v.path.length&&!g.paused&&g.phase==='playing';const dx=v.x-lastX,dy=v.y-lastY;if(Math.abs(dx)+Math.abs(dy)>.01){travel+=Math.hypot(dx,dy);if(Math.abs(dx)>.02)facing=dx>0?1:-1}lastX=v.x;lastY=v.y;
 let frame=moving?(dy<-.01&&Math.abs(dy)>Math.abs(dx)?2:1):0,bob=moving?Math.sin(travel*.4)*.7:0,height=110*p.scale;
 shadow(p.x,p.y,13*p.scale);c.save();c.translate(p.x,p.y+bob);if(moving)c.rotate(Math.sin(travel*.2)*.012);sprite(frame,0,0,height,frame===1&&facing<0);c.restore();
 // Items follow the tray, not the centre of the character.
 let side=frame===1?facing:1,tx=p.x+side*30*p.scale,ty=p.y-height*.63+bob;
 if(v.dirty){c.strokeStyle='#cbbd9c';c.lineWidth=1.5;for(let i=0;i<v.dirty;i++){c.beginPath();c.ellipse(tx,ty-i*1.5,7,2,0,0,7);c.stroke()}}
 else v.tray.forEach((item,i)=>food(item.type,tx+(i-1)*5,ty,11));
 if(v.action){c.strokeStyle='#f6d47c';c.lineWidth=1.2;c.beginPath();c.ellipse(p.x,p.y+1,14,4,0,0,Math.PI*2);c.stroke()}
 }
 return g=>{
 c.setTransform(canvas.width/640,0,0,canvas.height/360,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.clearRect(0,0,640,360);
 if(!ready(bg)||!ready(atlas)){rect(0,0,640,360,'#21180f');text('Připravujeme bar…',320,180,'#e7bc6b',12);return}
 c.drawImage(bg,0,0,640,360);const now=performance.now(),clock=g.paused?g.time*1000:now;
 // Roman is a separate sprite, occluded by the real counter edge.
 sprite(3,325,167,48);c.drawImage(bg,0,bg.naturalHeight*.458,bg.naturalWidth,bg.naturalHeight*.095,0,164.88,640,34.2);
 badge('VÝDEJ',312,191,g.items.some(i=>i.state==='ready'));badge('MYČKA',536,191,!!g.v.dirty);
 if(g.items.some(i=>i.state==='preparing'))steam(328,162,clock/700);
 let layers=g.tables.map(t=>({depth:t.y+13,draw:()=>table(t,clock)}));layers.push({depth:g.v.y,draw:()=>waiter(g,clock)});layers.sort((a,b)=>a.depth-b.depth).forEach(l=>l.draw());
 // Status labels are a separate readable layer; art never obscures a required action.
 for(let t of g.tables){let p=project(t.x,t.y);if(t.party){let label={choosing:'VYBÍRAJÍ',order:'OBJEDNAT',waiting:'ČEKAJÍ',eating:'DOBROU CHUŤ',pay:'ZAPLATIT'}[t.state];badge(label,p.x,p.y-64*p.scale,['order','pay'].includes(t.state));rect(p.x-19,p.y-54*p.scale,38,2,'#3b221c');rect(p.x-19,p.y-54*p.scale,38*t.party.s/100,2,t.party.s<35?'#db805c':'#b7c17c');}else if(t.state==='dirty')badge('UKLIDIT',p.x,p.y-52*p.scale,true);}
 if(g.v.target){let t=g.tables[g.v.target.id-1],p=t?project(t.x,t.y+34):project(g.v.target.kind==='pass'?312:536,152);c.strokeStyle='#f3cc7a99';c.lineWidth=.8;c.beginPath();c.ellipse(p.x,p.y,9,3,0,0,7);c.stroke()}
 if(g.queue.length)badge('ČEKAJÍCÍ SKUPINY: '+g.queue.length,80,347,true);
 // Subtle amber dust in the sunbeam, disabled by reduced-motion preference.
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!g.paused){c.fillStyle='#ffe5a63d';for(let i=0;i<12;i++){let x=450+Math.sin(i*7.1)*66,y=210+(i*13+clock/180)%115;c.fillRect(x,y,.6,.6)}}
 };
}
