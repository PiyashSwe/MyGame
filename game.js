const C=24,W=10,H=20;
const cv=document.getElementById('board'),ctx=cv.getContext('2d');
const nv=document.getElementById('next'),nctx=nv.getContext('2d');
const ov=document.getElementById('ov');
const SH={I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]]};
const COL={I:'#26c6da',O:'#fbc02d',T:'#ab47bc',S:'#66bb6a',Z:'#ef5350',J:'#42a5f5',L:'#ff9800'};
const KEYS=Object.keys(SH);
let grid,cur,nxt,score,lines,level,over,paused,last,acc,raf;

function rnd(){const k=KEYS[Math.random()*7|0];return{k,m:SH[k].map(r=>r.slice()),x:0,y:0}}
function spawn(){cur=nxt||rnd();nxt=rnd();cur.x=(W-cur.m[0].length)/2|0;cur.y=0;
  if(hit(cur.m,cur.x,cur.y)){over=true;show('Game Over\nEnter / tap restart')}drawNext()}
function hit(m,px,py){for(let y=0;y<m.length;y++)for(let x=0;x<m[y].length;x++)if(m[y][x]){
  const gx=px+x,gy=py+y;if(gx<0||gx>=W||gy>=H||(gy>=0&&grid[gy][gx]))return true}return false}
function rotate(m){return m[0].map((_,i)=>m.map(r=>r[i]).reverse())}
function move(dx){if(!hit(cur.m,cur.x+dx,cur.y))cur.x+=dx}
function rot(){const m=rotate(cur.m);for(const k of[0,-1,1,-2,2])if(!hit(m,cur.x+k,cur.y)){cur.m=m;cur.x+=k;return}}
function down(){if(!hit(cur.m,cur.x,cur.y+1)){cur.y++;return true}lock();return false}
function drop(){let n=0;while(!hit(cur.m,cur.x,cur.y+1)){cur.y++;n++}score+=n*2;lock()}
function lock(){cur.m.forEach((r,y)=>r.forEach((v,x)=>{if(v&&cur.y+y>=0)grid[cur.y+y][cur.x+x]=cur.k}));
  let n=0;for(let y=H-1;y>=0;y--)if(grid[y].every(v=>v)){grid.splice(y,1);grid.unshift(Array(W).fill(0));n++;y++}
  if(n){score+=[0,100,300,500,800][n]*level;lines+=n;level=1+(lines/10|0)}
  spawn();ui()}
function ui(){score_.textContent=score;lines_.textContent=lines;level_.textContent=level}
const score_=document.getElementById('score'),lines_=document.getElementById('lines'),level_=document.getElementById('level');
function cell(c,x,y,k,s){c.fillStyle=COL[k];c.fillRect(x*s+1,y*s+1,s-2,s-2);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x*s+1,y*s+1,s-2,4)}
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v)}
function draw(){
  ctx.clearRect(0,0,cv.width,cv.height);ctx.strokeStyle=css('--grid');ctx.lineWidth=1;
  for(let i=1;i<W;i++){ctx.beginPath();ctx.moveTo(i*C,0);ctx.lineTo(i*C,H*C);ctx.stroke()}
  for(let i=1;i<H;i++){ctx.beginPath();ctx.moveTo(0,i*C);ctx.lineTo(W*C,i*C);ctx.stroke()}
  grid.forEach((r,y)=>r.forEach((k,x)=>k&&cell(ctx,x,y,k,C)));
  if(cur&&!over){let gy=cur.y;while(!hit(cur.m,cur.x,gy+1))gy++;
    ctx.globalAlpha=.25;cur.m.forEach((r,y)=>r.forEach((v,x)=>v&&cell(ctx,cur.x+x,gy+y,cur.k,C)));ctx.globalAlpha=1;
    cur.m.forEach((r,y)=>r.forEach((v,x)=>v&&cell(ctx,cur.x+x,cur.y+y,cur.k,C)))}}
function drawNext(){nctx.clearRect(0,0,80,80);const s=18,m=nxt.m,ox=(80-m[0].length*s)/2/s,oy=(80-m.length*s)/2/s;
  m.forEach((r,y)=>r.forEach((v,x)=>v&&cell(nctx,ox+x,oy+y,nxt.k,s)))}
function show(t){ov.textContent=t;ov.style.display='flex';ov.style.whiteSpace='pre-line'}
function hide(){ov.style.display='none'}
function loop(t){
  const d=t-last;last=t;
  if(!paused&&!over){acc+=d;const sp=Math.max(80,800-(level-1)*70);if(acc>sp){acc=0;down()}}
  draw();raf=requestAnimationFrame(loop)}
function start(){grid=Array.from({length:H},()=>Array(W).fill(0));score=0;lines=0;level=1;over=false;paused=false;acc=0;nxt=null;
  hide();spawn();ui();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function togglePause(){if(over)return;paused=!paused;paused?show('Paused'):hide()}
function act(a){if(over){if(a==='drop'||a==='rot')start();return}if(paused)return;
  ({left:()=>move(-1),right:()=>move(1),rot,down:()=>{if(down())score++;ui()},drop:()=>{drop();ui()}})[a]()}
document.addEventListener('keydown',e=>{
  const m={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rot',ArrowDown:'down',' ':'drop'}[e.key];
  if(m){e.preventDefault();act(m)}else if(e.key==='p'||e.key==='P')togglePause();else if(e.key==='Enter')start()});
document.querySelectorAll('.pad button').forEach(b=>{
  let t;const a=b.dataset.a;
  b.addEventListener('pointerdown',e=>{e.preventDefault();act(a);if(a==='left'||a==='right'||a==='down'){t=setInterval(()=>act(a),110)}});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>clearInterval(t)))});
document.getElementById('pause').onclick=togglePause;
ov.onclick=()=>{over?start():togglePause()};
start();