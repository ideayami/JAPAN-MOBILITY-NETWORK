import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const MODES = ['JR・私鉄','地下鉄','路面電車','路線バス','高速バス','コミュニティバス','デマンド交通','タクシー','船舶・フェリー','航空','シェアサイクル','レンタサイクル','カーシェア','徒歩・自転車'];
const FACILITIES = ['駅','バス停','空港','港湾','タクシー乗り場','駐車場','駐輪場','充電施設','レンタカー','カーシェア','シェアサイクル','道の駅','交通案内所'];

const SOURCES = [
  { name: '国土交通省', url: 'https://www.mlit.go.jp/', note: '交通政策・公共交通の公式情報' },
  { name: '国土地理院', url: 'https://www.gsi.go.jp/', note: '地図・地理情報' },
  { name: '気象庁 防災情報', url: 'https://www.jma.go.jp/bosai/', note: '災害時の公式情報' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '地域統計' },
];

interface Bookmark { title: string; kind: string; note: string }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN MOBILITY NETWORK</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/data">実データ検索</a>
        <a href="#/search">交通情報検索</a>
        <a href="#/facilities">交通施設</a>
        <a href="#/regions">地域別</a>
        <a href="#/bookmarks">お気に入り</a>
        <a href="#/ai">AI移動相談</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN MOBILITY NETWORK — 全国交通・移動情報ネットワーク</p>
    <p>開発・運用は完全無料です。出典・更新日時を表示します。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '運行状況・運賃・所要時間を推測で確定しません。公式情報と利用者投稿を区別し、出典と更新時刻を表示します。古い時刻表・運賃には注意表示を付けます。');
}

