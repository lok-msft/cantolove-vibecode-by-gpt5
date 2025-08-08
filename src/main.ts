import './style.css';
import { Router } from './router';
import { initProgress } from './progress';
import { ensureVoices } from './tts';

// Boot app
const mount = document.getElementById('app')!;
mount.innerHTML = `
  <div class="app-shell">
    <header class="glass topbar">
      <div class="brand">
        <span class="logo">🍡</span>
        <h1>CantoLove</h1>
      </div>
      <nav>
        <a href="#/home">Home</a>
        <a href="#/flashcards">Flashcards</a>
        <a href="#/quiz">Quiz</a>
        <a href="#/game">Mouse & Dumplings</a>
        <a href="#/profile">Profile</a>
      </nav>
    </header>
    <main id="view" class="view"></main>
    <footer class="glass footer">Made with ❤ for you — keep going 每日加油!</footer>
  </div>
`;

initProgress();
ensureVoices();
Router.init('view');
