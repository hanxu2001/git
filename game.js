(function(){
'use strict';
function move(board,dir){
 const next=board.map(r=>r.slice());let gain=0;
 for(let line=0;line<4;line++){
  const pos=Array.from({length:4},(_,i)=>dir==='left'?[line,i]:dir==='right'?[line,3-i]:dir==='up'?[i,line]:[3-i,line]);
  const values=pos.map(([r,c])=>board[r][c]).filter(Boolean),out=[];
  for(let i=0;i<values.length;i++){if(values[i]===values[i+1]){out.push(values[i]*2);gain+=values[i]*2;i++;}else out.push(values[i]);}
  pos.forEach(([r,c],i)=>next[r][c]=out[i]||0);
 }
 return {board:next,gain,changed:next.some((row,r)=>row.some((v,c)=>v!==board[r][c]))};
}
function canMove(b){return b.some((row,r)=>row.some((v,c)=>!v||(c<3&&v===row[c+1])||(r<3&&v===b[r+1][c])));}
if(typeof module!=='undefined')module.exports={move,canMove};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);let board,score,best=0,previous,won,finished;
try{best=Number(localStorage.getItem('2048-best'))||0;}catch(e){}
function spawn(){const empty=[];board.forEach((row,r)=>row.forEach((v,c)=>{if(!v)empty.push([r,c]);}));if(!empty.length)return;const [r,c]=empty[Math.floor(Math.random()*empty.length)];board[r][c]=Math.random()<.9?2:4;return r*4+c;}
function render(index){const colors=['#eee7dc','#ecdfc4','#efb17a','#ef9665','#ed7c5e','#e96143'];$('board').replaceChildren(...board.flat().map((v,i)=>{const el=document.createElement('div');el.className='tile'+(v?' filled':'')+(v>=128?' large':'')+(i===index?' spawn':'');el.textContent=v||'';el.style.setProperty('--color',colors[Math.log2(v)-1]||'#dcb34e');el.style.setProperty('--text',v>4?'#fff9ed':'#665b4b');el.setAttribute('aria-label',`第${Math.floor(i/4)+1}行第${i%4+1}列：${v||'空'}`);return el;}));$('score').textContent=score;$('best').textContent=best;$('undo').disabled=!previous;}
function reset(){board=Array.from({length:4},()=>Array(4).fill(0));score=0;previous=null;won=false;finished=false;spawn();spawn();$('overlay').hidden=true;$('status').textContent='向任意方向移动，开始挑战。';render();}
function result(win){$('result').textContent=win?'你好，2048！':`游戏结束 · ${score}分`;$('continue').hidden=!win;$('overlay').hidden=false;}
function play(dir){if(finished||!$('overlay').hidden)return;const next=move(board,dir);if(!next.changed)return;previous={board:board.map(r=>r.slice()),score,won};board=next.board;score+=next.gain;if(score>best){best=score;try{localStorage.setItem('2048-best',String(best));}catch(e){}}render(spawn());$('status').textContent=next.gain?`本次合并 +${next.gain} 分。`:'继续寻找可以合并的数字。';finished=!canMove(board);if(!won&&board.flat().some(v=>v>=2048)){won=true;result(true);}else if(finished)result(false);}
$('new').onclick=$('again').onclick=reset;
$('continue').onclick=()=>{$('overlay').hidden=true;if(finished)result(false);};
$('undo').onclick=()=>{if(!previous)return;({board,score,won}=previous);previous=null;finished=false;$('overlay').hidden=true;$('status').textContent='已撤销上一步。';render();};
const keys={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down'};
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const dir=keys[e.key.toLowerCase()];if(dir){e.preventDefault();play(dir);}});
let start=null;$('board').addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY,id:e.pointerId};$('board').setPointerCapture(e.pointerId);});$('board').addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;play(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');});$('board').addEventListener('pointercancel',()=>start=null);reset();
})();
