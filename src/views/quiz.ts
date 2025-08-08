import { CORE_WORDS } from '../words';
import { addXP } from '../progress';
import { speakCantonese } from '../tts';

export function QuizView(){
  (window as any).__afterRender = () => initQuiz();
  return `
  <section class="grid cols-2 quiz">
    <div class="glass card">
      <h3 class="section-title">Quick Quiz</h3>
      <div id="qwrap"></div>
      <div style="display:flex; gap:10px; margin-top:10px">
        <button id="next" class="btn">Next</button>
        <button id="repeat" class="btn secondary">🔊 Speak</button>
      </div>
    </div>
    <div class="card">
      <h3 class="section-title">Tips</h3>
      <p>Listen and choose the correct meaning. Earn XP for correct answers 🥳</p>
    </div>
  </section>`;
}

let index = 0; let score = 0;

function initQuiz(){
  index = 0; score = 0;
  renderQ();
  document.getElementById('next')!.addEventListener('click', ()=>{
    index++; if(index >= CORE_WORDS.length) index = 0; renderQ();
  });
  document.getElementById('repeat')!.addEventListener('click', ()=>{
    const w = CORE_WORDS[index];
    speakCantonese(w.hanzi);
  });
}

function renderQ(){
  const w = CORE_WORDS[index];
  const options = pickOptions(w.meaning);
  const wrap = document.getElementById('qwrap')!;
  wrap.innerHTML = `
    <div class="card">
      <div style="font-size:44px; text-align:center;">${w.hanzi}</div>
      <div class="small" style="text-align:center;">${w.jyutping}</div>
    </div>
    <div class="options">
      ${options.map(o=>`<div class="option" data-ans="${o===w.meaning}">${o}</div>`).join('')}
    </div>
  `;
  speakCantonese(w.hanzi);
  wrap.querySelectorAll('.option').forEach(el=>{
    el.addEventListener('click', ()=>{
      const correct = (el as HTMLElement).dataset.ans === 'true';
      el.classList.add(correct? 'correct': 'wrong');
      if(correct){ addXP(5); }
    })
  })
}

function pickOptions(correct: string){
  const pool = CORE_WORDS.map(w=>w.meaning);
  const opts = new Set<string>([correct]);
  while(opts.size < 4){
    opts.add(pool[Math.floor(Math.random()*pool.length)]);
  }
  return Array.from(opts).sort(()=> Math.random()-0.5);
}
