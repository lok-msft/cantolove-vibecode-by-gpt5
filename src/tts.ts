const VOICE_KEY = 'canto.tts.voiceURI.v1';

// Simple TTS helper using Web Speech API with Cantonese prioritization
let cachedVoices: SpeechSynthesisVoice[] = [];
let loading: Promise<SpeechSynthesisVoice[]> | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve([]);

  const have = synth.getVoices();
  if (have && have.length) {
    cachedVoices = have;
    return Promise.resolve(have);
  }
  if (loading) return loading;

  loading = new Promise<SpeechSynthesisVoice[]>((resolve) => {
    const timeout = setTimeout(() => {
      const v = synth.getVoices();
      cachedVoices = v;
      resolve(v);
    }, 2000);
    const onChange = () => {
      clearTimeout(timeout);
      synth.removeEventListener('voiceschanged', onChange);
      const v = synth.getVoices();
      cachedVoices = v;
      resolve(v);
    };
    synth.addEventListener('voiceschanged', onChange);
  });

  return loading;
}

function isCantoneseVoice(v: SpeechSynthesisVoice): boolean {
  const lang = (v.lang || '').toLowerCase();
  const name = (v.name || '').toLowerCase();
  // Prefer Cantonese/HK
  const cantoneseHints = [
    'zh-hk', 'yue', 'yue-hant-hk', 'zh-yue', 'cantonese', 'hong kong', '粵', '粤'
  ];
  return cantoneseHints.some(h => lang.includes(h) || name.includes(h));
}

function pickCantoneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  if (!voices || !voices.length) return undefined;
  // 1) Direct Cantonese
  const yue = voices.find(isCantoneseVoice);
  if (yue) return yue;
  // 2) Traditional Chinese as fallback (closer to HK)
  const zhHant = voices.find(v => /zh(-|_)tw|zh(-|_)mo|hant/.test((v.lang || '').toLowerCase()));
  if (zhHant) return zhHant;
  // 3) Any Chinese
  const zh = voices.find(v => (v.lang || '').toLowerCase().startsWith('zh'));
  if (zh) return zh;
  return undefined;
}

function extractHanzi(text: string): string {
  // Keep only CJK Unified Ideographs blocks (incl. Extension A)
  const matches = text.match(/[\u3400-\u4DBF\u4E00-\u9FFF]+/g);
  return matches ? matches.join('') : text;
}

export function ensureVoices(){
  // Preload voices early
  loadVoices().catch(()=>{});
}

export async function listVoices(): Promise<SpeechSynthesisVoice[]>{
  const v = await loadVoices();
  return v;
}

export function setPreferredVoice(voiceURI: string | null){
  if(voiceURI) localStorage.setItem(VOICE_KEY, voiceURI);
  else localStorage.removeItem(VOICE_KEY);
}

function getPreferredVoiceURI(): string | null {
  return localStorage.getItem(VOICE_KEY);
}

function findPreferredVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const uri = getPreferredVoiceURI();
  if(!uri) return undefined;
  return voices.find(v => v.voiceURI === uri);
}

export function speakCantonese(text: string){
  const synth = window.speechSynthesis;
  if(!synth) return;

  const toSpeak = extractHanzi(text);

  loadVoices().then((voices)=>{
    const utter = new SpeechSynthesisUtterance(toSpeak);
    // Strong hint
    utter.lang = 'yue-Hant-HK';

    const preferred = findPreferredVoice(voices);
    const chosen = preferred || pickCantoneseVoice(voices);
    if(chosen) utter.voice = chosen;

    utter.rate = 0.95;
    utter.pitch = 1.05;
    try { synth.cancel(); } catch {}
    synth.speak(utter);
  }).catch(()=>{
    const utter = new SpeechSynthesisUtterance(toSpeak);
    utter.lang = 'zh-HK';
    try { synth.cancel(); } catch {}
    synth.speak(utter);
  });
}
