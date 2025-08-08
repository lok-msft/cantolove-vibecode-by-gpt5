import { addXP } from '../progress';
import { speakCantonese } from '../tts';
import { CORE_WORDS } from '../words';

export function GameView(){
  (window as any).__afterRender = () => initGame();
  return `
  <section class="game-wrap">
    <canvas id="game" width="720" height="540"></canvas>
    <aside class="card sidebar glass">
      <h3 class="section-title">Mouse & Dumplings</h3>
      <p>Use arrow keys. Each dumpling gives XP and speaks a Cantonese word.</p>
      <div class="card" id="stats">Score: 0</div>
      <div class="card">
        <h4>Words announced</h4>
        <ul id="words" style="max-height:240px; overflow:auto; margin:0; padding-left:18px"></ul>
      </div>
      <div class="card">
        <button class="btn" id="restart">Restart</button>
      </div>
      <div class="card">
        <h4>Controls</h4>
        <ul>
          <li>⬆ ⬇ ⬅ ➡ to move</li>
          <li>Eat dumplings to grow</li>
          <li>Don’t hit walls or yourself</li>
        </ul>
      </div>
    </aside>
  </section>`;
}

// Game constants
const cell = 18;
const cols = 40; // 40*18=720
const rows = 30; // 30*18=540

let ctx: CanvasRenderingContext2D;

function initGame(){
  const canvas = document.getElementById('game') as HTMLCanvasElement;
  const restartBtn = document.getElementById('restart')!;
  ctx = canvas.getContext('2d')!;

  const game = createGame();
  let raf: number | null = null;

  const loop = () => {
    game.update();
    game.draw();
    raf = requestAnimationFrame(loop);
  };
  loop();

  window.onkeydown = (e) => {
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
    game.onKey(e.key);
  };

  restartBtn.addEventListener('click', ()=>{
    if(raf) cancelAnimationFrame(raf);
    const g2 = createGame();
    Object.assign(game, g2);
  });
}

function createGame(){
  const mouse = [{x: 10, y: 10}];
  let dir = {x: 1, y: 0};
  let pending: {x:number,y:number}[] = [];
  let speedMs = 120; let last = 0;
  let food = randomEmpty();
  let score = 0;
  const wordsSpoken: string[] = [];

  function update(){
    const now = performance.now();
    if(now - last < speedMs) return;
    last = now;

    const head = { x: (mouse[0].x + dir.x + cols) % cols, y: (mouse[0].y + dir.y + rows) % rows };
    mouse.unshift(head);

    if(head.x === food.x && head.y === food.y){
      // Eat dumpling
      score += 10; addXP(3);
      const w = CORE_WORDS[Math.floor(Math.random()*CORE_WORDS.length)];
      wordsSpoken.unshift(`${w.hanzi} (${w.jyutping})`);
      wordsSpoken.splice(12);
      speakCantonese(`${w.hanzi} — ${w.jyutping}`);
      food = randomEmpty();
      speedMs = Math.max(60, speedMs - 2);
    } else {
      mouse.pop();
    }

    // Collision with self
    for(let i=1;i<mouse.length;i++){
      if(mouse[i].x===head.x && mouse[i].y===head.y){
        // reset
        mouse.splice(1);
        dir = {x:1,y:0};
        score = 0; speedMs = 120; food = randomEmpty();
      }
    }

    // Update sidebar
    const stats = document.getElementById('stats');
    if(stats) stats.textContent = `Score: ${score}`;
    const list = document.getElementById('words');
    if(list){
      list.innerHTML = wordsSpoken.map(w=>`<li>${w}</li>`).join('');
    }
  }

  function draw(){
    ctx.clearRect(0,0,cols*cell, rows*cell);
    // Grid bg
    for(let y=0;y<rows;y++){
      for(let x=0;x<cols;x++){
        ctx.fillStyle = (x+y)%2===0? 'rgba(255,255,255,0.05)': 'rgba(255,255,255,0.03)';
        ctx.fillRect(x*cell, y*cell, cell, cell);
      }
    }
    // Food (dumpling)
    drawDumpling(food.x, food.y);
    // Mouse (snake)
    for(let i=0;i<mouse.length;i++){
      drawMouse(mouse[i].x, mouse[i].y, i===0);
    }
  }

  function onKey(k: string){
    if(k==='ArrowUp' && dir.y!==1) dir = {x:0,y:-1};
    if(k==='ArrowDown' && dir.y!==-1) dir = {x:0,y:1};
    if(k==='ArrowLeft' && dir.x!==1) dir = {x:-1,y:0};
    if(k==='ArrowRight' && dir.x!==-1) dir = {x:1,y:0};
  }

  function drawMouse(x:number, y:number, head=false){
    const px = x*cell, py=y*cell;
    ctx.fillStyle = head? '#ffd36c' : '#ffe7a6';
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(px+2, py+2, cell-4, cell-4, 6); ctx.fill(); ctx.stroke();
    if(head){
      // ears
      ctx.fillStyle = '#ff9bd3';
      ctx.beginPath(); ctx.arc(px+6, py+6, 3, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(px+cell-6, py+6, 3, 0, Math.PI*2); ctx.fill();
      // eyes
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(px+6, py+cell-6, 2, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(px+cell-6, py+cell-6, 2, 0, Math.PI*2); ctx.fill();
    }
  }

  function drawDumpling(x:number,y:number){
    const px = x*cell, py=y*cell;
    // dumpling
    ctx.fillStyle = '#ffffffcc';
    ctx.beginPath();
    ctx.moveTo(px+3, py+cell-3);
    ctx.quadraticCurveTo(px+cell/2, py+2, px+cell-3, py+cell-3);
    ctx.closePath(); ctx.fill();
    // pleats
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    for(let i=1;i<5;i++){
      ctx.moveTo(px+cell*i/5, py+cell-3);
      ctx.lineTo(px+cell*i/5, py+cell-10);
    }
    ctx.stroke();
  }

  function randomEmpty(){
    return { x: Math.floor(Math.random()*cols), y: Math.floor(Math.random()*rows) };
  }

  return { update, draw, onKey };
}
