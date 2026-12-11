{
// ---------- setup ----------
const PREVIEW = /claude|anthropic/i.test(location.hostname);
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang = 'bn';
try { lang = localStorage.getItem('sgj-lang') || 'bn'; } catch (e) {}

const T = {
  bn: { nHome:'হোম', nLib:'সব গল্প', nSeries:'সিরিজ', lead:'গোয়েন্দা, গুপ্তধন, অ্যাডভেঞ্চার আর গা ছমছমে ভয়ের গল্প — বাংলা সাহিত্যের সেরা সব গল্প, কানে শোনার জন্য। প্রতি সপ্তাহে নতুন গল্প।',
    stories:'গল্প', hours:'ঘণ্টা শোনার মতো', subs:'সাবস্ক্রাইবার', playLatest:'নতুন গল্পটা শুনুন', surprise:'যেকোনো একটা গল্প', latestTag:'নতুন গল্প',
    latest:'সদ্য প্রকাশিত', latestSub:'সপ্তাহের নতুন গল্পগুলো', all:'সব দেখুন', popular:'সবচেয়ে বেশি শোনা', popularSub:'শ্রোতাদের প্রিয় গল্প',
    genres:'কী ধরনের গল্প শুনবেন?', seriesH:'চরিত্র ও সিরিজ', seriesSub:'প্রিয় গোয়েন্দা আর অভিযাত্রীদের সব গল্প এক জায়গায়', marathon:'রাত জাগা ম্যারাথন', marathonSub:'৩ ঘণ্টার বেশি লম্বা গল্প',
    horror:'রাতের ভয়', horrorSub:'আলো নিভিয়ে শুনুন', recent:'আবার শুনুন', recentSub:'আপনি সম্প্রতি যেগুলো শুনেছেন', playlists:'প্লেলিস্ট',
    search:'গল্পের নাম লিখে খুঁজুন…', allSeries:'সব সিরিজ', sNew:'নতুন আগে', sPop:'জনপ্রিয় আগে', sLong:'লম্বা আগে', sShort:'ছোট আগে', allG:'সব',
    found:n=>`${n}টা গল্প`, none:'এই খোঁজে কোনো গল্প পাওয়া গেল না।', more:'আরও দেখুন', views:'বার শোনা', parts:'পর্বগুলো', listenHere:'এখানেই শুনুন', openYT:'YouTube-এ শুনুন',
    sameSeries:'এই সিরিজের আরও গল্প', similar:'একই ধরনের আরও গল্প', members:'মেম্বারদের জন্য', membersNote:'এই গল্পটা শুধু চ্যানেল-মেম্বারদের জন্য। শুনতে YouTube-এ চ্যানেলের মেম্বার হতে হবে।',
    seriesCount:n=>`${n}টা গল্প`, updated:'তালিকা শেষ আপডেট:', sub:'YouTube-এ সাবস্ক্রাইব করুন', close:'বন্ধ করুন', bigger:'বড় করুন', nowPlaying:'এখন চলছে',
    pv:'এটা প্রিভিউ — এখানে thumbnail ছবি আর ভিডিও-প্লেয়ার চলে না। আসল সাইটে দুটোই থাকবে।', notFound:'গল্পটা পাওয়া গেল না।', back:'সব গল্পে ফিরুন', dur:'দৈর্ঘ্য' },
  en: { nHome:'Home', nLib:'All stories', nSeries:'Series', lead:'Detective, treasure-hunt, adventure and spine-chilling horror — the best of Bengali literature, made for listening. New stories every week.',
    stories:'stories', hours:'hours of listening', subs:'subscribers', playLatest:'Play the latest', surprise:'Surprise me', latestTag:'New story',
    latest:'Fresh releases', latestSub:'The newest stories', all:'See all', popular:'Most heard', popularSub:'Listener favourites',
    genres:'What would you like to hear?', seriesH:'Characters & series', seriesSub:'Every story of your favourite sleuths and adventurers', marathon:'All-night marathons', marathonSub:'Stories over 3 hours',
    horror:'Night frights', horrorSub:'Best with the lights off', recent:'Listen again', recentSub:'Stories you played recently', playlists:'Playlists',
    search:'Search by story name…', allSeries:'All series', sNew:'Newest', sPop:'Most heard', sLong:'Longest', sShort:'Shortest', allG:'All',
    found:n=>`${n} stories`, none:'No stories match this search.', more:'Show more', views:'plays', parts:'Episodes', listenHere:'Listen here', openYT:'Listen on YouTube',
    sameSeries:'More from this series', similar:'More like this', members:'Members only', membersNote:'This story is for channel members only. Join the channel on YouTube to listen.',
    seriesCount:n=>`${n} stories`, updated:'List last updated:', sub:'Subscribe on YouTube', close:'Close', bigger:'Enlarge', nowPlaying:'Now playing',
    pv:'This is a preview — thumbnails and the video player do not load here. The live site will have both.', notFound:'Story not found.', back:'Back to all stories', dur:'Length' }
};
const t = k => T[lang][k];

const G = {
  D:{bn:'গোয়েন্দা',en:'Detective',c:['#2f5a55','#0c1715']}, T:{bn:'গুপ্তধন',en:'Treasure hunt',c:['#7a5418','#1a1006']},
  A:{bn:'অ্যাডভেঞ্চার',en:'Adventure',c:['#36603a','#0b150c']}, H:{bn:'ভয়ের গল্প',en:'Horror',c:['#6b1820','#120406']},
  S:{bn:'স্পাই থ্রিলার',en:'Spy thriller',c:['#36415a','#090b11']}, F:{bn:'কল্পবিজ্ঞান',en:'Sci-fi',c:['#1f4d6e','#071019']},
  C:{bn:'হাসির গল্প',en:'Comedy',c:['#7a6516','#161205']}, I:{bn:'ঐতিহাসিক',en:'Historical',c:['#73401f','#150b06']},
  M:{bn:'মেডিক্যাল থ্রিলার',en:'Medical thriller',c:['#3c5b61','#0a1214']}, R:{bn:'প্রেমের গল্প',en:'Romance',c:['#70294b','#16070f']}
};
const S = {
  jagu:{bn:'জগুমামা',en:'Jagumama'}, jayanta:{bn:'জয়ন্ত-মানিক ও বিমল-কুমার',en:'Jayanta-Manik & Bimal-Kumar'}, rudranil:{bn:'রুদ্র-নীল',en:'Rudra-Nill'},
  julesverne:{bn:'জুল ভার্ন',en:'Jules Verne'}, taranath:{bn:'তারানাথ তান্ত্রিক',en:'Taranath Tantrik'}, colonel:{bn:'কর্নেল নীলাদ্রি সরকার',en:'Colonel Niladri Sarkar'},
  hemendra:{bn:'হেমেন্দ্রকুমার রায়',en:'Hemendra Kumar Ray'}, meghnad:{bn:'রহস্যভেদী মেঘনাদ',en:'Meghnad'}, kripan:{bn:'গোয়েন্দা কৃপণ সরকার',en:'Kripan Sarkar'},
  garbha:{bn:'গর্ভ - শর্বর',en:'Garbha - Sharbar'}, unmochon:{bn:'উন্মোচন',en:'Unmochon'}, apumama:{bn:'অপুমামা',en:'Apumama'},
  akashguha:{bn:'আকাশ গুহ-র লৌকিক ভয়',en:'Akash Guha folk horror'}, bibhuti:{bn:'বিভূতিভূষণ',en:'Bibhutibhushan'}, basab:{bn:'রহস্যভেদী বাসব',en:'Basab'},
  ips:{bn:'আইপিএস সুমন চৌধুরী',en:'IPS Sumon Chowdhury'}, bicchu:{bn:'বিচ্চু মহারাজ',en:'Bicchu Maharaj'}, priyonath:{bn:'দারোগা প্রিয়নাথ',en:'Daroga Priyonath'},
  arjun:{bn:'অর্জুন',en:'Arjun'}, ekenbabu:{bn:'একেনবাবু',en:'Eken Babu'}, tintin:{bn:'টিনটিন',en:'Tintin'}, dipkaku:{bn:'দীপকাকু',en:'Dipkaku'}
};
const gName = k => (G[k] || {})[lang] || k;
const sName = k => (S[k] || {})[lang] || k;

// ---------- formatting ----------
const BD = '০১২৩৪৫৬৭৮৯';
const dg = v => lang === 'bn' ? String(v).replace(/\d/g, d => BD[d]) : String(v);
const views = n => {
  if (n == null) return '';
  if (lang === 'en') return n >= 1e6 ? (n/1e6).toFixed(1).replace(/\.0$/,'')+'M' : n >= 1e3 ? Math.round(n/1e3)+'K' : String(n);
  if (n >= 1e5) return dg((n/1e5).toFixed(1).replace(/\.0$/,'')) + ' লক্ষ';
  if (n >= 1e3) return dg(Math.round(n/1e3)) + ' হাজার';
  return dg(n);
};
const clock = s => { const h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60, p = n => String(n).padStart(2,'0'); return dg(h ? `${h}:${p(m)}:${p(x)}` : `${m}:${p(x)}`); };
const dur = s => { const h = Math.floor(s/3600), m = Math.round(s%3600/60); return lang === 'bn' ? (h ? `${dg(h)} ঘণ্টা ${dg(m)} মিনিট` : `${dg(m)} মিনিট`) : (h ? `${h}h ${m}m` : `${m}m`); };
const UNIT = { h:['ঘণ্টা','hour'], d:['দিন','day'], w:['সপ্তাহ','week'], mo:['মাস','month'], y:['বছর','year'] };
const ago = s => {
  let n, u;
  if (s.date) {
    const d = (Date.now() - new Date(s.date)) / 864e5;
    [n, u] = d < 1 ? [Math.max(1, Math.round(d*24)), 'h'] : d < 7 ? [Math.round(d),'d'] : d < 30 ? [Math.round(d/7),'w'] : d < 365 ? [Math.round(d/30.4),'mo'] : [Math.floor(d/365),'y'];
  } else {
    const m = /^(\d+)(mo|y|w|d|h)/.exec(s.ago || ''); if (!m) return '';
    n = +m[1]; u = m[2];
  }
  return lang === 'bn' ? `${dg(n)} ${UNIT[u][0]} আগে` : `${n} ${UNIT[u][1]}${n > 1 ? 's' : ''} ago`;
};
const fullTitle = s => s.part ? `${s.title} · ${s.part}` : s.title;

// ---------- data ----------
let D, ST = [], BYID = {};
const gp = s => G[s.g[0]] ? s.g[0] : 'D';

function cover(s, big) {
  const c = G[gp(s)].c;
  const img = PREVIEW ? '' : `<img loading="lazy" alt="" src="https://i.ytimg.com/vi/${esc(s.id)}/${big ? 'hq720' : 'mqdefault'}.jpg" data-fb="https://i.ytimg.com/vi/${esc(s.id)}/hqdefault.jpg">`;
  return `<div class="cover" style="--c1:${c[0]};--c2:${c[1]}"><span class="ck"><i></i>${esc(gName(gp(s)))}</span><span class="ct">${esc(s.title)}</span>${img}
    ${s.members ? `<span class="mem">${esc(t('members'))}</span>` : ''}<span class="dur">${clock(s.dur)}</span></div>`;
}
function card(s) {
  return `<a class="card" href="#story-${esc(s.id)}">${cover(s)}<h3>${esc(s.title)}${s.part ? ` <span class="part">· ${esc(s.part)}</span>` : ''}</h3>
    <div class="sub">${s.views != null ? `<span>${views(s.views)} ${esc(t('views'))}</span>` : ''}<span>${esc(ago(s))}</span></div></a>`;
}
const row = list => `<div class="row">${list.map(card).join('')}</div>`;
const sec = (title, sub, body, link, alt) => `<section class="sec${alt ? ' alt' : ''}"><div class="wrap"><div class="sh"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${link ? `<a href="${link}">${esc(t('all'))} →</a>` : ''}</div>${body}</div></section>`;

const seriesList = () => {
  const m = {};
  ST.forEach(s => s.s.forEach(k => (m[k] = m[k] || []).push(s)));
  return Object.entries(m).filter(([, v]) => v.length >= 2).sort((a, b) => b[1].length - a[1].length);
};
function tile(href, name, list) {
  const s = list[0];
  return `<a class="tile" href="${href}">${cover({...s, members:false})}<div><b>${esc(name)}</b><span>${esc(t('seriesCount')(dg(list.length)))} · ${esc(dur(list.reduce((a, x) => a + x.dur, 0)))}</span></div></a>`;
}
function recent() { try { return (JSON.parse(localStorage.getItem('sgj-recent')) || []).map(id => BYID[id]).filter(Boolean); } catch (e) { return []; } }

// ---------- views ----------
function home() {
  const L = ST[0], hrs = Math.round(ST.reduce((a, s) => a + s.dur, 0) / 3600);
  const subs = D.channel.subscribers;
  const subTxt = lang === 'bn' ? dg((subs/1e5).toFixed(2).replace(/0$/,'')) + ' লক্ষ' : (subs/1e3).toFixed(0) + 'K';
  const rc = recent();
  const gCount = k => ST.filter(s => s.g.includes(k)).length;
  const pl = (D.playlists || []).filter(p => p.ids.length >= 2);
  return `
  <section class="hero"><div class="wrap">
    <div>
      <h1>${lang === 'bn' ? 'শুধু গল্পের জন্য' : 'Sudhu Golper Jonno'}</h1>
      <p class="lead">${esc(t('lead'))}</p>
      <ul class="stats">
        <li><b>${dg(ST.length)}</b><span>${esc(t('stories'))}</span></li>
        <li><b>${dg(hrs)}+</b><span>${esc(t('hours'))}</span></li>
        <li><b>${subTxt}</b><span>${esc(t('subs'))}</span></li>
      </ul>
      <div class="acts">
        <a class="btn pri" href="#story-${esc(L.id)}" data-play="${esc(L.id)}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${esc(t('playLatest'))}</a>
        <button class="btn" type="button" id="rand">${esc(t('surprise'))}</button>
      </div>
    </div>
    <div class="feat">
      <a href="#story-${esc(L.id)}" aria-label="${esc(L.title)}">${cover(L, true)}</a>
      <div class="meta"><div><small style="color:var(--acc);font-weight:700">${esc(t('latestTag'))} · ${esc(ago(L))}</small><br><a href="#story-${esc(L.id)}">${esc(fullTitle(L))}</a></div>
      <div class="wave" aria-hidden="true">${[...Array(14)].map((_, i) => `<i style="animation-delay:${(i*97%700)/1000}s"></i>`).join('')}</div></div>
    </div>
  </div></section>
  ${rc.length ? sec(t('recent'), t('recentSub'), row(rc)) : ''}
  ${sec(t('latest'), t('latestSub'), row(ST.slice(0, 12)), '#library')}
  ${sec(t('genres'), '', `<div class="chips">${Object.keys(G).filter(gCount).map(k => `<a class="chip" href="#genre-${k.toLowerCase()}">${esc(gName(k))} <small>${dg(gCount(k))}</small></a>`).join('')}</div>`, '', true)}
  ${sec(t('popular'), t('popularSub'), row([...ST].filter(s => s.views).sort((a, b) => b.views - a.views).slice(0, 12)))}
  ${sec(t('seriesH'), t('seriesSub'), `<div class="tiles">${seriesList().slice(0, 9).map(([k, v]) => tile(`#series-${k}`, sName(k), v)).join('')}</div>`, '#series', true)}
  ${pl.length ? sec(t('playlists'), '', `<div class="tiles">${pl.slice(0, 9).map(p => tile(`#pl-${esc(p.id)}`, p.title, p.ids.map(i => BYID[i]).filter(Boolean))).join('')}</div>`, '#series') : ''}
  ${sec(t('marathon'), t('marathonSub'), row(ST.filter(s => s.dur >= 10800).slice(0, 12)))}
  ${sec(t('horror'), t('horrorSub'), row(ST.filter(s => s.g.includes('H')).slice(0, 12)), '#genre-h', true)}`;
}

const F = { q:'', g:'', s:'', sort:'new', n:48 };
function filtered() {
  const q = F.q.trim().toLowerCase();
  let L = ST.filter(s => (!F.g || s.g.includes(F.g)) && (!F.s || s.s.includes(F.s)) &&
    (!q || [s.title, s.part, ...s.g.map(k => G[k] ? G[k].bn + ' ' + G[k].en : ''), ...s.s.map(k => S[k] ? S[k].bn + ' ' + S[k].en : k)].join(' ').toLowerCase().includes(q)));
  const by = { pop:(a, b) => (b.views || 0) - (a.views || 0), long:(a, b) => b.dur - a.dur, short:(a, b) => a.dur - b.dur };
  return by[F.sort] ? [...L].sort(by[F.sort]) : L;
}
function library() {
  const keys = seriesList().map(([k]) => k);
  return `<section class="sec"><div class="wrap">
    <div class="sh"><div><h2>${esc(t('nLib'))}</h2></div></div>
    <div class="tools">
      <div class="search">
        <input id="q" type="search" placeholder="${esc(t('search'))}" value="${esc(F.q)}" aria-label="${esc(t('search'))}">
        <select id="fs" aria-label="${esc(t('allSeries'))}"><option value="">${esc(t('allSeries'))}</option>${keys.map(k => `<option value="${k}"${F.s === k ? ' selected' : ''}>${esc(sName(k))}</option>`).join('')}</select>
        <select id="so" aria-label="sort">${['new','pop','long','short'].map(k => `<option value="${k}"${F.sort === k ? ' selected' : ''}>${esc(t({new:'sNew',pop:'sPop',long:'sLong',short:'sShort'}[k]))}</option>`).join('')}</select>
      </div>
      <div class="chips" id="gc"><button class="chip" type="button" data-g="" aria-pressed="${!F.g}">${esc(t('allG'))}</button>${Object.keys(G).filter(k => ST.some(s => s.g.includes(k))).map(k => `<button class="chip" type="button" data-g="${k}" aria-pressed="${F.g === k}">${esc(gName(k))}</button>`).join('')}</div>
      <div class="count" id="cnt"></div>
    </div>
    <div class="grid" id="lg"></div><div class="more" id="lm"></div>
  </div></section>`;
}
function drawLib() {
  const L = filtered();
  $('#cnt').textContent = t('found')(dg(L.length));
  $('#lg').innerHTML = L.length ? L.slice(0, F.n).map(card).join('') : `<p class="empty">${esc(t('none'))}</p>`;
  $('#lm').innerHTML = L.length > F.n ? `<button class="btn" type="button" id="mo">${esc(t('more'))}</button>` : '';
}
function seriesIdx() {
  const pl = (D.playlists || []).filter(p => p.ids.length >= 2);
  return sec(t('seriesH'), t('seriesSub'), `<div class="tiles">${seriesList().map(([k, v]) => tile(`#series-${k}`, sName(k), v)).join('')}</div>`) +
    (pl.length ? sec(t('playlists'), '', `<div class="tiles">${pl.map(p => tile(`#pl-${esc(p.id)}`, p.title, p.ids.map(i => BYID[i]).filter(Boolean))).join('')}</div>`, '', true) : '');
}
function group(title, list) {
  return `<section class="sec"><div class="wrap"><div class="sh"><div><h2>${esc(title)}</h2><p>${esc(t('seriesCount')(dg(list.length)))} · ${esc(dur(list.reduce((a, s) => a + s.dur, 0)))}</p></div><a href="#series">← ${esc(t('nSeries'))}</a></div><div class="grid">${list.map(card).join('')}</div></div></section>`;
}
function story(id) {
  const s = BYID[id];
  if (!s) return `<section class="sec"><div class="wrap"><p class="empty">${esc(t('notFound'))} <a href="#library">${esc(t('back'))}</a></p></div></section>`;
  const parts = s.part ? ST.filter(x => x.title === s.title && x.part).reverse() : [];
  const yt = `https://www.youtube.com/watch?v=${encodeURIComponent(s.id)}`;
  const same = s.s.length ? ST.filter(x => x !== s && x.s.includes(s.s[0]) && x.title !== s.title).slice(0, 12) : [];
  const sim = ST.filter(x => x !== s && x.title !== s.title && x.g[0] === s.g[0] && !same.includes(x)).sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 12);
  return `<div class="wrap story">
    <div>${PREVIEW ? `<a href="${yt}" target="_blank" rel="noopener">${cover(s, true)}</a>` : `<a href="#story-${esc(s.id)}" data-play="${esc(s.id)}">${cover(s, true)}</a>`}</div>
    <div>
      <h1>${esc(s.title)}</h1>${s.part ? `<p class="part" style="margin:6px 0 0;font-size:18px">${esc(s.part)}</p>` : ''}
      <div class="facts"><span>${esc(t('dur'))}: <b>${esc(dur(s.dur))}</b></span>${s.views != null ? `<span><b>${views(s.views)}</b> ${esc(t('views'))}</span>` : ''}<span>${esc(ago(s))}</span></div>
      <div class="acts">${PREVIEW || s.members ? '' : `<button class="btn pri" type="button" data-play="${esc(s.id)}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${esc(t('listenHere'))}</button>`}
        <a class="btn${PREVIEW || s.members ? ' pri' : ''}" href="${yt}" target="_blank" rel="noopener">${esc(t('openYT'))} ↗</a></div>
      ${s.members ? `<p class="note">${esc(t('membersNote'))}</p>` : ''}
      <div class="chips" style="margin-top:18px">${s.g.map(k => `<a class="chip" href="#genre-${k.toLowerCase()}">${esc(gName(k))}</a>`).join('')}${s.s.map(k => `<a class="chip" href="#series-${k}">${esc(sName(k))}</a>`).join('')}</div>
      ${parts.length > 1 ? `<h3 style="margin-top:26px;font-size:19px">${esc(t('parts'))}</h3><ul class="parts">${parts.map(p => `<li><a href="#story-${esc(p.id)}" aria-current="${p === s}">${esc(p.part)}<span>${clock(p.dur)}</span></a></li>`).join('')}</ul>` : ''}
    </div></div>
    ${same.length ? sec(t('sameSeries'), sName(s.s[0]), row(same), `#series-${s.s[0]}`, true) : ''}
    ${sim.length ? sec(t('similar'), gName(s.g[0]), row(sim), `#genre-${(s.g[0] || 'd').toLowerCase()}`) : ''}`;
}

// ---------- dock player ----------
const dock = $('#dock');
function play(id) {
  const s = BYID[id]; if (!s) return;
  if (PREVIEW || s.members) { location.hash = 'story-' + id; return; }
  try { const r = [id, ...(JSON.parse(localStorage.getItem('sgj-recent')) || []).filter(x => x !== id)].slice(0, 10); localStorage.setItem('sgj-recent', JSON.stringify(r)); } catch (e) {}
  dock.hidden = false;
  dock.innerHTML = `<div class="wrap"><div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1" title="${esc(s.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <div><small>${esc(t('nowPlaying'))}</small><b><a href="#story-${esc(id)}" style="text-decoration:none">${esc(fullTitle(s))}</a></b><small>${esc(dur(s.dur))}</small></div>
    <div class="ctl"><button class="icon" type="button" id="dbig" aria-label="${esc(t('bigger'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5"/></svg></button>
    <button class="icon" type="button" id="dx" aria-label="${esc(t('close'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>`;
  padDock();
}
const padDock = () => document.body.style.setProperty('--dockpad', dock.hidden ? '0px' : dock.offsetHeight + 'px');

// ---------- router ----------
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let html, nav = 'home', lib = false;
  if (h === 'home') html = home();
  else if (h === 'library') { nav = 'library'; F.g = ''; F.s = ''; F.n = 48; html = library(); lib = true; }
  else if (h.startsWith('genre-')) { nav = 'library'; F.g = h.slice(6).toUpperCase(); F.s = ''; F.n = 48; html = library(); lib = true; }
  else if (h === 'series') { nav = 'series'; html = seriesIdx(); }
  else if (h.startsWith('series-')) { nav = 'series'; const k = h.slice(7); html = group(sName(k), ST.filter(s => s.s.includes(k))); }
  else if (h.startsWith('pl-')) { nav = 'series'; const p = (D.playlists || []).find(x => x.id === h.slice(3)); html = p ? group(p.title, p.ids.map(i => BYID[i]).filter(Boolean)) : home(); }
  else if (h.startsWith('story-')) { nav = ''; html = story(h.slice(6)); }
  else html = home();
  app.innerHTML = html;
  if (lib) drawLib();
  document.querySelectorAll('.nav a').forEach(a => { if (a.dataset.r === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const st = h.startsWith('story-') && BYID[h.slice(6)];
  document.title = st ? `${st.title} — শুধু গল্পের জন্য` : 'শুধু গল্পের জন্য — বাংলা অডিও গল্পের সংগ্রহ';
  window.scrollTo(0, 0);
}
function chrome() {
  document.documentElement.lang = lang;
  $('#lang').textContent = lang === 'bn' ? 'EN' : 'বাংলা';
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $('#fsub').textContent = t('sub');
  if (D) $('#fupd').textContent = `${t('updated')} ${new Date(D.generatedAt).toLocaleDateString(lang === 'bn' ? 'bn-IN' : 'en-IN', { day:'numeric', month:'long', year:'numeric' })}`;
  const pv = $('#pv'); pv.hidden = !PREVIEW; pv.textContent = t('pv');
}

// ---------- events ----------
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG') { if (i.dataset.fb && i.src !== i.dataset.fb) i.src = i.dataset.fb; else i.remove(); } }, true);
document.addEventListener('click', e => {
  const p = e.target.closest('[data-play]');
  if (p && !PREVIEW) { const s = BYID[p.dataset.play]; if (s && !s.members) { e.preventDefault(); play(p.dataset.play); if (p.tagName === 'A' && location.hash !== '#story-' + s.id) location.hash = 'story-' + s.id; return; } }
  const g = e.target.closest('#gc [data-g]');
  if (g) { F.g = g.dataset.g; F.n = 48; document.querySelectorAll('#gc [data-g]').forEach(b => b.setAttribute('aria-pressed', b === g)); drawLib(); return; }
  if (e.target.closest('#mo')) { F.n += 48; drawLib(); return; }
  if (e.target.closest('#rand')) { location.hash = 'story-' + ST[Math.floor(Math.random() * ST.length)].id; return; }
  if (e.target.closest('#dx')) { dock.hidden = true; dock.innerHTML = ''; padDock(); return; }
  if (e.target.closest('#dbig')) { dock.classList.toggle('big'); dock.querySelector('.wrap').classList.toggle('big'); padDock(); return; }
  if (e.target.closest('#lang')) { lang = lang === 'bn' ? 'en' : 'bn'; try { localStorage.setItem('sgj-lang', lang); } catch (x) {} chrome(); route(); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { F.q = e.target.value; F.n = 48; drawLib(); } });
document.addEventListener('change', e => { if (e.target.id === 'fs') { F.s = e.target.value; drawLib(); } if (e.target.id === 'so') { F.sort = e.target.value; drawLib(); } });
window.addEventListener('hashchange', route);
window.addEventListener('resize', padDock);

// ---------- load ----------
fetch('data/stories.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
  D = d; ST = d.stories.filter(s => s && s.id);
  ST.forEach(s => { s.g = s.g || []; s.s = s.s || []; BYID[s.id] = s; });
  if (d.channel && d.channel.avatar && !PREVIEW) { const l = $('#logo'); l.outerHTML = `<img id="logo" src="${esc(d.channel.avatar)}" alt="">`; }
  chrome(); route();
}).catch(() => { app.innerHTML = '<div class="wrap sec"><p class="empty">গল্পের তালিকা লোড করা গেল না। পেজটা আবার রিফ্রেশ করুন।</p></div>'; });
chrome();
}
