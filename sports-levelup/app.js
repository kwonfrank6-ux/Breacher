/* ══════════════════════════════════════════════════════════════
   Sports LevelUp — interactive comic prototype
   Screens & content follow the "Sports LevelUp — Wireframes"
   design file (onboarding · home · quests · workout · social ·
   shop · my page), re-styled as a comic-book mock-up.
   ══════════════════════════════════════════════════════════════ */

/* ── state ─────────────────────────────────────────────────── */
const SAVE_KEY = 'sportslevelup-proto';

const DEFAULTS = {
  lang: 'both',
  accent: '#4f86c6',
  anno: false,
  fx: true,
  lv: 4,
  xp: 7421,
  xpMax: 12000,
  points: 1000,
  streak: 7,
  workouts: 142,
  onboarding: { goal: 0, exp: 1, gender: 0, types: [0, 2], freq: 1, char: 0, committed: false },
  questTab: 0,
  buildMode: 0,
  proveMethod: 0,
  shopFilter: 0,
  bagFilter: 0,
  charCat: 0,
  giftPick: 0,
  session: { idx: 1, set: 2, done: [0, 1] },
  todayDone: [0, 1],
  settings: { source: true, autofill: true, restReminder: false, pubWorkouts: true, pubBoard: true, pubGift: true, pubOnline: false },
  claimed: { homeReward: false, quest: false },
};

let S = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (raw) return deepMerge(structuredClone(DEFAULTS), raw);
  } catch (e) { /* fresh start */ }
  return structuredClone(DEFAULTS);
}
function deepMerge(base, over) {
  for (const k of Object.keys(over || {})) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k]) deepMerge(base[k], over[k]);
    else base[k] = over[k];
  }
  return base;
}
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ }
}

/* ── tiny view helpers ─────────────────────────────────────── */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bi = (en, ko, cls = '', style = '') =>
  `<span class="bi ${cls}"${style ? ` style="${style}"` : ''}><span class="en">${esc(en)}</span><span class="ko">${esc(ko)}</span></span>`;
const anno = (text, pos) => `<div class="anno" style="${pos}">${esc(text)}</div>`;
const art = (label, style, cls = '') => `<div class="art ${cls}" style="${style}">${label ? `<span>${esc(label)}</span>` : ''}</div>`;
const emo = (glyph, style, cls = '') => `<div class="art emoji ${cls}" style="${style}"><span>${glyph}</span></div>`;
const bar = (pct, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
const coin = (amt) => `<span class="coin"><b></b>${esc(amt)}</span>`;
const act = (a) => `data-act="${a}"`;
const nfmt = (n) => n.toLocaleString('en-US');

const RARITY = ['#9aa0a6', '#2f86d0', '#8b5cf6', '#e0a92b'];

/* ── progression ───────────────────────────────────────────── */
function addXp(n) {
  S.xp += n;
  let leveled = false;
  while (S.xp >= S.xpMax) {
    S.xp -= S.xpMax;
    S.lv += 1;
    S.xpMax = Math.round(S.xpMax * 1.18);
    leveled = true;
  }
  save(); syncHud();
  if (leveled) burst(`LEVEL ${S.lv}!`);
  return leveled;
}
function addPoints(n) { S.points = Math.max(0, S.points + n); save(); syncHud(); }

function syncHud() {
  byId('hudLv').textContent = S.lv;
  byId('hudXp').textContent = nfmt(S.xp);
  byId('hudP').textContent = nfmt(S.points) + ' P';
  byId('hudStreak').textContent = S.streak + ' 🔥';
  byId('hudBar').style.width = (S.xp / S.xpMax * 100) + '%';
}

const byId = (id) => document.getElementById(id);

function burst(text) {
  if (!S.fx) { toast(text); return; }
  const el = byId('burst');
  byId('burstText').textContent = text;
  el.hidden = false;
  clearTimeout(burst._t);
  burst._t = setTimeout(() => { el.hidden = true; }, 1150);
}

function toast(text) {
  const host = document.querySelector('.phone-screen');
  const old = host.querySelector('.toast');
  if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  host.appendChild(el);
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.remove(), 1700);
}

/* ══════════════════════════════════════════════════════════════
   SCREENS
   ══════════════════════════════════════════════════════════════ */
const SCREENS = {};
const def = (id, o) => { SCREENS[id] = Object.assign({ nav: null }, o); };

/* ── shared pieces ─────────────────────────────────────────── */
const stepBar = (n, total = 9) => `
  <div class="row tight">
    ${bar(n / total * 100, 'xs')}
    <span class="mono">${n}/${total}</span>
  </div>`;

const nextBtn = (en, ko, to, back) => `
  <div class="row" style="margin-top:auto;gap:10px">
    ${back ? `<button class="btn icon" ${act('go:' + back)}>←</button>` : ''}
    <button class="btn primary wide" ${act('go:' + to)}>${bi(en, ko)}</button>
  </div>`;

const question = (en, ko) => `
  <div>
    <span class="mono lbl">Tell us about you</span>
    <div class="bi big" style="margin-top:4px"><span class="en">${esc(en)}</span><span class="ko">${esc(ko)}</span></div>
  </div>`;

function optRow(en, ko, desc, on, i, group) {
  return `<div class="lrow tap ${on ? 'on' : ''}" ${act(`opt:${group}:${i}`)}>
    <div class="art emoji" style="width:40px;height:40px;flex:0 0 40px"><span>${desc.icon || '●'}</span></div>
    <div class="grow">
      ${bi(en, ko, 'mid')}
      <span class="sm">${esc(desc.text || '')}</span>
    </div>
    <div class="check rnd ${on ? 'on' : ''}">${on ? '✓' : ''}</div>
  </div>`;
}

/* ══ 1 · ONBOARDING ═══════════════════════════════════════════ */
def('on-1', {
  group: 'Onboarding · 온보딩', label: '1 · Welcome / login',
  title: 'WELCOME', sub: 'onboarding 1 / 9',
  render: () => `<div class="pad">
    <div class="grow" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;position:relative">
      ${anno("mascot-led, like Liftoff's Jymbo", 'top:6px;right:0')}
      ${emo('🥊', 'width:118px;height:118px', 'round lg')}
      <div class="bubble center" style="max-width:88%">${bi("Welcome! Let's get to it.", '환영해요! 시작해 볼까요?', 'mid')}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button class="btn primary" ${act('go:on-2')}>${bi('Continue with email', '이메일로 계속하기')}</button>
      ${[['Apple', 'Apple로 계속'], ['Google', 'Google로 계속'], ['Facebook', 'Facebook으로 계속']]
      .map(([a, b]) => `<button class="btn" style="font-size:14px" ${act('go:on-2')}>${bi('Continue with ' + a, b)}</button>`).join('')}
    </div>
  </div>`,
});

def('on-2', {
  group: 'Onboarding · 온보딩', label: '2 · Goal',
  title: 'YOUR GOAL', sub: 'onboarding 2 / 9',
  render: () => {
    const opts = [
      ['Lose fat', '체지방 감량', { text: 'Lean down, stay active', icon: '🔥' }],
      ['Build muscle', '근육 키우기', { text: 'Size & strength', icon: '💪' }],
      ['Get stronger', '근력 향상', { text: 'Lift heavier over time', icon: '🏋' }],
      ['Stay healthy', '건강 유지', { text: 'Move more, feel good', icon: '🌿' }],
    ];
    return `<div class="pad">
      ${stepBar(2)}
      ${question("What's your main goal?", '주요 목표가 뭐예요?')}
      <div style="display:flex;flex-direction:column;gap:9px">
        ${opts.map(([en, ko, d], i) => optRow(en, ko, d, S.onboarding.goal === i, i, 'goal')).join('')}
      </div>
      ${nextBtn('Continue', '계속하기', 'on-3')}
    </div>`;
  },
});

def('on-3', {
  group: 'Onboarding · 온보딩', label: '3 · Experience',
  title: 'EXPERIENCE', sub: 'onboarding 3 / 9',
  render: () => {
    const opts = [
      ['Beginner', '입문', { text: 'New to working out', icon: '🌱' }],
      ['Novice', '초급', { text: 'A few months in', icon: '🚶' }],
      ['Intermediate', '중급', { text: '1+ year, consistent', icon: '🏃' }],
      ['Advanced', '상급', { text: 'Years of training', icon: '🦾' }],
    ];
    return `<div class="pad">
      ${stepBar(3)}
      ${question('How experienced are you?', '운동 경력이 어떻게 되나요?')}
      <div style="display:flex;flex-direction:column;gap:9px">
        ${opts.map(([en, ko, d], i) => optRow(en, ko, d, S.onboarding.exp === i, i, 'exp')).join('')}
      </div>
      <div style="position:relative;height:0">${anno('sets starting difficulty & character build path', 'top:-2px;left:0')}</div>
      ${nextBtn('Continue', '계속하기', 'on-4', 'on-2')}
    </div>`;
  },
});

def('on-4', {
  group: 'Onboarding · 온보딩', label: '4 · About you',
  title: 'ABOUT YOU', sub: 'onboarding 4 / 9',
  render: () => `<div class="pad">
    ${stepBar(4)}
    ${question('A bit about you', '기본 정보를 알려주세요')}
    <div>
      <span class="tag">Gender / 성별</span>
      <div class="row" style="margin-top:7px;gap:8px">
        ${[['Male', '남성'], ['Female', '여성'], ['Other', '기타']].map(([a, b], i) =>
    `<button class="btn ${S.onboarding.gender === i ? 'primary' : ''}" style="font-size:13px;padding:10px 4px" ${act('opt:gender:' + i)}>${bi(a, b)}</button>`).join('')}
      </div>
    </div>
    <div>
      <span class="tag">Age / 나이</span>
      <div class="box pop row" style="margin-top:7px;padding:12px 14px">
        <b class="grow" style="font-size:18px">24</b>
        <span class="mono">▲ / ▼ 1990 — 2010</span>
      </div>
    </div>
    ${nextBtn('Continue', '계속하기', 'on-5', 'on-3')}
  </div>`,
});

def('on-5', {
  group: 'Onboarding · 온보딩', label: '5 · Body stats',
  title: 'BODY STATS', sub: 'onboarding 5 / 9',
  render: () => `<div class="pad">
    ${stepBar(5)}
    ${question('Your body stats', '신체 정보')}
    ${[['Height / 키', '174 cm', 58], ['Weight / 몸무게', '70 kg', 44]].map(([lab, val, pct]) => `
      <div>
        <div class="row" style="align-items:baseline">
          <span class="tag grow" style="flex:0 0 auto">${lab}</span>
          <span class="spacer"></span>
          <b style="font-size:16px">${val}</b>
        </div>
        <div style="position:relative;margin-top:9px">
          ${bar(pct)}
          <div style="position:absolute;top:-4px;left:${pct}%;margin-left:-10px;width:20px;height:20px;border-radius:50%;border:2.5px solid var(--ink);background:#fff;box-shadow:1px 1px 0 var(--ink)"></div>
        </div>
      </div>`).join('')}
    <div style="position:relative;height:0">${anno('drag to set · used for personalized plan', 'top:2px;left:0')}</div>
    ${nextBtn('Continue', '계속하기', 'on-6', 'on-4')}
  </div>`,
});

