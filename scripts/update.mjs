// শুধু গল্পের জন্য — YouTube থেকে গল্পের তালিকা আপডেট করার স্ক্রিপ্ট
// GitHub Actions প্রতিদিন এটা চালায়। চালাতে লাগে: YT_API_KEY (GitHub Secret)
// Node 20+, কোনো বাড়তি package লাগে না।
import fs from 'node:fs';

const KEY = process.env.YT_API_KEY;
const CHANNEL_ID = 'UC0AKbz_jA7Zq9lY8pzSCWXQ';
const OUT = new URL('../docs/data/stories.json', import.meta.url);
const OVR = new URL('./overrides.json', import.meta.url);
const MIN_SECONDS = 180; // এর চেয়ে ছোট ভিডিও (Shorts, teaser) বাদ

if (!KEY) { console.error('YT_API_KEY পাওয়া যায়নি। GitHub Secrets-এ YT_API_KEY যোগ করুন।'); process.exit(1); }

async function api(path, params) {
  const u = new URL('https://www.googleapis.com/youtube/v3/' + path);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) u.searchParams.set(k, v);
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${path} → HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}
async function pages(path, params) {
  const items = []; let pageToken = '';
  do {
    const d = await api(path, { ...params, maxResults: 50, ...(pageToken ? { pageToken } : {}) });
    items.push(...(d.items || [])); pageToken = d.nextPageToken || '';
  } while (pageToken);
  return items;
}
const isoSecs = iso => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '') || []; return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0); };

// ---- title থেকে genre / series / part বের করা ----
const GENRES = { D:/goyenda|detective|গোয়েন্দা|রহস্যভেদী|murder|investigation/i, T:/treasure|গুপ্তধন|guptodhon/i, A:/adventure|অ্যাডভেঞ্চার|অভিযান/i,
  H:/horror|ভূত|ভয়|bhut|tantrik|তান্ত্রিক|haunted|অপদেবতা/i, S:/spy/i, F:/sci-fi|কল্পবিজ্ঞান|kolpobigyan/i, C:/comedy|হাসির/i, I:/historical|ঐতিহাসিক/i,
  M:/medical thriller/i, R:/romantic|প্রেমের/i };
const SERIES = [['jagu',/jagumama|জগুমামা/i],['rudranil',/rudra ?-?nill|রুদ্র- ?নীল/i],['jayanta',/jayanta manik|বিমল কুমার|kumar bimal/i],['colonel',/colonel|cornel|কর্নেল/i],
  ['meghnad',/মেঘনাদ/i],['apumama',/apumama/i],['kripan',/kripan sarkar/i],['priyonath',/priyonath|priyanath/i],['taranath',/taranath/i],['julesverne',/jules verne/i],
  ['akashguha',/akash guha/i],['bibhuti',/bibhutibhushan/i],['hemendra',/hemendra kumar/i],['basab',/বাসব/i],['bicchu',/bicchu maharaj|বিচ্চু মহারাজ/i],['ips',/ips sum[ao]n/i],
  ['tintin',/tintin/i],['unmochon',/unmochon|উন্মোচন/i],['ekenbabu',/eken babu/i],['dipkaku',/dipkaku/i],['arjun',/\barjun\b/i]];
const GENERIC = /^(treasure ?hunt|jagumama|জগুমামা|goyenda|detective|tantrik golpo|suspense|bengali audio story|bangla audio story|গুপ্তধনের গল্প|গুপ্তধনের সন্ধানে|গোয়েন্দা গল্প|adventure|sunday suspense|sudhu golper jonno|@sudhugolperjonno)/i;

function classify(full) {
  const segs = full.split(/\|\||\||।/).map(s => s.trim()).filter(Boolean);
  let title = segs.find(s => /[\u0980-\u09FF]/.test(s) && !GENERIC.test(s)) || segs.find(s => !GENERIC.test(s)) || segs[0] || full;
  title = title.replace(/\s*\((?![^)]*(পর্ব|উপন্যাস|অখন্ড))[^)]*\)\s*/g, ' ').replace(/\s+-\s+[A-Za-z].*$/, '').trim();
  const pm = /EP ?\(?\s*(\d+)\s*\/\s*(\d+)\)?|Part ?(\d+)|প্রথম পর্ব|অন্তিম পর্ব|শেষ পর্ব|Last Part|Final Part/i.exec(full);
  const part = !pm ? '' : pm[1] ? `EP ${pm[1]}/${pm[2]}` : pm[3] ? `Part ${pm[3]}` : pm[0];
  return { title, part, g: Object.keys(GENRES).filter(k => GENRES[k].test(full)), s: SERIES.filter(([, r]) => r.test(full)).map(([k]) => k) };
}

// ---- main ----
const overrides = fs.existsSync(OVR) ? JSON.parse(fs.readFileSync(OVR, 'utf8')) : {};
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { stories: [] };

const ch = (await api('channels', { part: 'snippet,statistics,contentDetails', id: CHANNEL_ID })).items?.[0];
if (!ch) throw new Error('চ্যানেল পাওয়া যায়নি');
const uploads = ch.contentDetails.relatedPlaylists.uploads;
const ids = (await pages('playlistItems', { part: 'contentDetails', playlistId: uploads })).map(i => i.contentDetails.videoId);

const vids = [];
for (let i = 0; i < ids.length; i += 50) {
  const d = await api('videos', { part: 'snippet,contentDetails,statistics', id: ids.slice(i, i + 50).join(',') });
  vids.push(...(d.items || []));
}

const stories = vids
  .filter(v => v.snippet.liveBroadcastContent === 'none' && isoSecs(v.contentDetails.duration) >= MIN_SECONDS)
  .map(v => {
    const auto = classify(v.snippet.title), o = overrides[v.id] || {};
    return { id: v.id, title: o.title || auto.title, part: o.part ?? auto.part, dur: isoSecs(v.contentDetails.duration),
      views: v.statistics.viewCount != null ? +v.statistics.viewCount : null, date: v.snippet.publishedAt,
      members: !!o.members, g: o.g || auto.g, s: o.s || auto.s };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

if (stories.length < old.stories.length * 0.5) throw new Error(`সন্দেহজনক: আগে ${old.stories.length}টা গল্প ছিল, এখন ${stories.length}টা। কিছু পরিবর্তন করা হলো না।`);

const have = new Set(stories.map(s => s.id));
const pls = await pages('playlists', { part: 'snippet,contentDetails', channelId: CHANNEL_ID });
const playlists = [];
for (const p of pls) {
  if ((p.contentDetails?.itemCount || 0) < 2) continue;
  const items = await pages('playlistItems', { part: 'contentDetails', playlistId: p.id });
  const pids = items.map(i => i.contentDetails.videoId).filter(id => have.has(id));
  if (pids.length >= 2) playlists.push({ id: p.id, title: p.snippet.title, ids: pids });
}

const data = {
  generatedAt: new Date().toISOString(), source: 'youtube-api',
  channel: { name: ch.snippet.title, bn: 'শুধু গল্পের জন্য', handle: ch.snippet.customUrl || '@Sudhugolperjonno', id: CHANNEL_ID,
    url: 'https://www.youtube.com/@sudhugolperjonno', subscribers: +ch.statistics.subscriberCount || old.channel?.subscribers || null,
    avatar: ch.snippet.thumbnails?.default?.url || old.channel?.avatar, facebook: 'https://www.facebook.com/Yoursgj' },
  playlists, stories
};
fs.writeFileSync(OUT, JSON.stringify(data));
console.log(`হয়ে গেছে: ${stories.length}টা গল্প, ${playlists.length}টা প্লেলিস্ট।`);
