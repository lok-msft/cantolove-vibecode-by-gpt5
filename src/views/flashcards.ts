import { CORE_WORDS } from '../words';
import { addXP } from '../progress';
import { speakCantonese } from '../tts';

export function FlashcardsView(){
  (window as any).__afterRender = () => init();
  return `
  <section class="grid cols-2">
    <div class="glass card">
      <h3 class="section-title">Flashcards</h3>
      <p class="small">Tip: click to flip. Sound plays in Cantonese (if voice available).</p>
      <div id="flashcards" class="card-list"></div>
      <div style="margin-top:12px">
        <button class="btn" id="shuffle">Shuffle</button>
        <button class="btn secondary" id="practice">Practice (speak)</button>
      </div>
    </div>
    <div class="card">
      <h3 class="section-title">How to read Jyutping</h3>
      <p>Jyutping is Cantonese romanization, numbers mark tones: 1 high, 6 low.</p>
      <ul>
        <li>nei5 hou2 — 你好 — Bonjour</li>
        <li>m4 goi1 — 唔該 — S’il vous plaît/Merci (service)</li>
        <li>do1 ze6 — 多謝 — Merci (cadeau)</li>
      </ul>
    </div>
  </section>`;
}

function init(){
  const container = document.getElementById('flashcards')!;
  renderCards(container);
  document.getElementById('shuffle')!.addEventListener('click', ()=>{
    CORE_WORDS.sort(()=> Math.random()-0.5);
    renderCards(container);
  });
  document.getElementById('practice')!.addEventListener('click', ()=>{
    let i = 0;
    const loop = () => {
      if(i>=CORE_WORDS.length) return;
      speakCantonese(CORE_WORDS[i].hanzi + ' — ' + CORE_WORDS[i].jyutping);
      i++; setTimeout(loop, 1200);
    };
    loop();
  });
}

function renderCards(container: HTMLElement){
  container.innerHTML = CORE_WORDS.map((w,i)=>`
    <div class="flashcard" data-i="${i}">
      <div class="inner">
        <div class="face front">
          <div style="font-size:40px">${w.hanzi}</div>
          <div class="small">${w.jyutping}</div>
        </div>
        <div class="face back">
          <div style="font-size:20px">${w.meaning}</div>
        </div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.flashcard').forEach(card=>{
    card.addEventListener('click', ()=>{
      card.classList.toggle('flipped');
      const i = Number((card as HTMLElement).dataset.i);
      addXP(1);
      speakCantonese(CORE_WORDS[i].hanzi);
    });
  });
}