def('on-6', {
  group: 'Onboarding · 온보딩', label: '6 · Workout type',
  title: 'WORKOUT TYPE', sub: 'onboarding 6 / 9',
  render: () => {
    const tiles = [['Hybrid', '하이브리드', '🔀'], ['Cardio', '유산소', '🏃'], ['Weights', '웨이트', '🏋'], ['Other', '그외', '✨']];
    return `<div class="pad">
      ${stepBar(6)}
      ${question('Pick your workouts', '원하는 운동을 골라주세요')}
      <div class="grid2 grow" style="align-content:start">
        ${tiles.map(([en, ko, ic], i) => {
      const on = S.onboarding.types.includes(i);
      return `<div class="box pop tap ${on ? 'tint' : ''}" style="padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px" ${act('opt:type:' + i)}>
            ${on ? '<span style="position:absolute;top:6px;right:7px" class="check on">✓</span>' : ''}
            ${emo(ic, 'width:100%;height:58px', 'md')}
            ${bi(en, ko, 'mid center')}
          </div>`;
    }).join('')}
      </div>
      <span class="mono lbl">Select all that apply · 복수 선택 가능</span>
      ${nextBtn('Continue', '계속하기', 'on-7', 'on-5')}
    </div>`;
  },
});

def('on-7', {
  group: 'Onboarding · 온보딩', label: '7 · Frequency',
  title: 'FREQUENCY', sub: 'onboarding 7 / 9',
  render: () => {
    const opts = [
      ['3 days', '일주일 3번', { text: 'Build the habit', icon: '3️⃣' }],
      ['4 days', '일주일 4번', { text: 'Steady progress', icon: '4️⃣' }],
      ['5 days', '일주일 5번', { text: 'Serious commitment', icon: '5️⃣' }],
      ['More', '그 이상', { text: 'All in', icon: '🔥' }],
    ];
    return `<div class="pad">
      ${stepBar(7)}
      ${question('How often per week?', '일주일에 몇 번 운동할까요?')}
      <div style="display:flex;flex-direction:column;gap:9px">
        ${opts.map(([en, ko, d], i) => optRow(en, ko, d, S.onboarding.freq === i, i, 'freq')).join('')}
      </div>
      <div style="position:relative;height:0">${anno('becomes your weekly quest goal', 'top:-2px;left:0')}</div>
      ${nextBtn('Continue', '계속하기', 'on-8', 'on-6')}
    </div>`;
  },
});

def('on-8', {
  group: 'Onboarding · 온보딩', label: '8 · Commit',
  title: 'COMMIT', sub: 'onboarding 8 / 9',
  render: () => {
    const p = S.onboarding.committed ? 100 : 62;
    return `<div class="pad">
      ${stepBar(8)}
      <div class="grow center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:15px;position:relative">
        ${anno('physical buy-in — press & hold', 'top:0;right:0')}
        <div class="big" style="font-size:22px">${bi('Commit to your goal', '목표에 다짐하기')}</div>
        <span class="sm">${bi('Train 4×/week · lose fat · become a Bruiser', '주 4회 · 체지방 감량 · 파워형 캐릭터')}</span>
        <div class="tap" ${act('commit')} style="width:152px;height:152px;border-radius:50%;border:3px solid var(--ink);background:conic-gradient(var(--accent) ${p}%, #fff 0);display:flex;align-items:center;justify-content:center;box-shadow:var(--pop)">
          <div class="circ" style="width:120px;height:120px;flex-direction:column">
            ${bi(S.onboarding.committed ? 'DONE ✓' : 'HOLD', S.onboarding.committed ? '완료 ✓' : '꾹 누르기', 'mid center', 'font-size:17px')}
            <span class="mono" style="margin-top:2px">to commit</span>
          </div>
        </div>
      </div>
      ${nextBtn("I'm committed", '다짐했어요', 'on-9', 'on-7')}
    </div>`;
  },
});

def('on-9', {
  group: 'Onboarding · 온보딩', label: '9 · Character',
  title: 'YOUR CHARACTER', sub: 'onboarding 9 / 9',
  render: () => `<div class="pad">
    ${stepBar(9)}
    <div class="center">
      <div class="hero-name">CHOOSE YOUR CHARACTER</div>
      <span class="sm">${bi('You can change this at any time.', '언제든 바꿀 수 있어요.')}</span>
    </div>
    <div class="row grow" style="align-items:stretch;gap:11px">
      ${[['Male', '남성', '🧍‍♂️'], ['Female', '여성', '🧍‍♀️']].map(([en, ko, ic], i) => `
        <div class="box pop tap grow ${S.onboarding.char === i ? 'tint' : ''}" style="padding:10px;display:flex;flex-direction:column;gap:8px" ${act('opt:char:' + i)}>
          ${emo(ic, 'flex:1', 'lg')}
          ${bi(en, ko, 'mid center')}
        </div>`).join('')}
    </div>
    <div style="position:relative;height:0">${anno('more body-builds unlock by level / experience →', 'top:-2px;left:0')}</div>
    ${nextBtn('Start training', '훈련 시작', 'home')}
  </div>`,
});

/* ══ 2 · HOME ════════════════════════════════════════════════ */
const divider = (en, ko, right) => `
  <div class="divider">
    <hr>${bi(en, ko, 't')}
    ${right || '<hr>'}
  </div>`;

function heroCard() {
  return `<div class="hero-card">
    ${anno('tap character → Inventory & Character', 'top:8px;right:6px')}
    <div class="box pop r1 tap" style="padding:12px 14px 14px;display:flex;flex-direction:column;gap:9px" ${act('go:my-char')}>
      <div class="row tight">
        <span class="tag on">lv. ${S.lv}</span>
        <span class="spacer"></span>
        ${coin(nfmt(S.points) + ' P')}
      </div>
      <div class="hero-stage">
        <span class="hero-spark a">✦</span><span class="hero-spark b">✦</span>
        ${emo('🏋️‍♂️', 'width:152px;height:180px', 'xl')}
      </div>
      <div class="center">
        <div class="hero-name">GYM BRO</div>
        <span class="mono">lv. ${S.lv} · ${nfmt(S.xp)} exp</span>
      </div>
      <div class="row tight">
        <span class="mono" style="font-size:8px">0</span>
        ${bar(S.xp / S.xpMax * 100)}
        <span class="mono" style="font-size:8px">${nfmt(S.xpMax)}</span>
      </div>
    </div>
    <div class="center" style="margin-top:6px">${bi('Item ▾', '아이템 ▾', '', 'font-size:12px;font-weight:700;opacity:.7')}</div>
  </div>`;
}

const weekCard = () => `
  <div class="box pop r2" style="padding:12px;display:flex;flex-direction:column;gap:10px">
    <div class="row tight">
      <span style="font-size:15px">👟</span>
      ${bi('Steps this week', '이번주 걸음 횟수', 'grow', 'font-size:12.5px')}
      <b class="mono" style="font-size:10px;opacity:1">42,180</b>
    </div>
    ${[['🏃', 'Running goal', '목표 러닝 횟수', 66, '2/3'], ['🏋', 'Weights goal', '목표 웨이트 횟수', 75, '3/4']].map(([ic, en, ko, pct, n]) => `
      <div class="row tight">
        <span style="font-size:15px">${ic}</span>
        ${bi(en, ko, '', 'width:100px;font-size:12px')}
        ${bar(pct, 'sm')}
        <span class="mono" style="width:24px;text-align:right">${n}</span>
      </div>`).join('')}
  </div>`;

const rewardCard = () => `
  <div class="box pop r1 ${S.claimed.homeReward ? '' : 'tint'} row" style="padding:11px;gap:10px">
    ${emo('🎁', 'width:42px;height:42px;flex:0 0 42px')}
    <div class="grow">
      ${bi('Custom full-body superset', '커스텀 전신 슈퍼세트', 'mid')}
      <span class="sm">${S.claimed.homeReward ? 'Claimed ✓' : 'Claimable reward'}</span>
    </div>
    <button class="btn mini ${S.claimed.homeReward ? '' : 'primary'}" ${S.claimed.homeReward ? 'disabled' : act('claim:home')}>${bi('Get', '받기')}</button>
  </div>`;

const awardsRow = () => `
  <div class="row" style="gap:12px;padding-bottom:4px">
    ${[0, 1, 2, 3].map((i) => `
      <div class="circ" style="width:52px;height:52px;font-size:20px;${i < 2 ? 'background:color-mix(in srgb,var(--accent) 16%,#fff)' : 'background:#fbfaf5;opacity:.55'}">
        ${i < 2 ? ['🥇', '🔥'][i] : '🔒'}
      </div>`).join('')}
  </div>`;

const questTeasers = () => `
  <div class="row" style="gap:9px;align-items:stretch">
    ${[['Today', '오늘', 'Go to gym', '헬스장 가기', true], ['Sat', '토요일', 'Boxing', '복싱', false]].map(([den, dko, en, ko, on]) => `
      <div class="box pop tap grow ${on ? 'tint' : ''}" style="padding:11px;display:flex;flex-direction:column;gap:5px" ${act('go:q-daily')}>
        ${bi(den, dko, '', 'font-family:var(--mono);font-size:9px;opacity:.55')}
        ${bi(en, ko, 'mid')}
        <div class="row tight"><div class="check ${on ? 'on' : ''}" style="width:15px;height:15px;flex:0 0 15px;font-size:10px">${on ? '✓' : ''}</div><span class="tag">+40 XP</span></div>
      </div>`).join('')}
  </div>`;

def('home', {
  group: 'Home · 홈', label: 'Home (long scroll)', nav: 2,
  title: 'HOME', sub: 'long scrollable hub',
  render: () => `<div class="pad">
    ${heroCard()}
    ${divider('Quest', '퀘스트')}
    <div style="position:relative">
      ${anno('→ Quest list (4 tabs + calendar)', 'top:4px;right:2px')}
      <button class="btn primary wide" ${act('go:q-daily')}>${bi('📋 Quest list', '📋 퀘스트 목록')}</button>
    </div>
    ${questTeasers()}
    ${divider('This week', '이번주 활동', `<span class="viewall" ${act('go:q-cal')}>View all ›</span>`)}
    ${weekCard()}
    ${divider('Rewards', '보상 리스트', `<span class="viewall" ${act('go:q-reward')}>View all ›</span>`)}
    ${rewardCard()}
    ${divider('Awards', '어워드', `<span class="viewall" ${act('go:my-ach')}>View all ›</span>`)}
    ${awardsRow()}
  </div>`,
});

