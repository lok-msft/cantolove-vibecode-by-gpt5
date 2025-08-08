import { todayProgress } from '../progress';
import { CORE_WORDS } from '../words';

export function HomeView(){
  const p = todayProgress();
  const totalWords = CORE_WORDS.length;
  const greeting = pickGreeting();
  const percent = Math.min(100, Math.round((p.xp / p.goal) * 100));

  (window as any).__afterRender = () => {
    const bar = document.querySelector('.progress .bar') as HTMLElement;
    if(bar) bar.style.width = percent + '%';
  }

  return `
  <section class="hero">
    <div class="glass card">
      <span class="tag">🌸 ${greeting}</span>
      <h2>Bienvenue! Let’s learn Cantonese with joy.</h2>
      <p>Daily goal: <strong>${p.goal} XP</strong></p>
      <div class="progress-wrap">
        <div class="progress" style="--val:${percent}%"><div class="bar"></div></div>
        <span>${p.xp}/${p.goal} XP</span>
      </div>
      <div class="hero stats">
        <div class="stat">Words: <strong>${totalWords}</strong></div>
        <div class="stat">Streak: <strong>🔥</strong></div>
      </div>
      <div style="margin-top:12px; display:flex; gap:10px; flex-wrap:wrap">
        <a class="btn" href="#/flashcards">Start Flashcards</a>
        <a class="btn secondary" href="#/quiz">Take a Quiz</a>
        <a class="btn ghost" href="#/game">Play Mouse & Dumplings</a>
      </div>
    </div>
    <div class="card">
      <h3 class="section-title">Today’s words</h3>
      <div class="card-list">
        ${CORE_WORDS.slice(0,6).map(w => `
          <div class="card">
            <div style="font-size:20px">${w.hanzi}</div>
            <div class="small">${w.jyutping}</div>
            <div class="small">${w.meaning}</div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>
  `;
}

function pickGreeting(){
  const opts = ['Bonjour', 'Salut', 'Coucou', 'Ça va ?', 'Enchantée ✨'];
  return opts[Math.floor(Math.random()*opts.length)];
}
