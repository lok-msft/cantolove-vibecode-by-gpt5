type ViewFn = () => string | HTMLElement;

export const Router = {
  routes: new Map<string, ViewFn>(),
  outletId: 'view',
  init(outletId: string){
    this.outletId = outletId;
    this.routes.set('/home', HomeView);
    this.routes.set('/flashcards', FlashcardsView);
    this.routes.set('/quiz', QuizView);
    this.routes.set('/game', GameView);
    this.routes.set('/profile', ProfileView);

    window.addEventListener('hashchange', ()=> this.render());
    if(!location.hash) location.hash = '#/home';
    this.render();
  },
  render(){
    const outlet = document.getElementById(this.outletId)!;
    const hash = location.hash.replace('#', '') || '/home';
    const view = this.routes.get(hash) || HomeView;
    const content = view();
    if(typeof content === 'string') outlet.innerHTML = content; else {
      outlet.innerHTML = ''; outlet.appendChild(content);
    }
    // hydrate actions if view has script
    const fn = (window as any).__afterRender as (()=>void) | undefined;
    if(fn){ fn(); (window as any).__afterRender = undefined; }
  }
}

// Views (imported lazily below)
import { HomeView } from './views/home';
import { FlashcardsView } from './views/flashcards';
import { QuizView } from './views/quiz';
import { GameView } from './views/game';
import { ProfileView } from './views/profile';