def('home-compact', {
  group: 'Home · 홈', label: 'Home (compact alt)', nav: 2,
  title: 'HOME · COMPACT', sub: 'alternative layout',
  render: () => `<div class="pad">
    <div class="row">
      <div class="grow">
        ${bi(`GYM BRO · Lv.${S.lv}`, `짐브로 · Lv.${S.lv}`, 'mid', 'font-size:16px')}
        <span class="mono">${nfmt(S.xp)} / ${nfmt(S.xpMax)} exp</span>
      </div>
      ${coin(nfmt(S.points) + ' P')}
    </div>
    ${bar(S.xp / S.xpMax * 100)}
    <div class="grow tap" style="position:relative;min-height:150px;display:flex" ${act('go:my-char')}>
      ${anno('tap → Inventory & Character', 'top:4px;right:0')}
      ${emo('🏋️‍♂️', 'flex:1', 'xl')}
    </div>
    <button class="btn primary wide" ${act('go:q-daily')}>${bi('📋 Quest list', '📋 퀘스트 목록')}</button>
    <div class="box pop r1 row tap" style="padding:9px 11px" ${act('go:wo-today')}>
      <span style="font-size:15px">🏋</span>
      ${bi('Today: Go to gym', '오늘: 헬스장 가기', 'grow mid')}
      <span class="tag">2 today</span>
    </div>
  </div>`,
});

/* ══ 3 · QUESTS ══════════════════════════════════════════════ */
const qHeader = () => `
  <div class="row" style="position:relative">
    <button class="btn icon" ${act('go:home')}>🏠</button>
    ${anno('home button', 'top:42px;left:0')}
    <div class="row grow tight">
      ${bi('Quest', '퀘스트', '', 'font-weight:700;font-size:19px;line-height:1')}
      <span style="font-size:17px">📜</span>
    </div>
    <button class="btn icon" ${act('go:q-cal')}>📅</button>
    ${anno('calendar', 'top:42px;right:0')}
  </div>`;

const qTabs = (active) => `
  <div class="tabs">
    ${[['Daily', '일일', 'q-daily'], ['Weekly', '주간', 'q-weekly'], ['Monthly', '월간', 'q-monthly'], ['Special', '스페셜', 'q-special']]
    .map(([en, ko, id], i) => `<div class="tab ${i === active ? 'on' : ''}" ${act('go:' + id)}>${bi(en, ko)}</div>`).join('')}
  </div>`;

const sectionHd = (en, ko) => `
  <div class="row" style="align-items:baseline;margin-top:2px">
    ${bi(en, ko, 'grow', 'font-weight:700;font-size:16px;line-height:1')}
    <span class="viewall">View all ›</span>
  </div>`;

const questBody = (active, inner) => `<div class="pad">
  ${qHeader()}
  ${qTabs(active)}
  ${inner}
</div>`;

def('q-daily', {
  group: 'Quests · 퀘스트', label: 'Daily · 일일', nav: 2,
  title: 'DAILY QUESTS', sub: '오늘의 퀘스트',
  render: () => questBody(0, `
    ${sectionHd("Today's quests", '오늘의 퀘스트')}
    <div class="grow" style="display:flex;flex-direction:column;gap:9px">
      ${[['Do all weights + cardio', '웨이트와 유산소 전부 하기', '🏋', true],
    ['3-round boxing sparring today', '오늘 복싱 3라운드 스파링 하기', '🥊', false]].map(([en, ko, ic, on]) => `
        <div class="box pop row ${on ? 'tint' : ''}" style="padding:13px 14px;gap:10px">
          ${emo(ic, 'width:40px;height:40px;flex:0 0 40px')}
          ${bi(en, ko, 'grow mid')}
          <button class="btn mini ${on ? 'primary' : ''}" ${act('go:wo-today')}>${bi('start ➤', '시작 ➤')}</button>
        </div>`).join('')}
    </div>`),
});

def('q-weekly', {
  group: 'Quests · 퀘스트', label: 'Weekly · 주간', nav: 2,
  title: 'WEEKLY QUESTS', sub: '이번주 퀘스트',
  render: () => questBody(1, `
    ${sectionHd("This week's quests", '이번주 퀘스트')}
    <div class="grow" style="display:flex;flex-direction:column;gap:9px">
      ${[['3 days left', '3일 남음', '5K run', '5K 달리기', '1/2', 50],
    ['5 days left', '5일 남음', 'Boxing', '복싱', '1/3', 33]].map(([l, lk, en, ko, prog, pct]) => `
        <div class="box pop" style="padding:12px;display:flex;flex-direction:column;gap:7px">
          ${bi(l, lk, '', 'font-family:var(--mono);font-size:9px;opacity:.55')}
          <div class="row tight">
            ${bi(en, ko, 'grow', 'font-weight:700;font-size:17px;line-height:1')}
            <span class="tag">${prog}</span>
          </div>
          ${bar(pct, 'sm')}
        </div>`).join('')}
    </div>`),
});

def('q-monthly', {
  group: 'Quests · 퀘스트', label: 'Monthly · 월간', nav: 2,
  title: 'MONTHLY QUESTS', sub: '이번달 퀘스트',
  render: () => questBody(2, `
    ${sectionHd("This month's quests", '이번달 퀘스트')}
    <div class="grow" style="display:flex;flex-direction:column;gap:9px">
      ${[['20 workouts', '운동 20회', '12/20', 60], ['100K total steps', '누적 10만 보', '68%', 68], [`Reach Lv.6`, '레벨 6 달성', `lv.${S.lv}`, S.lv / 6 * 100]]
    .map(([en, ko, prog, pct]) => `
        <div class="box pop" style="padding:12px;display:flex;flex-direction:column;gap:7px">
          ${bi('this month', '이번 달', '', 'font-family:var(--mono);font-size:9px;opacity:.55')}
          <div class="row tight">
            ${bi(en, ko, 'grow', 'font-weight:700;font-size:17px;line-height:1')}
            <span class="tag">${prog}</span>
          </div>
          ${bar(pct, 'sm')}
        </div>`).join('')}
    </div>`),
});

def('q-special', {
  group: 'Quests · 퀘스트', label: 'Special · 스페셜', nav: 2,
  title: 'SPECIAL QUESTS', sub: 'events & competitions',
  render: () => questBody(3, `
    ${sectionHd('Special quests', '스페셜 퀘스트')}
    <div class="grow" style="display:flex;flex-direction:column;gap:9px">
      ${[['Jun 14 · Incheon', '6/14 인천', 'HYROX competition', '하이록스 대회 참여', '🏆'],
    ['Jun 25 · Daejeon', '6/25 대전', '20K marathon', '20k 마라톤 대회 참여', '🏅'],
    ['Jun 30 · Dongdaemun', '6/30 동대문', 'Boxing cup', '구청장배 복싱 대회', '🥊']].map(([den, dko, en, ko, ic]) => `
        <div class="box pop row tap" style="padding:12px;gap:11px" ${act('go:q-reward')}>
          ${emo(ic, 'width:40px;height:40px;flex:0 0 40px')}
          <div class="grow">
            ${bi(den, dko, '', 'font-family:var(--mono);font-size:9px;opacity:.55')}
            ${bi(en, ko, 'mid')}
          </div>
          <span class="cta">›</span>
        </div>`).join('')}
    </div>`),
});