function loadBookmarks(): Bookmark[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('japan-mobility-network:bookmarks') ?? '[]') as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function sourceCards(): HTMLElement {
  const grid = el('div', 'card-grid');
  for (const source of SOURCES) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', '取得状況：公式ページへのリンク（自動取得は利用条件確認後に段階実装）'), link);
    grid.append(card);
  }
  return grid;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本全国の移動を、つなぐ'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['実データ検索', '全国の駅10,234件・路線606件・空港108件を検索（国土数値情報）', '#/data'],
    ['交通情報検索', '移動手段・キーワードで検索', '#/search'],
    ['交通施設検索', '駅・バス停・空港・港湾など', '#/facilities'],
    ['地域別交通情報', '47都道府県の交通情報', '#/regions'],
    ['お気に入り', '路線・駅・移動計画を保存（このブラウザ内）', '#/bookmarks'],
    ['AI移動相談', '条件別の移動計画の補助', '#/ai'],
    ['データソース', '公的情報源と利用条件', '#/sources'],
    ['運用方針', '安全対策と無料運用', '#/about'],
  ];
  for (const [title, text, href] of cards) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '開く');
    link.href = href;
    card.append(el('h3', '', title), el('p', '', text), link);
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function categorySearch(title: string, lead: string, items: string[], placeholder: string): void {
  const page = el('section', '');
  page.append(el('h1', '', title), notice(), el('p', '', lead));
  const search = el('input', 'input');
  search.placeholder = placeholder;
  search.setAttribute('aria-label', placeholder);
  const list = el('div', 'card-grid');
  const sources = sourceCards();
  const draw = () => {
    list.replaceChildren();
    const q = search.value.trim();
    for (const item of items.filter((i) => !q || i.includes(q))) {
      const card = el('article', 'card');
      card.append(el('h3', '', item), el('p', '', '路線・時刻表・運賃情報：未取得（公式ページで確認）'),
        el('p', 'meta', '出典・更新日時：未確認。運行情報は公式発表を確認してください。'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する項目がありません。'));
    for (const card of Array.from(sources.children) as HTMLElement[]) {
      card.style.display = !q || (card.textContent ?? '').includes(q) ? '' : 'none';
    }
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list, sources);
  root.replaceChildren(page);
}


// ---- 実データ（国土数値情報） ----
const RAILWAY_CLASS: Record<string, string> = { '11': '普通鉄道JR', '12': '普通鉄道', '13': '鋼索鉄道', '14': '懸垂式鉄道', '15': '跨座式鉄道', '16': '案内軌条式鉄道', '21': '軌道', '22': '懸垂式モノレール', '23': '跨座式モノレール', '24': '案内軌条式', '25': '浮上式' };
const INSTITUTION: Record<string, string> = { '1': 'JRの新幹線', '2': 'JR在来線', '3': '公営鉄道', '4': '民営鉄道', '5': '第三セクター' };
const AIRPORT_TYPE: Record<string, string> = { '1': '拠点空港（会社管理）', '2': '拠点空港（国管理）', '3': '拠点空港（特定地方管理）', '4': '地方管理空港', '5': 'その他の空港', '6': '共用空港' };
const AIRPORT_ADMIN: Record<string, string> = { '1': '国土交通大臣', '2': '防衛大臣', '3': '米軍', '4': '株式会社', '5': '都道府県', '6': '市町村', '7': '運輸大臣', '8': '防衛庁長官', '9': '公団' };
const REGULAR_FLIGHT: Record<string, string> = { '1': 'ジェット定期便あり', '2': 'プロペラ定期便あり', '3': '定期便なし' };

interface StationData { meta: { source: string; license: string; fetched: string; count: number; lineCount: number }; lines: Array<[string, string, string, string]>; rows: Array<[string, number, number, number]> }
interface AirportRow { name: string; pref: string; type: number; status: string; installer: number; manager: number; open: string; close: string; regular: number; runwayLen: string; runwayWid: string; lat: number | null; lon: number | null }
interface AirportData { meta: { source: string; license: string; fetched: string; count: number }; rows: AirportRow[] }

let stationDataPromise: Promise<StationData> | null = null;
let airportDataPromise: Promise<AirportData> | null = null;
function loadStations(): Promise<StationData> {
  stationDataPromise ??= fetch('data/stations.json').then((r) => { if (!r.ok) throw new Error(`stations.json ${r.status}`); return r.json() as Promise<StationData>; });
  return stationDataPromise;
}
function loadAirports(): Promise<AirportData> {
  airportDataPromise ??= fetch('data/airports.json').then((r) => { if (!r.ok) throw new Error(`airports.json ${r.status}`); return r.json() as Promise<AirportData>; });
  return airportDataPromise;
}

function dataAttribution(): HTMLElement {
  const box = el('div', 'card notice');
  box.append(
    el('h3', '', '出典・利用条件・取得日'),
    el('p', '', '駅・路線：『国土数値情報（鉄道データ）』（国土交通省）2025年度版を加工して作成。利用条件：CC BY 4.0。取得日：2026-12-20。駅位置は駅形状（線）の中心点です。'),
    el('p', '', '空港：『国土数値情報（空港データ）』（国土交通省）2021年度版（2021年12月31日時点）を加工して作成。利用条件：国土数値情報利用約款（商用可）。取得日：2026-12-20。運用時間・定期便・滑走路等は2021年時点の値で、現在の運行状況ではありません。最新情報は公式発表を確認してください。'),
    el('p', 'meta', '運行状況・運賃・所要時間はこのデータに含まれません（未取得）。推測で確定せず、公式情報で確認してください。'),
  );
  return box;
}

function mapLink(lat: number | null, lon: number | null): HTMLElement {
  if (lat === null || lon === null) return el('span', '', '未確認');
  const a = el('a', '', '地図');
  a.href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`;
  a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
}

function renderData(): void {
  const page = el('section', '');
  page.append(el('h1', '', '実データ検索（駅・路線・空港）'), notice(),
    el('p', '', '国土交通省「国土数値情報」の公開データを組み込んだ検索です。駅名・路線名・運営会社・空港名・都道府県で絞り込めます。'));
  const controls = el('div', 'row');
  const category = el('select', 'input inline-input');
  category.setAttribute('aria-label', 'データの種類');
  for (const [v, label] of [['station', '駅'], ['line', '路線'], ['airport', '空港・飛行場']] as const) {
    const o = el('option', '', label); o.value = v; category.append(o);
  }
  const keyword = el('input', 'input');
  keyword.placeholder = 'キーワード（駅名・路線名・会社名・空港名）';
  keyword.setAttribute('aria-label', 'キーワード');
  const subFilter = el('select', 'input inline-input');
  subFilter.setAttribute('aria-label', '絞り込み');
  const typeFilter = el('select', 'input inline-input');
  typeFilter.setAttribute('aria-label', '種別で絞り込み');
  controls.append(category, keyword, subFilter, typeFilter);
  const status = el('p', 'meta', 'データを読み込んでいます…');
  const tableWrap = el('div', 'table-wrap');
  const moreBtn = el('button', 'button secondary', 'さらに表示');
  moreBtn.type = 'button';
  page.append(controls, status, tableWrap, moreBtn, dataAttribution());
  root.replaceChildren(page);

  let stations: StationData | null = null;
  let airports: AirportData | null = null;
  let limit = 200;

  const fillSelect = (sel: HTMLSelectElement, allLabel: string, values: string[]) => {
    const prev = sel.value;
    sel.replaceChildren();
    const all = el('option', '', allLabel); all.value = ''; sel.append(all);
    for (const v of values) { const o = el('option', '', v); o.value = v; sel.append(o); }
    sel.value = values.includes(prev) ? prev : '';
  };

  const setupFilters = () => {
    if (category.value === 'airport') {
      fillSelect(subFilter, '都道府県：すべて', airports ? [...new Set(airports.rows.map((r) => r.pref))] : []);
      fillSelect(typeFilter, '空港種別：すべて', Object.values(AIRPORT_TYPE));
    } else {
      fillSelect(subFilter, '運営会社：すべて', stations ? [...new Set(stations.lines.map((l) => l[1]))].sort() : []);
      fillSelect(typeFilter, '鉄道区分：すべて', Object.values(RAILWAY_CLASS));
    }
  };

  const drawTable = (headers: string[], rows: Array<Array<string | HTMLElement>>) => {
    const table = el('table', 'data-table');
    const thead = el('thead'); const htr = el('tr');
    for (const h of headers) htr.append(el('th', '', h));
    thead.append(htr);
    const tbody = el('tbody');
    for (const row of rows.slice(0, limit)) {
      const tr = el('tr');
      for (const cell of row) {
        const td = el('td');
        if (typeof cell === 'string') td.textContent = cell; else td.append(cell);
        tr.append(td);
      }
      tbody.append(tr);
    }
    table.append(thead, tbody);
    tableWrap.replaceChildren(table);
    moreBtn.style.display = rows.length > limit ? '' : 'none';
    moreBtn.textContent = `さらに表示（残り${(rows.length - limit).toLocaleString()}件）`;
  };

  const draw = () => {
    const q = keyword.value.trim();
    if (category.value === 'airport') {
      if (!airports) return;
      const rows = airports.rows.filter((r) =>
        (!q || r.name.includes(q) || r.pref.includes(q)) &&
        (!subFilter.value || r.pref === subFilter.value) &&
        (!typeFilter.value || AIRPORT_TYPE[String(r.type)] === typeFilter.value));
      status.textContent = `空港・飛行場 ${rows.length.toLocaleString()}件（全${airports.meta.count.toLocaleString()}件中）／出典：${airports.meta.source}／取得日：${airports.meta.fetched}`;
      drawTable(['空港名', '都道府県', '種別', '供用状況', '設置者', '管理者', '運用時間（2021年時点）', '定期便（2021年時点）', '滑走路（長さ×幅 m）', '位置'],
        rows.map((r) => [r.name, r.pref, AIRPORT_TYPE[String(r.type)] ?? '未確認', r.status,
          AIRPORT_ADMIN[String(r.installer)] ?? '未確認', AIRPORT_ADMIN[String(r.manager)] ?? '未確認',
          r.open && r.close ? `${r.open.slice(0, 2)}:${r.open.slice(2)}–${r.close.slice(0, 2)}:${r.close.slice(2)}` : '未確認',
          REGULAR_FLIGHT[String(r.regular)] ?? '未確認',
          r.runwayLen ? `${Number(r.runwayLen).toLocaleString()}×${r.runwayWid}` : '未確認',
          mapLink(r.lat, r.lon)]));
    } else if (category.value === 'line') {
      if (!stations) return;
      const counts = new Map<number, number>();
      for (const r of stations.rows) counts.set(r[1], (counts.get(r[1]) ?? 0) + 1);
      const rows = stations.lines.map((l, i) => ({ l, n: counts.get(i) ?? 0 })).filter(({ l }) =>
        (!q || l[0].includes(q) || l[1].includes(q)) &&
        (!subFilter.value || l[1] === subFilter.value) &&
        (!typeFilter.value || RAILWAY_CLASS[l[2]] === typeFilter.value))
        .sort((a, b) => b.n - a.n);
      status.textContent = `路線 ${rows.length.toLocaleString()}件（全${stations.meta.lineCount.toLocaleString()}件中）／出典：${stations.meta.source}／取得日：${stations.meta.fetched}`;
      drawTable(['路線名', '運営会社', '鉄道区分', '事業者種別', '駅数（このデータ内）'],
        rows.map(({ l, n }) => [l[0], l[1], RAILWAY_CLASS[l[2]] ?? '未確認', INSTITUTION[l[3]] ?? '未確認', n.toLocaleString()]));
    } else {
      if (!stations) return;
      const rows = stations.rows.filter((r) => {
        const l = stations!.lines[r[1]]!;
        return (!q || r[0].includes(q) || l[0].includes(q) || l[1].includes(q)) &&
          (!subFilter.value || l[1] === subFilter.value) &&
          (!typeFilter.value || RAILWAY_CLASS[l[2]] === typeFilter.value);
      });
      status.textContent = `駅 ${rows.length.toLocaleString()}件（全${stations.meta.count.toLocaleString()}件中）／出典：${stations.meta.source}／取得日：${stations.meta.fetched}`;
      drawTable(['駅名', '路線名', '運営会社', '鉄道区分', '事業者種別', '緯度・経度', '位置'],
        rows.map((r) => { const l = stations!.lines[r[1]]!; return [r[0], l[0], l[1], RAILWAY_CLASS[l[2]] ?? '未確認', INSTITUTION[l[3]] ?? '未確認', `${r[2]}, ${r[3]}`, mapLink(r[2], r[3])]; }));
    }
  };

  category.addEventListener('change', () => { limit = 200; setupFilters(); draw(); });
  keyword.addEventListener('input', () => { limit = 200; draw(); });
  subFilter.addEventListener('change', () => { limit = 200; draw(); });
  typeFilter.addEventListener('change', () => { limit = 200; draw(); });
  moreBtn.addEventListener('click', () => { limit += 200; draw(); });

  Promise.all([loadStations(), loadAirports()]).then(([st, ap]) => {
    stations = st; airports = ap;
    setupFilters(); draw();
  }).catch((e: unknown) => {
    status.textContent = `データの読み込みに失敗しました（未取得）：${e instanceof Error ? e.message : String(e)}`;
  });
}

function renderSearch(): void {
  categorySearch('全国交通情報検索', '公的データの自動取得は利用条件確認後に段階実装します。データが不足する比較項目は未確認と表示します。', MODES, '移動手段で検索（例：バス）');
}

function renderFacilities(): void {
  categorySearch('交通施設検索', 'バリアフリー設備は公式情報で確認できた場合に表示します。', FACILITIES, '施設の種類で検索（例：駅）');
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別交通情報'), notice(),
    el('p', '', '地方の交通空白地域や地域公共交通の維持・改善を重視します。交通利便性の指標は算出方法と更新日を公開し、地域の優劣を断定しません。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    for (const pref of PREFECTURES.filter((p) => p.includes(search.value.trim()))) {
      const card = el('article', 'card');
      card.append(el('h3', '', pref), el('p', '', '鉄道・バス・地域交通情報：未取得（公式ページで確認）'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list);
  root.replaceChildren(page);
}

function renderBookmarks(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'お気に入り・移動計画'), notice(),
    el('p', '', 'お気に入りはこのブラウザ内にのみ保存されます。個人の移動履歴や現在地は保存しません。'));
  const key = 'japan-mobility-network:bookmarks';
  let items = loadBookmarks();
  const card = el('div', 'card');
  const draw = () => {
    card.replaceChildren();
    if (!items.length) card.append(el('p', '', 'お気に入りはまだありません。'));
    for (const item of items) {
      const row = el('div', 'row task-row');
      const del = el('button', 'button secondary', '削除');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
        items = items.filter((x) => x !== item);
        localStorage.setItem(key, JSON.stringify(items));
        draw();
      });
      row.append(el('span', '', `${item.title}／種類：${item.kind}／メモ：${item.note || '未入力'}`), del);
      card.append(row);
    }
  };
  draw();
  const form = el('form', 'form');
  const title = el('input', 'input'); title.required = true; title.placeholder = '路線・駅・バス停の名称';
  const kind = el('select', 'input');
  for (const k of ['路線', '駅', 'バス停', '移動計画', 'その他']) {
    const opt = el('option', '', k); opt.value = k; kind.append(opt);
  }
  const note = el('input', 'input'); note.placeholder = 'メモ・公式URL';
  const add = el('button', 'button', '保存する'); add.type = 'submit';
  form.append(title, kind, note, add);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    items.unshift({ title: title.value.trim(), kind: kind.value, note: note.value.trim() });
    localStorage.setItem(key, JSON.stringify(items));
    draw();
    form.reset();
  });
  page.append(card, form);
  root.replaceChildren(page);
}

function renderAi(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'AI移動相談'), notice(),
    el('p', '', 'AIは取得できたデータだけを使い、運行状況・料金・所要時間を推測で確定しません。AIの案内を公式な運行保証・安全保証として扱いません。'));
  const form = el('form', 'form');
  const input = el('input', 'input');
  input.required = true;
  input.placeholder = '移動の相談を入力（例：車いすで移動しやすい経路を探したい）';
  input.setAttribute('aria-label', '移動の相談');
  const button = el('button', 'button', '案内文を作成'); button.type = 'submit';
  const result = el('div', 'card');
  result.append(el('p', '', '相談を入力すると、確認項目の整理と、ブラウザ版AIへ貼り付けるための指示文を作成します。'));
  form.append(input, button);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const q = input.value.trim();
    result.replaceChildren(
      el('h3', '', '確認項目の整理（AI参考・未確認）'),
      el('p', '', `相談内容：${q}`),
      el('p', '', '確認すること：出発地・到着地、出発日時、運賃、所要時間、乗換回数、徒歩距離、バリアフリー条件、予約の必要性、公式運行情報の更新時刻。'),
      el('p', 'meta', '以下の指示文をブラウザ版AIに貼り付けると、移動計画の整理補助に使えます。運行状況や運賃を推測で確定させないでください。'),
      el('p', '', `次の移動相談について、確認項目と選択肢の整理だけを行ってください。運行状況・運賃・所要時間を推測で確定せず、公式情報で確認すべき点を明示してください。相談：${q}`),
    );
  });
  page.append(form, result);
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', '国土交通省、国土数値情報、国土地理院、自治体オープンデータなどを優先して調査します。GTFS等の形式が公開されていても自由に再配布できるとは限らないため、利用規約とライセンスを確認してから利用します。'),
    sourceCards(), dataAttribution());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージは禁止し、無料枠を超えた場合は処理を停止します。'),
    el('p', '', '個人の移動履歴は必要最小限にし、現在地を無断取得しません。災害時は公式情報を優先し、確認できない情報は未確認と表示します。'),
    el('p', '', '交通事業者の予約・決済機能は、契約や法的条件を確認するまで実装しません。'));
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/data')) renderData();
  else if (hash.startsWith('#/search')) renderSearch();
  else if (hash.startsWith('#/facilities')) renderFacilities();
  else if (hash.startsWith('#/regions')) renderRegions();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/ai')) renderAi();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
