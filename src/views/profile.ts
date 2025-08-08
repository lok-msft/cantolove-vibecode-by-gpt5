import { getProgress, setDailyGoal, todayProgress } from '../progress';
import { ensureVoices, listVoices, setPreferredVoice } from '../tts';
import { speakCantonese } from '../tts';

export function ProfileView(){
  (window as any).__afterRender = () => init();
  const p = todayProgress();
  return `
  <section class="grid cols-2">
    <div class="glass card">
      <h3 class="section-title">Profile & Goals</h3>
      <div>
        <label>Daily goal (XP): </label>
        <input id="goal" type="number" min="5" max="200" value="${p.goal}" style="width:120px" />
        <button id="save" class="btn">Save</button>
      </div>
      <div style="margin-top:10px">
        <label for="voice">Preferred Cantonese voice: </label>
        <select id="voice" style="min-width:260px"></select>
        <button id="saveVoice" class="btn secondary">Save Voice</button>
        <button id="testVoice" class="btn ghost">Test Voice</button>
        <div id="voiceInfo" class="small" style="margin-top:6px"></div>
      </div>
    </div>
    <div class="card">
      <h3 class="section-title">Progress (last 14 days)</h3>
      <div id="chart" style="height:200px"></div>
    </div>
  </section>`;
}

function init(){
  ensureVoices();
  document.getElementById('save')!.addEventListener('click', ()=>{
    const val = Number((document.getElementById('goal') as HTMLInputElement).value);
    if(!isNaN(val)) setDailyGoal(val);
  });
  renderChart();
  setupVoicePicker();
}

async function setupVoicePicker(){
  const select = document.getElementById('voice') as HTMLSelectElement;
  const info = document.getElementById('voiceInfo') as HTMLElement;
  select.innerHTML = '<option>Loading voices…</option>';
  const voices = await listVoices();
  const yueFirst = voices.filter(v => {
    const lang = (v.lang||'').toLowerCase(); const name=(v.name||'').toLowerCase();
    return ['zh-hk','yue','yue-hant-hk','zh-yue','cantonese','hong kong','粵','粤']
      .some(h => lang.includes(h) || name.includes(h));
  });
  const others = voices.filter(v => !yueFirst.includes(v));
  const ordered = [...yueFirst, ...others];
  select.innerHTML = ordered.map(v => `<option value="${v.voiceURI}">${v.name} — ${v.lang}</option>`).join('');
  info.textContent = yueFirst.length ? `Detected ${yueFirst.length} Cantonese/HK voice(s).` : 'No Cantonese voice detected. Install a Cantonese (zh-HK) voice in your OS/browser and reload the page.';

  document.getElementById('saveVoice')!.addEventListener('click', ()=>{
    const uri = select.value || null;
    setPreferredVoice(uri);
  });
  document.getElementById('testVoice')!.addEventListener('click', ()=>{
    speakCantonese('你好 早晨 多謝');
  });
}

function renderChart(){
  const data = getProgress().slice(-14);
  const max = Math.max(30, ...data.map(d=>Math.max(d.xp, d.goal)));
  const chart = document.getElementById('chart')!;
  chart.innerHTML = `
    <div style="display:grid; grid-template-columns: repeat(${data.length}, 1fr); gap:6px; align-items:end; height:180px">
      ${data.map(d=>{
        const xpH = Math.round((d.xp/max)*160)+20; const goalH = Math.round((d.goal/max)*160)+20;
        return `<div style="display:grid; gap:4px; align-items:end">
          <div class="bar" style="height:${goalH}px; width:12px; background:rgba(255,255,255,0.14); border-radius:6px; position:relative">
            <div style="position:absolute; bottom:0; height:${xpH}px; left:0; right:0; background:linear-gradient(180deg, var(--accent), var(--accent-2)); border-radius:6px"></div>
          </div>
          <div class="small" style="text-align:center">${d.date.slice(5)}</div>
        </div>`
      }).join('')}
    </div>
  `;
}