def('q-cal', {
  group: 'Quests · 퀘스트', label: 'Calendar · 캘린더', nav: 2,
  title: 'CALENDAR', sub: 'quest completion map',
  render: () => {
    const marks = { 3: 2, 4: 2, 6: 2, 8: 2, 9: -1, 11: 2, 13: 1, 15: 2, 18: 2, 20: 2, 22: -1, 25: 2 };
    const cells = Array.from({ length: 35 }, (_, i) => {
      const n = i - 2, m = marks[i], show = n >= 1 && n <= 31;
      if (!show) return `<div class="cal-cell blank"></div>`;
      const cls = m === 2 ? 'done' : m === 1 ? 'part' : '';
      return `<div class="cal-cell ${cls} ${n === 14 ? 'today' : ''}">${m === -1 ? '·' : n}</div>`;
    }).join('');
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:q-daily')}>←</button>
        ${bi('Calendar', '캘린더', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
        ${coin(nfmt(S.points) + ' P')}
      </div>
      <div style="position:relative">
        ${anno('opened from 📅 in quest header', 'top:-16px;right:0')}
        <div class="seg2">
          ${[['Daily', '일일'], ['Weekly', '주간'], ['Monthly', '월간']].map(([en, ko], i) =>
      `<button class="${i === 2 ? 'on' : ''}">${bi(en, ko)}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <button class="btn icon" style="width:32px;flex:0 0 32px;padding:4px">←</button>
        <span class="grow center">${bi('May 2026', '2026년 5월', '', 'font-weight:700;font-size:15px')}</span>
        <button class="btn icon" style="width:32px;flex:0 0 32px;padding:4px">→</button>
      </div>
      <div class="grid7">
        ${[['M', '월'], ['T', '화'], ['W', '수'], ['T', '목'], ['F', '금'], ['S', '토'], ['S', '일']]
        .map(([a, b]) => `<div class="center">${bi(a, b, '', 'font-size:10px;opacity:.5')}</div>`).join('')}
      </div>
      <div class="grid7" style="position:relative">
        ${anno('✓ filled = quest done', 'top:-4px;right:0')}
        ${cells}
      </div>
      <div class="box pop r2 row" style="padding:9px 11px">
        <span style="font-size:15px">★</span>
        ${bi('12 active days this month', '이번 달 운동 12일', 'grow mid')}
      </div>
    </div>`;
  },
});

def('q-reward', {
  group: 'Quests · 퀘스트', label: 'Reward claim · 보상', nav: 2,
  title: 'QUEST COMPLETE', sub: '퀘스트 보상 받기',
  render: () => `<div class="pad">
    <div class="grow center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;position:relative">
      ${anno('퀘스트 보상 받기 · celebratory claim', 'top:0;right:0')}
      <span class="mono" style="font-size:13px;letter-spacing:2px">★ ✦ ✶ ✦ ★</span>
      <div class="hero-name" style="font-size:32px">QUEST COMPLETE!</div>
      ${emo('🎉', 'width:168px;height:180px', 'xl')}
      <span class="sm">${bi(`GYM BRO reached Lv.${S.lv + 1}!`, `짐브로가 Lv.${S.lv + 1} 달성!`)}</span>
      <div class="row" style="gap:10px">
        ${[['+95', 'XP'], ['+50', 'P'], ['×1', 'item']].map(([v, l]) =>
    `<div class="stat" style="width:74px;flex:0 0 74px"><b style="font-size:17px">${v}</b><span>${l}</span></div>`).join('')}
      </div>
    </div>
    <button class="btn primary wide" ${S.claimed.quest ? 'disabled' : act('claim:quest')} style="font-size:17px">
      ${S.claimed.quest ? bi('Claimed ✓', '수령 완료 ✓') : bi('🎉 Claim reward', '🎉 보상 받기')}
    </button>
  </div>`,
});

/* ══ 4 · WORKOUT ═════════════════════════════════════════════ */
def('wo-start', {
  group: 'Workout · 운동', label: 'Start · 운동 시작', nav: 0,
  title: 'WORKOUT', sub: 'start hub',
  render: () => `<div class="pad">
    <div class="row tight">
      ${emo('🧍', 'width:30px;height:30px;flex:0 0 30px', 'round')}
      <div class="grow">
        <b style="font-size:12px">Lv.${S.lv}</b>
        ${bar(S.xp / S.xpMax * 100, 'xs')}
      </div>
      <span class="mono" style="color:#e8743b">▲ ${S.streak}</span>
      ${coin(nfmt(S.points) + ' P')}
    </div>

    <div class="row tight">
      ${bi("Today's Workout", '오늘의 운동', '', 'font-weight:700;font-size:18px;line-height:1')}
      <div class="circ" style="width:18px;height:18px;font-size:10px">?</div>
    </div>
    <div class="box pop r1 tint row tap" style="padding:12px;gap:11px" ${act('go:wo-today')}>
      ${anno('planned session — tap Start', 'top:2px;right:0')}
      ${emo('💪', 'width:46px;height:46px;flex:0 0 46px')}
      <div class="grow">
        ${bi('Chest & Shoulders', '가슴 & 어깨', 'mid', 'font-size:15px')}
        <span class="mono">15 sets · ~1h</span>
      </div>
      <button class="btn mini primary" ${act('go:wo-today')}>${bi('Start ▶', '시작 ▶')}</button>
    </div>

    ${bi('New Workout', '새 운동', '', 'font-weight:700;font-size:18px;line-height:1;margin-top:2px')}
    <div class="lrow tap" ${act('go:wo-active')}>
      <span style="font-size:20px">🏋</span>
      ${bi('Start empty workout', '빈 운동 시작', 'grow mid')}
      <span class="cta">›</span>
    </div>
    <div class="lrow tap" style="position:relative" ${act('go:wo-build')}>
      ${anno('AI builds it → Build screen', 'top:-16px;right:0')}
      <span style="font-size:20px">📋</span>
      ${bi('Generate workout', '운동 자동 생성', 'grow mid')}
      <span class="cta">›</span>
    </div>

    <div class="row" style="margin-top:2px">
      ${bi('Routines', '루틴', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
      <span style="font-size:15px;opacity:.6">🗂</span><span style="font-size:17px;opacity:.6">＋</span>
    </div>
    <div class="grow" style="display:flex;flex-direction:column;gap:8px">
      <div class="lrow tap" ${act('go:wo-build')}>
        <span style="font-size:13px;opacity:.6">›</span>
        ${bi('My routines (2)', '내 루틴 (2)', 'grow mid')}
      </div>
      <div class="lrow dash tap" ${act('go:wo-build')} style="background:#fdfbf5;border-style:dashed">
        <span style="font-size:14px">＋</span>
        ${bi('Add new routine', '새 루틴 추가', 'grow mid', 'opacity:.75')}
      </div>
    </div>
  </div>`,
});

const EXERCISES = [
  ['Bench press', '벤치 프레스', '4 × 10 · 40kg', '🏋'],
  ['Lat pulldown', '랫 풀다운', '3 × 12', '🧗'],
  ['Shoulder press', '숄더 프레스', '3 × 10', '💪'],
  ['Cable row', '케이블 로우', '3 × 12', '🚣'],
  ['Treadmill', '러닝머신', '15 min · cardio', '🏃'],
];

def('wo-today', {
  group: 'Workout · 운동', label: "Today's list · 오늘", nav: 0,
  title: "TODAY'S WORKOUT", sub: 'upper body · 5 exercises',
  render: () => `<div class="pad">
    <div class="row">
      <div class="grow">
        ${bi("Today's workout", '오늘의 운동', '', 'font-weight:700;font-size:19px;line-height:1')}
        <span class="mono lbl">Upper body · 5 exercises · ~45 min</span>
      </div>
      <span class="tag on">Day 4</span>
    </div>
    <div class="box pop r2 row" style="padding:7px 11px;gap:8px;position:relative">
      ${anno('auto or custom — depends on setting', 'top:-16px;right:0')}
      <span class="mono lbl">Source</span>
      <span class="tag on">${S.settings.source ? 'AI generated' : 'Custom'}</span>
      <span class="spacer"></span>
      <span class="viewall" ${act('go:wo-build')}>Edit ›</span>
    </div>
    <div class="grow" style="display:flex;flex-direction:column;gap:8px">
      ${EXERCISES.map(([en, ko, meta, ic], i) => {
    const on = S.todayDone.includes(i);
    return `<div class="lrow tap ${on ? 'on' : ''}" ${act('toggle:today:' + i)}>
          <div class="check ${on ? 'on' : ''}" style="width:17px;height:17px;flex:0 0 17px">${on ? '✓' : ''}</div>
          ${emo(ic, 'width:34px;height:34px;flex:0 0 34px')}
          <div class="grow">
            ${bi(en, ko, 'mid', 'font-size:13.5px')}
            <span class="mono">${meta}</span>
          </div>
        </div>`;
  }).join('')}
    </div>
    <button class="btn primary wide" ${act('go:wo-active')}>${bi('▶ Start session · +95 XP', '▶ 세션 시작 · +95 XP')}</button>
  </div>`,
});

def('wo-build', {
  group: 'Workout · 운동', label: 'Build · 루틴 만들기', nav: 0,
  title: 'BUILD A ROUTINE', sub: 'AI generate ⇄ customize',
  render: () => `<div class="pad">
    ${bi('Build a routine', '루틴 만들기', '', 'font-weight:700;font-size:19px;line-height:1')}
    <div style="position:relative">
      ${anno('one screen, two modes', 'top:-16px;right:0')}
      <div class="seg2">
        <button class="${S.buildMode === 0 ? 'on' : ''}" ${act('mode:build:0')}>${bi('🤖 AI generate', 'AI 자동생성')}</button>
        <button class="${S.buildMode === 1 ? 'on' : ''}" ${act('mode:build:1')}>${bi('✎ Customize', '직접 구성')}</button>
      </div>
    </div>
    ${S.buildMode === 0 ? `
      <div class="box pop r1 tint" style="padding:12px;display:flex;flex-direction:column;gap:9px">
        ${bi('Generate from your goals', '목표 기반 자동 생성', 'mid')}
        <div class="row" style="flex-wrap:wrap;gap:6px">
          ${[['Build muscle', '근육'], ['45 min', '45분'], ['Gym', '헬스장'], ['Upper body', '상체']]
      .map(([en, ko]) => `<span class="chip">${bi(en, ko)}</span>`).join('')}
          <span class="chip" style="border-style:dashed">+ edit</span>
        </div>
        <button class="btn primary" ${act('generate')}>${bi('🤖 Generate routine', '🤖 루틴 생성')}</button>
      </div>` : `
      <div class="box pop r1" style="padding:12px;display:flex;flex-direction:column;gap:9px">
        ${bi('Compose it yourself', '직접 구성하기', 'mid')}
        <span class="sm">${bi('Drag ⋮⋮ to reorder · ✕ to remove', '⋮⋮ 로 순서 변경 · ✕ 삭제')}</span>
      </div>`}
    <span class="mono lbl">Preview · 미리보기</span>
    <div class="grow" style="display:flex;flex-direction:column;gap:8px">
      ${EXERCISES.slice(0, 3).map(([en, ko, meta, ic]) => `
        <div class="lrow">
          <span class="mono" style="font-size:13px;opacity:.4">⋮⋮</span>
          ${emo(ic, 'width:34px;height:34px;flex:0 0 34px')}
          <div class="grow">
            ${bi(en, ko, 'mid', 'font-size:13.5px')}
            <span class="mono">${meta}</span>
          </div>
          <span style="font-size:16px;opacity:.4">✕</span>
        </div>`).join('')}
      <div class="lrow dash center" style="justify-content:center;gap:7px;border-style:dashed;background:#fdfbf5">
        <span style="font-size:14px">＋</span>${bi('Add exercise', '운동 추가', '', 'font-weight:700;font-size:12.5px')}
      </div>
    </div>
    <button class="btn" ${act('go:wo-today')}>${bi('Save routine', '루틴 저장')}</button>
  </div>`,
});

def('wo-active', {
  group: 'Workout · 운동', label: 'Session · 진행 중', nav: 0,
  title: 'SESSION', sub: 'in progress',
  render: () => {
    const i = S.session.idx;
    const [en, ko, , ic] = EXERCISES[i] || EXERCISES[0];
    const pct = (i / EXERCISES.length) * 100;
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:wo-start')}>✕</button>
        ${bi('Session · Upper body', '세션 · 상체', 'grow', 'font-weight:700;font-size:16px;line-height:1')}
        <span class="tag on">${i + 1} / ${EXERCISES.length}</span>
      </div>
      <div style="position:relative">
        ${anno('live progress through exercises', 'top:-16px;right:0')}
        ${bar(pct, 'sm')}
      </div>
      <div class="box pop r1 grow center" style="padding:13px;display:flex;flex-direction:column;gap:11px;align-items:center;justify-content:center">
        <span class="mono lbl">Exercise ${i + 1} / ${EXERCISES.length} · 현재 운동</span>
        ${emo(ic, 'width:86%;height:128px', 'lg')}
        <div class="big">${bi(en, ko)}</div>
        <div class="row" style="gap:10px">
          ${[['Set', '세트', `${S.session.set}/3`], ['Reps', '횟수', '12'], ['Weight', '무게', '35kg']].map(([a, b, v]) =>
      `<div class="stat" style="width:72px;flex:0 0 72px"><b>${v}</b>${bi(a, b, '', 'font-size:9px;opacity:.6;margin-top:3px')}</div>`).join('')}
        </div>
      </div>
      <div style="position:relative">
        ${anno('rest timer between sets', 'top:-16px;left:0')}
        <div class="box pop r2 row center" style="justify-content:center;gap:7px;padding:9px">
          <span style="font-size:14px">⏱</span>
          <b class="mono" style="font-size:16px">0:45</b>
          ${bi('rest', '휴식', '', 'font-size:11px;opacity:.6')}
        </div>
      </div>
      <div class="row" style="gap:10px">
        <button class="btn icon" style="width:64px;flex:0 0 64px">⏸</button>
        <button class="btn primary wide" ${act('nextset')}>${bi('Next set →', '다음 세트 →')}</button>
      </div>
    </div>`;
  },
});

def('wo-done', {
  group: 'Workout · 운동', label: 'Complete · 완료', nav: 0,
  title: 'WORKOUT DONE!', sub: 'session summary',
  render: () => `<div class="pad">
    <div class="grow center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;position:relative">
      ${anno('session summary → prove for 2×', 'top:0;right:0')}
      <span class="mono" style="letter-spacing:2px">✦ ✶ ✦</span>
      <div class="hero-name" style="font-size:34px">WORKOUT DONE!</div>
      ${emo('🥵', 'width:150px;height:156px', 'xl')}
      <div class="row" style="gap:9px;flex-wrap:wrap;justify-content:center">
        ${[['45', 'min'], ['5', 'exercises'], ['320', 'kcal'], ['+95', 'XP']].map(([v, l]) =>
    `<div class="stat" style="width:66px;flex:0 0 66px"><b>${v}</b><span>${l}</span></div>`).join('')}
      </div>
    </div>
    <button class="btn primary wide" ${act('go:wo-prove')}>${bi('⚡ Prove for double bonus', '⚡ 인증하고 2배 받기')}</button>
    <button class="btn ghost" ${act('skipsave')}>${bi('Skip · save workout', '건너뛰기 · 저장')}</button>
  </div>`,
});

def('wo-prove', {
  group: 'Workout · 운동', label: 'Prove · 인증', nav: 0,
  title: 'PROVE IT', sub: 'digital footprint · 2× rewards',
  render: () => {
    const methods = [
      ['📷 Photo proof', '사진 인증', 'Snap a gym selfie or machine', '📷'],
      ['⌚ Wearable / health', '웨어러블 · 건강', 'Auto from steps & heart rate', '⌚'],
      ['📍 GPS check-in', 'GPS 체크인', 'Confirm you reached the gym', '📍'],
    ];
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:wo-done')}>←</button>
        ${bi('Prove your workout', '운동 인증하기', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
      </div>
      <div class="box pop r1 tint row" style="padding:12px;gap:11px;position:relative">
        ${anno('prove it → 2× rewards', 'top:2px;right:0')}
        <span style="font-size:26px">⚡</span>
        <div class="grow">
          ${bi('Double bonus when verified', '인증 시 보상 2배', 'mid')}
          <span class="sm">+95 XP → +190 XP · +50 P</span>
        </div>
      </div>
      <span class="mono lbl">Choose a method · 인증 방법 선택</span>
      <div class="grow" style="display:flex;flex-direction:column;gap:9px">
        ${methods.map(([en, ko, desc, ic], i) => {
      const on = S.proveMethod === i;
      return `<div class="lrow tap ${on ? 'on' : ''}" ${act('opt:prove:' + i)}>
            ${emo(ic, 'width:42px;height:42px;flex:0 0 42px')}
            <div class="grow">
              ${bi(en, ko, 'mid')}
              <span class="sm">${desc}</span>
            </div>
            <div class="check rnd ${on ? 'on' : ''}">${on ? '✓' : ''}</div>
          </div>`;
    }).join('')}
      </div>
      <button class="btn primary wide" ${act('verify')}>${bi('Verify & claim 2×', '인증하고 2배 받기')}</button>
    </div>`;
  },
});

/* ══ 5 · SOCIAL ══════════════════════════════════════════════ */
def('so-friends', {
  group: 'Social · 소셜', label: 'Friends · 친구', nav: 1,
  title: 'FRIENDS', sub: 'who is training now',
  render: () => {
    const friends = [
      ['Jia', '지아', 'Lv.7 · working out now 🏋', true, '👩'],
      ['Minho', '민호', 'Lv.5 · rest day', false, '🧑'],
      ['Sora', '소라', 'Lv.9 · streak 21🔥', true, '👧'],
      ['Daniel', '대니얼', 'Lv.3 · last seen 2h', false, '👨'],
      ['Yuna', '유나', 'Lv.6 · ran 5km today', false, '👩‍🦰'],
    ];
    return `<div class="pad">
      <div class="row">
        ${bi('Friends', '친구', 'grow', 'font-weight:700;font-size:19px;line-height:1')}
        <div class="circ tap" style="width:32px;height:32px;font-size:16px;font-weight:700" ${act('go:so-add')}>+</div>
      </div>
      <div class="box pop r2 row tap" style="padding:8px 12px;gap:8px;color:rgba(20,17,14,.4)" ${act('go:so-add')}>
        <span style="font-size:13px">🔍</span>${bi('Search friends…', '친구 검색…', '', 'font-size:13px')}
      </div>
      <div class="row tight" style="position:relative">
        <span class="mono lbl">Online · 접속 중</span>
        <hr class="grow" style="height:2px;border:0;background:rgba(20,17,14,.15)">
        ${anno('tap a friend → their profile', 'top:-15px;right:0')}
      </div>
      <div class="grow" style="display:flex;flex-direction:column;gap:9px">
        ${friends.map(([en, ko, status, online, ic]) => `
          <div class="box pop row tap" style="padding:10px;gap:11px" ${act('go:so-profile')}>
            <div style="position:relative;flex:0 0 44px">
              ${emo(ic, 'width:44px;height:44px', 'round')}
              <span style="position:absolute;bottom:0;right:0;width:11px;height:11px;border-radius:50%;border:2px solid var(--ink);background:${online ? 'var(--accent)' : '#fff'}"></span>
            </div>
            <div class="grow">
              ${bi(en, ko, 'mid', 'font-size:14.5px')}
              <span class="mono">${status}</span>
            </div>
            <div class="circ tap" style="width:28px;height:28px;font-size:12px" ${act('go:so-chat')}>💬</div>
          </div>`).join('')}
      </div>
    </div>`;
  },
});

def('so-add', {
  group: 'Social · 소셜', label: 'Add friend · 친구 추가', nav: 1,
  title: 'ADD FRIENDS', sub: 'search · invite · suggested',
  render: () => {
    const results = [
      ['hyun_lifts', '현', 'Lv.8 · 3 mutual', 'add', '🧔'],
      ['runner_sora', '소라', 'Lv.9 · 1 mutual', 'sent', '👧'],
      ['gymrat_kim', '김짐', 'Lv.4', 'add', '🧑‍🦱'],
    ];
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:so-friends')}>←</button>
        ${bi('Add friends', '친구 추가', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
      </div>
      <div class="box pop r2 row" style="padding:9px 12px;gap:8px;color:rgba(20,17,14,.4)">
        <span style="font-size:13px">🔍</span>${bi('Search by username or ID…', '아이디로 검색…', '', 'font-size:13px')}
      </div>
      <div class="row" style="gap:9px;position:relative">
        ${anno('invite via link / QR / contacts', 'top:-16px;right:0')}
        ${[['🔗 Invite link', '초대 링크'], ['▦ QR code', 'QR 코드'], ['👥 Contacts', '연락처']].map(([en, ko]) =>
      `<div class="box pop grow center tap" style="padding:9px 4px">${bi(en, ko, '', 'font-size:10.5px;font-weight:700;line-height:1.1')}</div>`).join('')}
      </div>
      <span class="mono lbl">Suggested · 추천 친구</span>
      <div class="grow" style="display:flex;flex-direction:column;gap:9px">
        ${results.map(([en, ko, meta, state, ic]) => `
          <div class="box pop row" style="padding:10px;gap:11px">
            ${emo(ic, 'width:42px;height:42px;flex:0 0 42px', 'round')}
            <div class="grow">
              ${bi(en, ko, 'mid')}
              <span class="mono">${meta}</span>
            </div>
            <button class="btn mini ${state === 'add' ? 'primary' : 'ghost'}" ${state === 'add' ? act('addfriend') : 'disabled'}>
              ${state === 'add' ? bi('+ Add', '+ 추가') : bi('Sent', '요청됨')}
            </button>
          </div>`).join('')}
      </div>
    </div>`;
  },
});

def('so-profile', {
  group: 'Social · 소셜', label: 'Friend profile · 프로필', nav: 1,
  title: 'SORA · LV.9', sub: "friend's profile",
  render: () => `<div class="pad">
    <div class="row">
      <button class="btn icon" ${act('go:so-friends')}>←</button>
      ${bi('Sora', '소라', '', 'font-weight:700;font-size:18px;line-height:1')}
      <span class="spacer"></span>
      <div class="circ" style="width:30px;height:30px;font-size:13px">⋯</div>
    </div>
    <div style="position:relative;display:flex;justify-content:center">
      ${anno('their avatar fills the main view', 'top:8px;right:0')}
      ${emo('🏃‍♀️', 'width:170px;height:206px', 'xl')}
    </div>
    <div class="center">
      ${bi('Sora · Lv.9', '소라 · Lv.9', '', 'font-weight:700;font-size:16px;line-height:1')}
      <span class="mono">🔥 21-day streak · Bruiser build</span>
    </div>
    <div class="box pop r1 row" style="padding:10px 6px;position:relative">
      ${anno('visible per their privacy setting', 'top:-16px;left:0')}
      ${[['Workouts', '운동', '142'], ['This week', '이번주', '4/4'], ['Rank', '랭크', 'Gold']].map(([en, ko, v], i) =>
    `<div class="grow center" style="${i ? 'border-left:1.5px solid rgba(20,17,14,.2)' : ''}">
          <b style="font-size:15px">${v}</b>${bi(en, ko, '', 'font-size:10px;opacity:.6')}
        </div>`).join('')}
    </div>
    <div class="spacer"></div>
    <div class="row" style="gap:9px">
      <button class="btn" style="flex:1" ${act('go:so-gift')}>${bi('🎁 Gift', '🎁 선물')}</button>
      <button class="btn primary" style="flex:2" ${act('go:so-chat')}>${bi('💬 Message', '💬 메시지')}</button>
    </div>
  </div>`,
});

def('so-chat', {
  group: 'Social · 소셜', label: 'Chat · 채팅', nav: 1,
  title: 'CHAT', sub: '1:1 messaging',
  render: () => `<div style="flex:1;display:flex;flex-direction:column;min-height:0">
    <div class="row" style="padding:4px 14px 8px;gap:9px;border-bottom:2.5px solid var(--ink)">
      <button class="btn icon" style="width:34px;flex:0 0 34px;padding:5px" ${act('go:so-friends')}>←</button>
      ${emo('👧', 'width:34px;height:34px;flex:0 0 34px', 'round')}
      <div class="grow">
        ${bi('Sora', '소라', 'mid')}
        <span class="sm" style="font-size:10px">● online</span>
      </div>
    </div>
    <div class="grow" style="padding:12px 14px;display:flex;flex-direction:column;gap:9px;position:relative;overflow-y:auto">
      ${anno('1:1 messaging', 'top:4px;right:14px')}
      <div class="chat-line them"><div class="msg">${bi('Nice streak! 🔥', '연속 기록 미쳤다 🔥')}</div></div>
      <div class="chat-line me"><div class="msg">${bi('Gym buddy challenge?', '헬스 챌린지 ㄱ?')}</div></div>
      <div class="chat-line sys"><div class="msg">
        <span style="font-size:16px">🏋</span>
        ${bi("Sora finished 'Upper body' · tap to cheer", "소라가 '상체' 완료 · 응원하기", 'grow', 'font-size:11.5px;line-height:1.15')}
      </div></div>
      <div class="chat-line me"><div class="msg">${bi('👏 Sent a gift!', '👏 선물 보냄!')}</div></div>
      <div id="chatExtra"></div>
    </div>
    <div class="row" style="padding:8px 14px 12px;gap:8px;border-top:2.5px solid var(--ink)">
      <div class="circ tap" style="width:34px;height:34px;font-size:15px" ${act('go:so-gift')}>🎁</div>
      <div class="box r2 grow" style="padding:9px 12px;color:rgba(20,17,14,.4)">${bi('Message…', '메시지…', '', 'font-size:13px')}</div>
      <div class="circ tap" style="width:34px;height:34px;font-size:14px;background:var(--accent);color:#fff" ${act('sendmsg')}>➤</div>
    </div>
  </div>`,
});

def('so-gift', {
  group: 'Social · 소셜', label: 'Gift · 선물', nav: 1,
  title: 'SEND A GIFT', sub: 'to a friend',
  render: () => {
    const gifts = [
      ['XP boost', 'XP 부스트', '50 P', '⚡', 50], ['Streak save', '연속 보호', '120 P', '🛡', 120],
      ['Protein pack', '단백질팩', '30 P', '🥤', 30], ['Energy drink', '에너지드링크', '20 P', '🧃', 20],
      ['Sticker', '스티커', 'Free', '💟', 0], ['Mystery box', '미스터리 박스', '200 P', '🎁', 200],
    ];
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:so-profile')}>←</button>
        ${bi('Send a gift', '선물 보내기', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
        ${coin(nfmt(S.points) + ' P')}
      </div>
      <div class="box pop r1 row" style="padding:10px;gap:10px;position:relative">
        ${anno('to a friend', 'top:2px;right:0')}
        ${emo('👧', 'width:38px;height:38px;flex:0 0 38px', 'round')}
        ${bi('To Sora · 소라', '받는 사람 · 소라', 'mid')}
      </div>
      <div class="grid3 grow">
        ${gifts.map(([en, ko, price, ic], i) => `
          <div class="tile tap" ${act('opt:gift:' + i)}>
            <div class="frame ${S.giftPick === i ? 'equipped' : ''}">${ic}</div>
            <div class="cap"><span class="nm">${bi(en, ko)}</span><span class="pr"><b></b>${price}</span></div>
          </div>`).join('')}
      </div>
      <button class="btn primary wide" ${act('sendgift')}>${bi('🎁 Send gift', '🎁 선물 보내기')}</button>
    </div>`;
  },
});

/* ══ 6 · SHOP ════════════════════════════════════════════════ */
const SHOP_GRID = [
  ['Lean build', '슬림 체형', 1, '800', null, false, '🧍'],
  ['Athletic', '애슬릿', 2, '1,500', null, false, '🏃'],
  ['Bruiser', '파워형', 2, null, 'Lv.10 · 30 sess', true, '💪'],
  ['Top wear', '상의', 0, '300', null, false, '👕'],
  ['Outerwear', '아우터', 1, '600', null, false, '🧥'],
  ['Pants', '바지', 0, '300', null, false, '👖'],
  ['Shoes', '신발', 1, '450', null, false, '👟'],
  ['Hat', '모자', 0, '200', null, false, '🧢'],
  ['Mask', '마스크', 2, '500', null, false, '😷'],
  ['Eyewear', '아이웨어', 1, '350', null, false, '🕶'],
  ['Socks', '양말', 0, '120', null, false, '🧦'],
  ['Particle FX', '파티클 효과', 3, null, 'Lv.15 🔒', true, '✨'],
  ['XP booster', 'XP 부스터', 2, '250', null, false, '⚡'],
];

def('sh-main', {
  group: 'Shop · 상점', label: 'Shop · 상점', nav: 3,
  title: 'SHOP', sub: 'earn, then buy',
  render: () => {
    const cats = [['All', '전체'], ['Build', '체형'], ['Wear', '의류'], ['Acc.', '액세서리'], ['Effect', '효과'], ['Boost', '부스터']];
    return `<div class="pad">
      <div class="row" style="position:relative">
        ${bi('Shop', '상점', 'grow', 'font-weight:700;font-size:19px;line-height:1')}
        ${coin(nfmt(S.points) + ' P')}
        ${anno('opens from My Page', 'top:28px;left:0')}
      </div>
      <div class="row" style="flex-wrap:wrap;gap:6px">
        ${cats.map(([en, ko], i) => `<span class="chip ${S.shopFilter === i ? 'on' : ''}" ${act('opt:shopfilter:' + i)}>${bi(en, ko)}</span>`).join('')}
      </div>
      <div class="box pop r1 tint row tap" style="padding:7px 10px;gap:9px;position:relative" ${act('go:sh-gate')}>
        ${anno('builds gated by level + sessions → buy with P', 'top:-16px;right:0')}
        <span style="font-size:16px">🔒</span>
        ${bi('Featured: Bruiser build', '추천: 파워형 체형', 'grow', 'font-weight:700;font-size:12.5px;line-height:1')}
        <span class="mono" style="color:#9a5a16">Lv.10·30회 ›</span>
      </div>
      <div class="grid3 grow" style="gap:8px 10px">
        ${SHOP_GRID.map(([en, ko, rarity, price, req, locked, ic], i) => `
          <div class="tile tap ${locked ? 'locked' : ''}" ${act(locked ? 'go:sh-gate' : 'buy:' + i)}>
            <div class="frame" style="height:46px;font-size:18px">
              <span class="rarity" style="background:${RARITY[rarity]}"></span>
              ${locked ? '🔒' : ic}
            </div>
            <div class="cap">
              <span class="nm" style="font-size:10px">${bi(en, ko)}</span>
              ${locked ? `<span class="req">${req}</span>` : `<span class="pr" style="font-size:8px"><b style="width:7px;height:7px"></b>${price}</span>`}
            </div>
          </div>`).join('')}
      </div>
    </div>`;
  },
});

def('sh-gate', {
  group: 'Shop · 상점', label: 'Purchase gate · 구매 조건', nav: 3,
  title: 'BRUISER BUILD', sub: 'unlock to purchase',
  render: () => {
    const reqs = [
      ['Reach Level 10', '레벨 10 달성', S.lv, 10],
      ['Finish 30 weight sessions', '웨이트 세션 30회', 18, 30],
      ['Clear the "Iron Path" quest', '아이언 패스 퀘스트 완료', 0, 1],
    ];
    const allMet = reqs.every(([, , c, m]) => c >= m);
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:sh-main')}>←</button>
        ${bi('Bruiser build', '파워형 체형', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
      </div>
      <div style="position:relative;display:flex;justify-content:center">
        ${anno('never auto-granted — must be earned then bought', 'top:6px;right:0')}
        ${emo('💪', 'width:134px;height:150px;opacity:.45', 'lg')}
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:38px">🔒</div>
      </div>
      <span class="mono lbl">Unlock to purchase · 구매 조건</span>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${reqs.map(([en, ko, cur, max]) => {
      const met = cur >= max;
      return `<div class="box pop" style="padding:9px 11px;display:flex;flex-direction:column;gap:6px">
            <div class="row tight">
              <div class="check rnd ${met ? 'on' : ''}" style="width:18px;height:18px;flex:0 0 18px;font-size:11px">${met ? '✓' : ''}</div>
              ${bi(en, ko, 'grow', 'font-weight:700;font-size:12.5px;line-height:1.1')}
              <span class="mono">${cur}/${max}</span>
            </div>
            ${bar(cur / max * 100, 'xs')}
          </div>`;
    }).join('')}
      </div>
      <div class="spacer"></div>
      <div class="box pop r2 row" style="padding:9px 12px">
        ${bi('Price', '가격', 'grow mid', 'font-size:13px')}
        <span class="coin" style="font-size:15px"><b></b>2,500 P</span>
      </div>
      <div style="position:relative">
        ${anno('once all ✓ → button becomes "Buy for 2,500 P"', 'top:-17px;left:0')}
        <button class="btn ${allMet ? 'primary' : ''}" ${allMet ? act('buygate') : 'disabled'}>
          ${allMet ? bi('Buy for 2,500 P', '2,500 P로 구매') : bi('🔒 Requirements not met', '🔒 조건 미충족')}
        </button>
      </div>
    </div>`;
  },
});

def('sh-confirm', {
  group: 'Shop · 상점', label: 'Confirm · 구매 확인', nav: 3,
  title: 'CONFIRM PURCHASE', sub: 'requirements met',
  render: () => {
    const price = 1500, need = Math.max(0, price - S.points);
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:sh-main')}>←</button>
        ${bi('Confirm purchase', '구매 확인', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
      </div>
      <div style="position:relative;display:flex;justify-content:center">
        ${anno('requirements all ✓ — now buyable', 'top:6px;right:0')}
        <div class="tile" style="width:150px">
          <div class="frame" style="height:150px;font-size:52px;border-color:${RARITY[2]}">
            <span class="rarity" style="background:${RARITY[2]}"></span>🏃
          </div>
        </div>
      </div>
      <div class="center">
        ${bi('Athletic build', '애슬릿 체형', '', 'font-weight:700;font-size:17px;line-height:1')}
        <span class="mono">Epic · 에픽 · permanent</span>
      </div>
      <div class="box pop" style="padding:4px">
        ${[['Price', '가격', nfmt(price) + ' P', 0], ['Your balance', '보유', nfmt(S.points) + ' P', 1], ['Need', '부족', nfmt(need) + ' P', 2]]
        .map(([en, ko, v, i]) => `
          <div class="row" style="padding:9px 11px;${i < 2 ? 'border-bottom:1.5px solid rgba(20,17,14,.12)' : ''}">
            ${bi(en, ko, 'grow', `font-size:13px;${i === 0 ? 'font-weight:700' : 'opacity:.7'}`)}
            <span class="coin" style="border:0;padding:0;${i === 2 && need > 0 ? 'color:var(--danger)' : ''}"><b></b>${v}</span>
          </div>`).join('')}
      </div>
      <div class="spacer"></div>
      <div style="position:relative">
        ${anno('short on P → top-up flow', 'top:-17px;left:0')}
        <button class="btn" ${act('topup')}>${bi('+ Get more points', '+ 포인트 충전')}</button>
      </div>
      <button class="btn primary wide" ${need > 0 ? 'disabled' : act('buy:athletic')}>
        ${bi(`Buy for ${nfmt(price)} P`, `${nfmt(price)} P로 구매`)}
      </button>
    </div>`;
  },
});

/* ══ 7 · MY PAGE ═════════════════════════════════════════════ */
def('my-main', {
  group: 'My Page · 마이', label: 'My Page · 마이', nav: 4,
  title: 'MY PAGE', sub: 'profile & entries',
  render: () => {
    const rows = [
      ['🛍 Shop', '상점', 'Buy builds, wear & boosters', 'sh-main'],
      ['🎒 Inventory', '인벤토리', '84 / 100 items', 'my-inv'],
      ['🧍 Character', '캐릭터', 'Equip builds & outfits', 'my-char'],
      ['🏆 Achievements', '업적', '12 unlocked', 'my-ach'],
      ['⚙ Settings', '설정', 'Workout mode · privacy', 'my-set'],
    ];
    return `<div class="pad" style="gap:9px">
      <div class="row">
        ${bi('My Page', '마이페이지', 'grow', 'font-weight:700;font-size:19px;line-height:1')}
        <div class="circ tap" style="width:30px;height:30px;font-size:14px" ${act('go:my-set')}>⚙</div>
      </div>
      <div class="box pop r1 row" style="padding:12px;gap:12px;position:relative">
        ${anno('profile + level / exp summary', 'top:2px;right:0')}
        ${emo('🏋️‍♂️', 'width:64px;height:64px;flex:0 0 64px', 'round md')}
        <div class="grow">
          ${bi('GYM BRO', '짐브로', 'mid', 'font-size:16px')}
          <span class="mono">Lv.${S.lv} · ${nfmt(S.xp)} / ${nfmt(S.xpMax)} exp</span>
          <div style="margin-top:6px">${bar(S.xp / S.xpMax * 100, 'sm')}</div>
        </div>
      </div>
      <div class="stats">
        ${[['Workouts', '운동', nfmt(S.workouts)], ['Streak', '연속', S.streak + '🔥'], ['Rank', '랭크', 'Silver'], ['Points', '포인트', nfmt(S.points) + 'P']]
        .map(([en, ko, v]) => `<div class="stat"><b style="font-size:13px">${v}</b>${bi(en, ko, '', 'font-size:9px;opacity:.6;margin-top:3px')}</div>`).join('')}
      </div>
      <div class="grow" style="display:flex;flex-direction:column;gap:8px">
        ${rows.map(([en, ko, desc, to], i) => `
          <div class="lrow tap ${i === 0 ? 'on' : ''}" ${act('go:' + to)}>
            <div class="grow">
              ${bi(en, ko, 'mid')}
              <span class="sm">${desc}</span>
            </div>
            <span class="cta">›</span>
          </div>`).join('')}
      </div>
    </div>`;
  },
});

def('my-inv', {
  group: 'My Page · 마이', label: 'Inventory · 인벤토리', nav: 4,
  title: 'INVENTORY', sub: 'bag · 84 / 100',
  render: () => {
    const bag = [
      ['🧍', null, 1, true], ['🏃', null, 2, false], ['⚡', 3, 0, false],
      ['🥤', 5, 0, false], ['🧥', 1, 2, false], ['🛡', 2, 1, false],
      ['✨', 1, 3, false], ['🧃', 12, 0, false], ['👟', 1, 1, false],
    ];
    const cats = [['All', '전체'], ['Builds', '체형'], ['Boosts', '부스트'], ['Gear', '장비'], ['Cosmetic', '꾸미기']];
    return `<div class="pad">
      <div class="row" style="position:relative">
        ${bi('Inventory', '인벤토리', 'grow', 'font-weight:700;font-size:19px;line-height:1')}
        <span class="tag">84 / 100</span>
        ${anno('bag capacity, like a Pokémon GO item bag', 'top:28px;right:0')}
      </div>
      <div class="row" style="flex-wrap:wrap;gap:6px">
        ${cats.map(([en, ko], i) => `<span class="chip ${S.bagFilter === i ? 'on' : ''}" ${act('opt:bagfilter:' + i)}>${bi(en, ko)}</span>`).join('')}
      </div>
      <div class="grid3 grow">
        ${bag.map(([ic, qty, rarity, equipped]) => `
          <div class="tile tap">
            <div class="frame ${equipped ? 'equipped' : ''}" style="border-color:${RARITY[rarity]}">
              <span class="rarity" style="background:${RARITY[rarity]}"></span>
              ${ic}
              ${equipped ? '<span class="badge tag on">ON</span>' : ''}
              ${qty != null ? `<span class="qty">×${qty}</span>` : ''}
            </div>
          </div>`).join('')}
      </div>
      <div class="box pop r2 row" style="padding:8px 11px;gap:8px">
        <span style="display:inline-flex;gap:4px">
          ${RARITY.map((c) => `<span style="width:9px;height:9px;border-radius:50%;background:${c};border:1px solid var(--ink)"></span>`).join('')}
        </span>
        ${bi('Common · Rare · Epic · Legendary', '일반 · 레어 · 에픽 · 전설', 'grow', 'font-size:10.5px;opacity:.7')}
      </div>
    </div>`;
  },
});

def('my-char', {
  group: 'My Page · 마이', label: 'Character · 캐릭터', nav: null,
  title: 'CHARACTER', sub: 'customize · full screen',
  render: () => {
    const builds = [
      ['Troll Build', '트롤', 1, false, false, '👹'], ['Wrestler', '레슬러', 2, false, false, '🤼'],
      ['Chubby', '통통', 0, false, false, '🧸'], ['Chad Build', '차드', 3, false, false, '😎'],
      ['Chud Build', '처드', 1, false, false, '🧔'], ['Eddie Hall', '에디 홀', 3, true, false, '🗿'],
      ['Default', '기본', 0, false, true, '🧍'], ['Lifter', '리프터', 2, false, false, '🏋'],
    ];
    const cats = [['Build', '체형'], ['Outer wear', '아우터'], ['Top', '상의'], ['Head', '머리'], ['Face', '얼굴'], ['Pants', '바지'], ['Shoes', '신발'], ['Special', '스페셜']];
    return `<div style="flex:1;display:flex;flex-direction:column;min-height:0">
      <div class="row" style="padding:6px 12px 0;gap:8px">
        <div class="circ tap" style="width:34px;height:34px;font-size:15px;box-shadow:2px 2px 0 var(--ink)" ${act('go:home')}>⌂</div>
        <span class="spacer"></span>
        <div style="position:relative">
          <div class="circ tap" style="width:34px;height:34px;font-size:15px;box-shadow:2px 2px 0 var(--ink);background:color-mix(in srgb,var(--accent) 18%,#fff)" ${act('go:sh-main')}>🛍</div>
          ${anno('Shop shortcut — jumps to Shop, ideally to this category', 'top:40px;right:0')}
        </div>
        <div class="circ tap" style="width:34px;height:34px;font-size:15px" ${act('go:my-main')}>✕</div>
      </div>

      <div style="position:relative;flex:1 1 auto;min-height:0;margin:6px 12px 0;display:flex">
        ${art('', 'flex:1;border-style:dashed')}
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:96px;pointer-events:none;filter:drop-shadow(2px 2px 0 rgba(20,17,14,.3))">🏋️‍♂️</div>
        <span class="mono" style="position:absolute;left:12px;bottom:10px;opacity:.45">character preview · 3D</span>
        <div class="box pop" style="position:absolute;top:10px;right:12px;padding:3px 9px">
          ${bi('Gym Bro', '짐브로', '', 'font-weight:700;font-size:16px;line-height:1')}
        </div>
        <span class="tag" style="position:absolute;top:12px;left:12px">lv. ${S.lv}</span>
      </div>

      <div style="padding:8px 12px 0;position:relative">
        ${anno('swipe — Build · Outer · Top · Head · Face · Pants · Shoes · Special', 'top:-4px;right:10px')}
        <div class="slotbar">
          <div class="row" style="gap:6px;overflow-x:auto;padding:1px 2px 5px">
            <span class="chip" style="background:color-mix(in srgb,var(--accent) 18%,#fff)">≡ ${bi('Filter', '필터')}</span>
            ${cats.map(([en, ko], i) => `<span class="chip ${S.charCat === i ? 'on' : ''}" ${act('opt:charcat:' + i)}>${bi(en, ko)}</span>`).join('')}
          </div>
          <span class="slotbar-fade"></span>
        </div>
      </div>

      <div style="flex:0 0 auto;padding:2px 12px 12px">
        <div class="grid4">
          ${builds.map(([en, ko, rarity, locked, equipped, ic]) => `
            <div class="tile tap ${locked ? 'locked' : ''}" ${act(locked ? 'go:sh-gate' : 'equip')}>
              <div class="frame ${equipped ? 'equipped' : ''}" style="height:56px;font-size:20px;border-color:${RARITY[rarity]}">
                <span class="rarity" style="background:${RARITY[rarity]}"></span>
                ${locked ? '🔒' : ic}
                ${equipped ? '<span class="badge tag on">NOW</span>' : ''}
              </div>
              <div class="cap">
                <span class="nm" style="font-size:10px">${bi(en, ko)}</span>
                ${locked ? '<span class="req">in Shop 🔒</span>' : ''}
              </div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
  },
});

def('my-ach', {
  group: 'My Page · 마이', label: 'Achievements · 업적', nav: 4,
  title: 'ACHIEVEMENTS', sub: '12 / 40 unlocked',
  render: () => {
    const items = [
      ['First workout', '첫 운동', true, '🥇'], ['7-day streak', '7일 연속', true, '🔥'],
      ['10 quests', '퀘스트 10개', true, '📜'], ['Level 5', '레벨 5', true, '⭐'],
      ['30 sessions', '30회 운동', false, ''], ['Marathon', '마라톤', false, ''],
      ['Gift 10×', '선물 10회', false, ''], ['Night owl', '올빼미', false, ''],
      ['Perfect week', '완벽한 한 주', false, ''],
    ];
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:my-main')}>←</button>
        ${bi('Achievements', '업적', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
        <span class="tag on">12 / 40</span>
      </div>
      <div style="position:relative">
        ${anno('badges earned across the app', 'top:-16px;right:0')}
        ${bar(30)}
      </div>
      <div class="grid3 grow">
        ${items.map(([en, ko, earned, ic]) => `
          <div style="display:flex;flex-direction:column;align-items:center;gap:5px">
            <div class="circ" style="width:64px;height:64px;font-size:24px;border-width:2.5px;${earned ? 'background:color-mix(in srgb,var(--accent) 16%,#fff)' : 'background:#fbfaf5;opacity:.55'}">
              ${earned ? ic : '🔒'}
            </div>
            ${bi(en, ko, 'center', `font-size:10px;line-height:1.05;${earned ? 'font-weight:700' : 'opacity:.6'}`)}
          </div>`).join('')}
      </div>
    </div>`;
  },
});

def('my-set', {
  group: 'My Page · 마이', label: 'Settings · 설정', nav: 4,
  title: 'SETTINGS', sub: 'workout mode · privacy',
  render: () => {
    const workout = [
      ['Routine source', '루틴 생성 방식', 'AI auto-generate ⇄ Customize', 'source'],
      ['Auto-fill today', '오늘 자동 구성', null, 'autofill'],
      ['Rest-day reminders', '휴식일 알림', null, 'restReminder'],
    ];
    const privacy = [
      ['Show my workouts to friends', '친구에게 운동 공개', 'pubWorkouts'],
      ['Show on leaderboard', '리더보드 노출', 'pubBoard'],
      ['Allow gift messages', '선물 메시지 허용', 'pubGift'],
      ['Activity status (online)', '접속 상태 표시', 'pubOnline'],
    ];
    return `<div class="pad">
      <div class="row">
        <button class="btn icon" ${act('go:my-main')}>←</button>
        ${bi('Settings', '설정', 'grow', 'font-weight:700;font-size:18px;line-height:1')}
      </div>

      <div style="position:relative">
        <span class="mono lbl">Workout · 운동</span>
        ${anno('controls auto vs custom routine', 'top:-4px;right:0')}
      </div>
      <div class="box pop" style="padding:4px">
        ${workout.map(([en, ko, val, key], i) => `
          <div class="row" style="padding:10px 9px;gap:10px;${i < 2 ? 'border-bottom:1.5px solid rgba(20,17,14,.12)' : ''}">
            <div class="grow">
              ${bi(en, ko, 'mid', 'font-size:13.5px')}
              ${val ? `<span class="mono">${val}</span>` : ''}
            </div>
            <div class="switch ${S.settings[key] ? 'on' : ''}" ${act('set:' + key)}><i></i></div>
          </div>`).join('')}
      </div>

      <div style="position:relative">
        <span class="mono lbl">Privacy · 공개 설정</span>
        ${anno('who sees your workouts', 'top:-4px;right:0')}
      </div>
      <div class="box pop r1" style="padding:4px">
        ${privacy.map(([en, ko, key], i, a) => `
          <div class="row" style="padding:10px 9px;gap:10px;${i < a.length - 1 ? 'border-bottom:1.5px solid rgba(20,17,14,.12)' : ''}">
            ${bi(en, ko, 'grow mid', 'font-size:13.5px')}
            <div class="switch ${S.settings[key] ? 'on' : ''}" ${act('set:' + key)}><i></i></div>
          </div>`).join('')}
      </div>

      <div class="spacer"></div>
      <button class="btn ghost">${bi('Account · language · log out', '계정 · 언어 · 로그아웃')}</button>
    </div>`;
  },
});

/* ══════════════════════════════════════════════════════════════
   ROUTER + SHELL
   ══════════════════════════════════════════════════════════════ */
const ORDER = Object.keys(SCREENS);
let current = 'home';

const NAV_TABS = [
  ['Workout', '운동', '🏋', 'wo-start'],
  ['Social', '소셜', '👥', 'so-friends'],
  ['Home', '홈', '🏠', 'home'],
  ['Shop', '상점', '🛍', 'sh-main'],
  ['My', '마이', '🧍', 'my-main'],
];

function go(id) {
  if (!SCREENS[id]) return;
  current = id;
  const sc = SCREENS[id];

  const view = byId('view');
  view.innerHTML = sc.render();
  view.classList.remove('swap');
  void view.offsetWidth;         // restart the animation
  view.classList.add('swap');
  view.scrollTop = 0;

  // bottom nav
  const nav = byId('navbar');
  if (sc.nav == null) {
    nav.style.display = 'none';
  } else {
    nav.style.display = 'flex';
    nav.innerHTML = NAV_TABS.map(([en, ko, ic, to], i) => `
      <button class="nav-item ${i === sc.nav ? 'on' : ''}" ${act('go:' + to)}>
        <span class="nav-glyph">${ic}</span>
        ${bi(en, ko, 'nav-label')}
      </button>`).join('');
  }

  byId('crumb').innerHTML = `${esc(sc.title)}<small>${esc(sc.sub || '')}</small>`;

  document.querySelectorAll('.rail-item').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
  const on = document.querySelector('.rail-item.on');
  if (on) on.scrollIntoView({ block: 'nearest' });

  save();
}

/* ── rail index ── */
function buildRail() {
  const groups = [];
  for (const id of ORDER) {
    const s = SCREENS[id];
    let g = groups.find((x) => x.name === s.group);
    if (!g) groups.push((g = { name: s.group, items: [] }));
    g.items.push([id, s.label]);
  }
  byId('railNav').innerHTML = groups.map((g) => `
    <div class="rail-group">
      <div class="rail-group-t">${esc(g.name)}</div>
      ${g.items.map(([id, label], i) =>
    `<button class="rail-item" data-id="${id}" ${act('go:' + id)}><i>${String(i + 1).padStart(2, '0')}</i>${esc(label)}</button>`).join('')}
    </div>`).join('');
}

/* ── control panel ── */
const ACCENTS = [['Blue', '#4f86c6'], ['Pink', '#ef4f93'], ['Orange', '#f2922b'], ['Violet', '#8b5cf6']];

function buildSwatches() {
  byId('swatches').innerHTML = ACCENTS.map(([name, hex]) =>
    `<button title="${name}" data-hex="${hex}" class="${S.accent === hex ? 'on' : ''}" style="background:${hex}"></button>`).join('');
}

function applyPrefs() {
  const b = document.body;
  b.classList.remove('lang-en', 'lang-ko', 'lang-both');
  b.classList.add('lang-' + S.lang);
  b.classList.toggle('show-anno', S.anno);
  b.classList.toggle('fx', S.fx);
  b.style.setProperty('--accent', S.accent);

  segSet('segLang', S.lang);
  segSet('segAnno', S.anno ? 'on' : 'off');
  segSet('segFx', S.fx ? 'on' : 'off');
  buildSwatches();
  save();
}
function segSet(id, v) {
  byId(id).querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
}

/* ── actions ───────────────────────────────────────────────── */
const ACTIONS = {
  go: (v) => go(v),

  opt: (v) => {
    const [group, iRaw] = v.split(':');
    const i = +iRaw;
    switch (group) {
      case 'goal': S.onboarding.goal = i; break;
      case 'exp': S.onboarding.exp = i; break;
      case 'gender': S.onboarding.gender = i; break;
      case 'freq': S.onboarding.freq = i; break;
      case 'char': S.onboarding.char = i; break;
      case 'type': {
        const t = S.onboarding.types;
        const at = t.indexOf(i);
        if (at >= 0) t.splice(at, 1); else t.push(i);
        break;
      }
      case 'prove': S.proveMethod = i; break;
      case 'gift': S.giftPick = i; break;
      case 'shopfilter': S.shopFilter = i; break;
      case 'bagfilter': S.bagFilter = i; break;
      case 'charcat': S.charCat = i; break;
    }
    save(); go(current);
  },

  mode: (v) => { const [, i] = v.split(':'); S.buildMode = +i; save(); go(current); },

  set: (key) => { S.settings[key] = !S.settings[key]; save(); go(current); toast(S.settings[key] ? 'On' : 'Off'); },

  toggle: (v) => {
    const [, iRaw] = v.split(':');
    const i = +iRaw, at = S.todayDone.indexOf(i);
    if (at >= 0) S.todayDone.splice(at, 1); else S.todayDone.push(i);
    save(); go(current);
  },

  commit: () => { S.onboarding.committed = true; save(); go(current); burst('COMMITTED!'); },

  claim: (what) => {
    if (what === 'home') {
      if (S.claimed.homeReward) return;
      S.claimed.homeReward = true; addPoints(120); save(); go(current);
      burst('+120 P');
    } else if (what === 'quest') {
      if (S.claimed.quest) return;
      S.claimed.quest = true; addPoints(50); save();
      const leveled = addXp(95);
      go(current);
      if (!leveled) burst('+95 XP');
    }
  },

  nextset: () => {
    if (S.session.set < 3) { S.session.set += 1; save(); go(current); toast(`Set ${S.session.set} / 3`); return; }
    S.session.set = 1;
    S.session.idx += 1;
    if (S.session.idx >= EXERCISES.length) {
      S.session.idx = 0; S.workouts += 1; save();
      go('wo-done');
      return;
    }
    save(); go(current);
    toast('Next exercise');
  },

  skipsave: () => { addXp(95); go('home'); toast('Workout saved · +95 XP'); },

  verify: () => {
    const leveled = addXp(190);
    addPoints(50);
    S.streak += 1; save();
    go('home');
    if (!leveled) burst('2× BONUS!');
  },

  generate: () => { toast('Routine generated 🤖'); go('wo-today'); },

  buy: (what) => {
    if (what === 'athletic') {
      if (S.points < 1500) { toast('Not enough points'); return; }
      addPoints(-1500); go('my-inv'); burst('UNLOCKED!');
      return;
    }
    const item = SHOP_GRID[+what];
    if (!item) return;
    const price = parseInt(String(item[3]).replace(/,/g, ''), 10);
    if (!price) { go('sh-gate'); return; }
    if (S.points < price) { toast('Not enough points'); return; }
    go('sh-confirm');
  },

  buygate: () => { go('sh-confirm'); },

  topup: () => { addPoints(1000); go(current); burst('+1,000 P'); },

  equip: () => { toast('Equipped ✓'); },

  addfriend: () => { toast('Request sent'); },

  sendmsg: () => {
    const box = byId('chatExtra');
    if (!box) return;
    box.insertAdjacentHTML('beforeend',
      `<div class="chat-line me"><div class="msg">${bi("Let's go 💪", '가보자 💪')}</div></div>`);
    box.scrollIntoView({ block: 'end' });
  },

  sendgift: () => {
    const prices = [50, 120, 30, 20, 0, 200];
    const cost = prices[S.giftPick] || 0;
    if (S.points < cost) { toast('Not enough points'); return; }
    addPoints(-cost); go('so-chat'); burst('GIFT SENT!');
  },
};

/* ── event wiring ──────────────────────────────────────────── */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const raw = el.dataset.act;
  const at = raw.indexOf(':');
  const name = at < 0 ? raw : raw.slice(0, at);
  const arg = at < 0 ? '' : raw.slice(at + 1);
  const fn = ACTIONS[name];
  if (fn) { e.preventDefault(); fn(arg); }
});

byId('segLang').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  S.lang = b.dataset.v; applyPrefs(); go(current);
});
byId('segAnno').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  S.anno = b.dataset.v === 'on'; applyPrefs();
});
byId('segFx').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  S.fx = b.dataset.v === 'on'; applyPrefs();
});
byId('swatches').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  S.accent = b.dataset.hex; applyPrefs();
});
byId('btnReset').addEventListener('click', () => {
  const prefs = { lang: S.lang, accent: S.accent, anno: S.anno, fx: S.fx };
  S = Object.assign(structuredClone(DEFAULTS), prefs);
  save(); applyPrefs(); syncHud(); go(current);
  toast('Progress reset');
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const i = ORDER.indexOf(current);
  const n = e.key === 'ArrowRight' ? i + 1 : i - 1;
  if (n >= 0 && n < ORDER.length) go(ORDER[n]);
});

/* ── boot ──────────────────────────────────────────────────── */
buildRail();
applyPrefs();
syncHud();
go('home');
