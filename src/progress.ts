export type DayProgress = {
  date: string; // YYYY-MM-DD
  xp: number; // points earned
  goal: number; // daily goal points
}

const KEY = 'canto.progress.v1';

export function initProgress(){
  const raw = localStorage.getItem(KEY);
  if(!raw){
    const today = toDateKey(new Date());
    const seed: DayProgress[] = [{ date: today, xp: 0, goal: 30 }];
    localStorage.setItem(KEY, JSON.stringify(seed));
  }
}

export function getProgress(): DayProgress[]{
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as DayProgress[] } catch { return [] }
}

export function saveProgress(data: DayProgress[]){
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function addXP(points: number){
  const today = toDateKey(new Date());
  const list = getProgress();
  const item = list.find(i => i.date === today);
  if(item) item.xp += points; else list.push({ date: today, xp: points, goal: 30 });
  saveProgress(list);
}

export function setDailyGoal(goal: number){
  const today = toDateKey(new Date());
  const list = getProgress();
  const item = list.find(i => i.date === today);
  if(item) item.goal = goal; else list.push({ date: today, xp: 0, goal });
  saveProgress(list);
}

export function todayProgress(){
  const today = toDateKey(new Date());
  const list = getProgress();
  const item = list.find(i => i.date === today) || { date: today, xp: 0, goal: 30 };
  return item;
}

export function toDateKey(d: Date){
  return d.toISOString().slice(0,10);
}
