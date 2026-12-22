import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];

interface CategoryInfo { name: string; overview: string; confirmed: string; sourceName: string; sourceUrl: string }
const RAIL_BUREAU = { sourceName: '国土交通省 鉄道局', sourceUrl: 'http://www.mlit.go.jp/about/file000079.html' };
const PLATEAU_RAIL = { sourceName: '国土交通省 PLATEAU「交通（鉄道）モデル」', sourceUrl: 'https://www.mlit.go.jp/plateaudocument/toc4/toc4_04/' };
const KYUSHU_TRANSPORT = { sourceName: '国土交通省 九州運輸局「交通空白」解消に向けた九州管内取組事例集', sourceUrl: 'https://wwwtb.mlit.go.jp/kyushu/content/000352779.pdf' };
const AIRPORT_LIST = { sourceName: '国土交通省 航空局「空港一覧」', sourceUrl: 'https://www.mlit.go.jp/koku/15_bf_000310.html' };
const SHARE_CYCLE = { sourceName: '国土交通省 都市局「公共交通とシェアサイクル」（令和6年3月）', sourceUrl: 'https://www.mlit.go.jp/toshi/content/001736789.pdf' };
const CAR_SHARE = { sourceName: '国土交通省 関東地方整備局「路上カーシェアステーション設置のための東京版ガイドライン」', sourceUrl: 'https://www.ktr.mlit.go.jp/ktr_content/content/000955646.pdf' };
const BICYCLE = { sourceName: '国土交通省 GOOD CYCLE JAPAN「自転車利用環境について」', sourceUrl: 'https://www.mlit.go.jp/road/bicycleuse/good-cycle-japan/plan/action1/' };
const MICHI = { sourceName: '国土交通省 近畿地方整備局「道の駅とは」', sourceUrl: 'https://www.kkr.mlit.go.jp/road/michi_no_eki/about.html' };
const TAXI = { sourceName: '国土交通省 九州運輸局「タクシー事業を始めるには」', sourceUrl: 'https://wwwtb.mlit.go.jp/kyushu/gyoumu/jidousya_k/file13b.htm' };

const MODES: CategoryInfo[] = [
  { name: 'JR・私鉄', overview: '専用の通路にレールを敷き、車両を運行する鉄道です。', confirmed: '国土交通省鉄道局は、鉄道の高速化、都市鉄道の整備、駅の乗換え利便向上とバリアフリー化を施策として示しています。本サイトの実データ検索には駅10,234件・路線606件（国土数値情報・鉄道データ2025年度版）を掲載しています。', ...RAIL_BUREAU },
  { name: '地下鉄', overview: '主に地下を走る高速鉄道で、都市内の大量輸送を担います。', confirmed: '国土交通省の鉄道モデルでは、地下鉄は地方公共団体及び東京地下鉄（株）等が管理する地下高速鉄道と定義されています。鉄道局は都市鉄道整備の中で地下鉄やLRTの整備を進めるとしています。', ...PLATEAU_RAIL },
  { name: '路面電車', overview: '道路上に線路を敷設し、路面上から直接乗り降りできる車両が運行される鉄道です。', confirmed: '国土交通省の鉄道モデルに上記の定義が示されています。鉄道局はLRT（新世代路面電車）の整備を都市鉄道施策の一つに挙げています。', ...PLATEAU_RAIL },
  { name: '路線バス', overview: '路線やバス停、運行時刻を定めて定時・定路線で運行するバスです。', confirmed: '九州運輸局の事例集では、通勤・通学・通院など地域住民の生活に欠かせない公共交通機関と位置付けられています。本サイトの実データ検索にはバス停留所278,515件・事業者1,445件（国土数値情報・バス停留所データ2022年度版、概ね2022年8月時点）を都道府県別に掲載しています。', ...KYUSHU_TRANSPORT },
  { name: '高速バス', overview: '長距離を、停車する停留所を限定して運行する乗合バスです。', confirmed: '国土交通省の通達では、高速乗合バスは「専ら一の市町村（特別区を含む。）の区域を超え、かつ、その長さが概ね50キロメートル以上の路線において、停車する停留所を限定して運行する」ものと説明されています。', sourceName: '国土交通省「高速乗合バスの管理の受委託について」', sourceUrl: 'https://www.mlit.go.jp/jidosha/content/001493681.pdf' },
  { name: 'コミュニティバス', overview: '路線バスで対応しきれないニーズに応えるため、市町村が主体的に計画するバスです。', confirmed: '九州運輸局の事例集では、市町村が主体的に運行内容を設計・計画し、交通事業者に運行を委託して定時・定路線で運行するバスと説明されています。', ...KYUSHU_TRANSPORT },
  { name: 'デマンド交通', overview: '予約に応じて経路やダイヤを決めて運行する、予約型の乗合交通です。', confirmed: '九州運輸局の事例集では、乗合タクシー・デマンドバスは定時・定路線型からデマンド型（予約に応じて運行）まで多様な形態があり、予約を受けてAIでルートを決定する「AIデマンド交通」もあると説明されています。', ...KYUSHU_TRANSPORT },
  { name: 'タクシー', overview: 'ドアツードアできめ細かいサービスを提供する公共交通機関です。', confirmed: '道路運送法では「一般乗用旅客自動車運送事業」といい、一個の契約により乗車定員10人以下の自動車を貸し切って旅客を運送する事業と規定されています。事業には地方運輸局長の許可が必要です。', ...TAXI },
  { name: '船舶・フェリー', overview: '定期航路で旅客を運ぶ旅客船・フェリーです。離島や海峡を結ぶ路線が全国にあります。', confirmed: '国土交通省は、定期航路でホームページのある旅客船・フェリー事業者を地域別に一覧化しています。事業者所在地別に分けているため、出発港だけでなく到着港の都道府県の情報も確認するよう案内されています。', sourceName: '国土交通省 海事「旅客船・フェリー事業者の運航情報」', sourceUrl: 'https://www.mlit.go.jp/maritime/bosai_shipslink.html' },
  { name: '航空', overview: '空港を拠点に航空機で旅客を運ぶ交通手段です。', confirmed: '国土交通省航空局の空港一覧（令和8年9月1日現在）では、拠点空港28、地方管理空港54、その他の空港7、共用空港8と分類されています。本サイトの実データ検索には空港・飛行場108件（国土数値情報・空港データ2021年度版）を掲載しています。', ...AIRPORT_LIST },
  { name: 'シェアサイクル', overview: '自転車を共同利用する交通システムで、拠点（ポート）で借りて別のポートで返却できます。', confirmed: '国土交通省の調査では、シェアサイクルの本格導入都市数は令和4年度末時点で305都市とされています。駅やバス停付近へのポート配置や、MaaSアプリとの連携も進められています。', ...SHARE_CYCLE },
  { name: 'レンタサイクル', overview: '自転車を賃貸して利用するサービスで、観光地や駅周辺などで提供されています。', confirmed: '国土交通省は「コミュニティサイクル」「レンタサイクル」等の名称で自転車を賃貸する事業の用に供されている自転車駐車場について、シェアサイクルポートと同様に自転車駐車場の一形態として扱う考え方を示しています。', ...SHARE_CYCLE },
  { name: 'カーシェア', overview: '1台の自動車を複数の利用者（会員）が共同で利用する自動車の利用形態です。', confirmed: '国土交通省関東地方整備局のガイドラインに上記の定義が示され、駅やバス停など公共交通の結節点へのステーション配置により、公共交通を補完する交通手段としての価値が高まるとされています。', ...CAR_SHARE },
  { name: '徒歩・自転車', overview: '近距離移動の基本となる手段で、公共交通との組み合わせでも重要です。', confirmed: '国土交通省は、自転車利用者が安全で快適に利用でき、歩行者を中心としたすべての道路利用者と共存できるよう、自転車通行空間や自転車駐車場など良好な自転車利用環境の実現を目指すとしています。', ...BICYCLE },
];
const FACILITIES: CategoryInfo[] = [
  { name: '駅', overview: '鉄道の乗降と、バス・自転車など他手段への乗換えの結節点です。', confirmed: '本サイトの実データ検索には駅10,234件・路線606件（国土数値情報・鉄道データ2025年度版）を掲載しています。国土交通省鉄道局は、駅の乗換え利便向上（シームレス化）とエレベーター・エスカレーター等のバリアフリー化への支援を示しています。', ...RAIL_BUREAU },
  { name: 'バス停', overview: '路線バス・コミュニティバスの乗降場所です。', confirmed: '国土数値情報「バス停留所データ」2022年度版は、全国のバス停留所の位置・名称・区分（民間路線バス、公営路線バス、コミュニティバス）・事業者名・バス系統を整備したもので、利用条件はCC BY 4.0です。デマンドバスは整備対象から除外されています。本サイトの実データ検索には全278,515件（事業者1,445件）を都道府県別に掲載しています（概ね2022年8月時点。現在の運行状況ではありません）。', sourceName: '国土交通省 国土数値情報「バス停留所データ」', sourceUrl: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P11-2022.html' },
  { name: '空港', overview: '航空機の離着陸と旅客の乗降を行う施設です。', confirmed: '国土交通省航空局の空港一覧では拠点空港・地方管理空港・その他の空港・共用空港に分類されています。本サイトの実データ検索には空港・飛行場108件（国土数値情報・空港データ2021年度版、運用時間・定期便・滑走路等は2021年時点）を掲載しています。', ...AIRPORT_LIST },
  { name: '港湾', overview: '船舶の発着と旅客・貨物の取扱いを行う施設です。', confirmed: '港湾法により、港湾管理者となることができるのは地方公共団体等に限定されています。港湾は国際戦略港湾・国際拠点港湾・重要港湾・地方港湾に区分されます。本サイトの実データ検索にはフェリーターミナル802件（OpenStreetMap、ODbL、取得日2026-12-21。利用者投稿ベースで公式の港湾一覧ではありません）を掲載しています。', sourceName: '国土交通省 九州地方整備局 港湾空港部「海とみなとの相談窓口」', sourceUrl: 'https://www.pa.qsr.mlit.go.jp/qa/index.html' },
  { name: 'タクシー乗り場', overview: 'タクシーに乗車するための待機・乗車場所です。駅や空港など交通結節点に設けられることがあります。', confirmed: 'タクシー事業は道路運送法の「一般乗用旅客自動車運送事業」で、乗車定員10人以下の自動車を貸し切って旅客を運送する事業です。乗り場の位置や利用方法は施設・地域ごとに異なるため、各施設や事業者の公式案内で確認してください。', ...TAXI },
  { name: '駐車場', overview: '自動車を駐車するための施設で、路上駐車場と路外駐車場に区分されます。', confirmed: '駐車場法では、路上駐車場は駐車場整備地区内の道路の路面に区画を限って設置される施設、路外駐車場は道路の路面外に設置される施設と定義されています。面積500平方メートル以上の路外駐車場には構造・設備の技術的基準が適用されます。', sourceName: 'e-Gov法令検索「駐車場法」', sourceUrl: 'https://laws.e-gov.go.jp/law/332AC0000000106?occasion_date=20241118' },
  { name: '駐輪場', overview: '自転車を駐車するための施設（自転車駐車場）です。', confirmed: '国土交通省は、多様な自転車や地域の駐輪ニーズに応じた自転車駐車場の整備を推進し、鉄道駅等の周辺など自転車と公共交通の結節点における整備や利用率向上に向けた取組を示しています。', ...BICYCLE },
  { name: '充電施設', overview: '電気自動車（EV）やプラグインハイブリッド自動車（PHEV）に充電する設備です。', confirmed: '経済産業省の資料では、充電は自宅等での「基礎充電」、高速道路SA/PA・道の駅・コンビニなどでの「経路充電」、商業施設・宿泊施設などでの「目的地充電」に分けられ、急速充電器と普通充電器を組み合わせた整備が重要とされています。', sourceName: '経済産業省自動車課「充電インフラの普及に向けた取組について」', sourceUrl: 'https://www8.cao.go.jp/kisei-kaikaku/kisei/conference/energy/20221111/221111energy13.pdf' },
  { name: 'レンタカー', overview: '自家用自動車を有償で貸し渡すサービスです。', confirmed: '自家用自動車を業として有償で貸し渡す（レンタカー事業を行う）には、国土交通大臣の許可が必要です。法令上の正式な用語は「自家用自動車有償貸渡業」です。', sourceName: '国土交通省 中部運輸局「レンタカー事業」', sourceUrl: 'https://wwwtb.mlit.go.jp/chubu/jikou/rentacar/index.html' },
  { name: 'カーシェア', overview: '会員が共同利用する自動車の貸出・返却を行うステーションです。', confirmed: '国土交通省関東地方整備局のガイドラインでは、カーシェアリングは1台の自動車を複数の利用者（会員）が共同で利用する形態、ステーションはその貸出・返却を行う場所と定義されています。', ...CAR_SHARE },
  { name: 'シェアサイクル', overview: 'シェアサイクルの自転車を貸出・返却する拠点（ポート）です。', confirmed: '国土交通省の資料では、シェアサイクルは公共性を有する交通手段と位置付けられ、駅やバス停付近に計画的にサイクルポートを配置することを地域公共交通計画に位置付ける動きが紹介されています。', ...SHARE_CYCLE },
  { name: '道の駅', overview: '休憩機能・情報発信機能・地域連携機能を併せ持つ休憩施設です。', confirmed: '国土交通省近畿地方整備局の説明では、24時間利用可能な駐車場やトイレ、道路情報や地域情報を提供する案内・サービス施設などが備えられ、原則として案内人がいて道路や地域の情報を提供するとされています。', ...MICHI },
  { name: '交通案内所', overview: '道路・地域・交通に関する情報を案内する窓口です。道の駅や駅などに設けられることがあります。', confirmed: '道の駅の案内・サービス施設については、原則として案内人がいて道路や地域の情報を提供するものと国土交通省が説明しています。案内所ごとの営業時間や対応内容は施設ごとに異なるため、各施設の公式案内で確認してください。', ...MICHI },
];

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
        <a href="#/analysis">分析・比較</a>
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
    ['実データ検索', '全国の駅10,234件・路線606件・空港108件・バス停278,515件・フェリーターミナル802件を検索。空港・港の最寄り駅（直線距離）や路線の駅一覧、お気に入り追加もできます', '#/data'],
    ['交通情報検索', '移動手段・キーワードで検索', '#/search'],
    ['交通施設検索', '駅・バス停・空港・港湾など', '#/facilities'],
    ['地域別交通情報', '47都道府県の交通情報', '#/regions'],
    ['分析・比較', '都道府県別のバス停・空港件数の分析と交通手段の比較（件数だけで利便性は断定しません）', '#/analysis'],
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

function categorySearch(title: string, lead: string, items: CategoryInfo[], placeholder: string): void {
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
    for (const item of items.filter((i) => !q || `${i.name}${i.overview}${i.confirmed}`.includes(q))) {
      const card = el('article', 'card');
      const link = el('a', 'button secondary', '公式ページを開く');
      link.href = item.sourceUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
      card.append(el('h3', '', item.name),
        el('p', '', `概要：${item.overview}`),
        el('p', '', `確認した内容：${item.confirmed}`),
        el('p', 'meta', `出典：${item.sourceName}（${item.sourceUrl}）／確認日：2026-12-20／確認状態：公式情報で確認`),
        link);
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

const BUS_TYPE: Record<string, string> = { '1': '路線バス（民間）', '2': '路線バス（公営）', '3': 'コミュニティバス', '5': 'その他' };
interface BusIndex { meta: { source: string; license: string; fetched: string; count: number; operatorCount: number }; prefs: Array<{ code: string; pref: string; count: number; operators: number }> }
interface PortData { meta: { source: string; license: string; fetched: string; count: number }; rows: Array<[string, string, number, number]> }
interface BusData { meta: { source: string; license: string; fetched: string; pref: string; count: number }; operators: string[]; routes: string[]; rows: Array<[string, number, number[], string, number, number]> }

let stationDataPromise: Promise<StationData> | null = null;
let airportDataPromise: Promise<AirportData> | null = null;
let portDataPromise: Promise<PortData> | null = null;
function loadPorts(): Promise<PortData> {
  portDataPromise ??= fetch('data/ports.json').then((r) => { if (!r.ok) throw new Error(`ports.json ${r.status}`); return r.json() as Promise<PortData>; });
  return portDataPromise;
}
function loadStations(): Promise<StationData> {
  stationDataPromise ??= fetch('data/stations.json').then((r) => { if (!r.ok) throw new Error(`stations.json ${r.status}`); return r.json() as Promise<StationData>; });
  return stationDataPromise;
}
let busIndexPromise: Promise<BusIndex> | null = null;
const busDataCache = new Map<string, Promise<BusData>>();
function loadBusIndex(): Promise<BusIndex> {
  busIndexPromise ??= fetch('data/bus-index.json').then((r) => { if (!r.ok) throw new Error(`bus-index.json ${r.status}`); return r.json() as Promise<BusIndex>; });
  return busIndexPromise;
}
function loadBus(code: string): Promise<BusData> {
  let cached = busDataCache.get(code);
  if (!cached) {
    cached = fetch(`data/bus/${code}.json`).then((r) => { if (!r.ok) throw new Error(`bus/${code}.json ${r.status}`); return r.json() as Promise<BusData>; });
    busDataCache.set(code, cached);
  }
  return cached;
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
    el('p', '', 'バス停：『国土数値情報（バス停留所データ）』（国土交通省）2022年度版（概ね2022年8月時点）を加工して作成。利用条件：CC BY 4.0。取得日：2026-12-20。全278,515件・事業者1,445件を都道府県別に掲載しています。デマンドバスは整備対象外で、停留所・系統・事業者は2022年時点の値です。現在の運行状況・時刻表・運賃ではありません。'),
    el('p', '', 'フェリーターミナル：OpenStreetMap（amenity=ferry_terminal、名称のある地点のみ、国外地点と数字のみの名称を除外）を加工して作成。利用条件：ODbL。取得日：2026-12-21。全802件。利用者投稿ベースの地図情報で、公式の港湾一覧ではありません。運航状況・航路・時刻表・運賃ではありません。'),
    el('p', 'meta', '運行状況・運賃・所要時間はこのデータに含まれていません。推測で確定せず、公式情報で確認してください。'),
  );
  return box;
}

function mapLink(lat: number | null, lon: number | null): HTMLElement {
  if (lat === null || lon === null) return el('span', '', '未確認');
  const a = el('a', '', '地図');
  a.href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`;
  a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.dataset.export = a.href;
  return a;
}

// 座標から直線距離（km）を算出する。徒歩経路・所要時間・乗換可否ではない。
function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}
const nearestStationCache = new Map<string, string>();
function nearestStationText(lat: number | null, lon: number | null, stations: StationData | null): string {
  if (lat === null || lon === null || !stations) return '未確認';
  const key = `${lat},${lon}`;
  const cached = nearestStationCache.get(key);
  if (cached) return cached;
  let best: { name: string; line: string; km: number } | null = null;
  for (const r of stations.rows) {
    const km = distanceKm(lat, lon, r[2], r[3]);
    if (!best || km < best.km) best = { name: r[0], line: stations.lines[r[1]]?.[0] ?? '未確認', km };
  }
  const text = best ? `${best.name}（${best.line}／直線約${best.km < 1 ? `${Math.round(best.km * 1000)}m` : `${best.km.toFixed(1)}km`}）` : '未確認';
  nearestStationCache.set(key, text);
  return text;
}

let bookmarkKeyCache: Set<string> | null = null;
function bookmarkKeys(): Set<string> {
  bookmarkKeyCache ??= new Set(loadBookmarks().map((b) => `${b.kind}|${b.title}`));
  return bookmarkKeyCache;
}
function bookmarkButton(title: string, kind: string, note: string): HTMLButtonElement {
  const btn = el('button', 'button secondary', bookmarkKeys().has(`${kind}|${title}`) ? 'お気に入り済み' : 'お気に入りに追加');
  btn.type = 'button';
  btn.dataset.export = '';
  btn.dataset.bookmarkTitle = title;
  btn.dataset.bookmarkKind = kind;
  btn.dataset.bookmarkNote = note;
  return btn;
}
function actionCell(...nodes: HTMLElement[]): HTMLSpanElement {
  const span = el('span', 'row');
  span.dataset.export = '';
  span.append(...nodes);
  return span;
}

function renderData(): void {
  const page = el('section', '');
  page.append(el('h1', '', '実データ検索（駅・路線・空港・バス停・フェリーターミナル）'), notice(),
    el('p', '', '国土交通省「国土数値情報」の公開データを組み込んだ検索です。駅名・路線名・運営会社・空港名・バス停名・事業者名・都道府県で絞り込めます。バス停は都道府県を選ぶとその県のデータだけを読み込みます。空港・フェリーターミナルの「最寄り駅」は座標から直線距離で算出した参考表示で、徒歩経路・所要時間・乗換可否は未確認です。路線の「駅一覧」からその路線の駅だけに絞り込め、各行からお気に入り（このブラウザ内）へ追加できます。'));
  const controls = el('div', 'row');
  const category = el('select', 'input inline-input');
  category.setAttribute('aria-label', 'データの種類');
  for (const [v, label] of [['station', '駅'], ['line', '路線'], ['airport', '空港・飛行場'], ['bus', 'バス停留所'], ['port', 'フェリーターミナル']] as const) {
    const o = el('option', '', label); o.value = v; category.append(o);
  }
  const keyword = el('input', 'input');
  keyword.placeholder = 'キーワード（駅名・路線名・会社名・空港名・バス停名・系統名・港名）';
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
  const csvBtn = el('button', 'button secondary', '表示中の検索結果をCSVで保存');
  csvBtn.type = 'button';
  let lastExport: { headers: string[]; rows: string[][] } = { headers: [], rows: [] };
  csvBtn.addEventListener('click', () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      '# JAPAN MOBILITY NETWORK 実データ検索の書き出し',
      `# ${status.textContent ?? ''}`,
      '# 運行状況・運賃・所要時間は含まれていません。出典と取得日はサイトの出典表示を確認してください。',
      lastExport.headers.map(esc).join(','),
      ...lastExport.rows.map((r) => r.map(esc).join(',')),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = el('a'); a.href = URL.createObjectURL(blob);
    a.download = `mobility-${category.value}.csv`; a.click();
    URL.revokeObjectURL(a.href);
  });
  const clearLineBtn = el('button', 'button secondary', '路線の絞り込みを解除');
  clearLineBtn.type = 'button';
  clearLineBtn.style.display = 'none';
  const btnRow = el('div', 'row'); btnRow.append(moreBtn, csvBtn, clearLineBtn);
  page.append(controls, status, tableWrap, btnRow, dataAttribution());
  root.replaceChildren(page);

  let stations: StationData | null = null;
  let airports: AirportData | null = null;
  let busIndex: BusIndex | null = null;
  let ports: PortData | null = null;
  let bus: BusData | null = null;
  let busCode = '';
  let limit = 200;
  let exactLineIndex: number | null = null;

  const fillSelect = (sel: HTMLSelectElement, allLabel: string, values: string[]) => {
    const prev = sel.value;
    sel.replaceChildren();
    const all = el('option', '', allLabel); all.value = ''; sel.append(all);
    for (const v of values) { const o = el('option', '', v); o.value = v; sel.append(o); }
    sel.value = values.includes(prev) ? prev : '';
  };

  const setupFilters = () => {
    if (category.value === 'bus') {
      fillSelect(subFilter, '都道府県を選択', busIndex ? busIndex.prefs.map((x) => `${x.pref}（${x.count.toLocaleString()}件）`) : []);
      fillSelect(typeFilter, 'バス区分：すべて', Object.values(BUS_TYPE));
    } else if (category.value === 'port') {
      fillSelect(subFilter, '運営者：すべて', ports ? [...new Set(ports.rows.map((r) => r[1]).filter(Boolean))].sort() : []);
      fillSelect(typeFilter, '種別：フェリーターミナル', []);
    } else if (category.value === 'airport') {
      fillSelect(subFilter, '都道府県：すべて', airports ? [...new Set(airports.rows.map((r) => r.pref))] : []);
      fillSelect(typeFilter, '空港種別：すべて', Object.values(AIRPORT_TYPE));
    } else {
      fillSelect(subFilter, '運営会社：すべて', stations ? [...new Set(stations.lines.map((l) => l[1]))].sort() : []);
      fillSelect(typeFilter, '鉄道区分：すべて', Object.values(RAILWAY_CLASS));
    }
  };

  const drawTable = (headers: string[], rows: Array<Array<string | HTMLElement>>) => {
    lastExport = { headers, rows: rows.map((r) => r.map((c) => typeof c === 'string' ? c : (c.dataset.export ?? c.textContent ?? ''))) };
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
    if (category.value === 'bus') {
      if (!busIndex) return;
      const sel = busIndex.prefs.find((x) => `${x.pref}（${x.count.toLocaleString()}件）` === subFilter.value);
      if (!sel) {
        status.textContent = `バス停留所 全${busIndex.meta.count.toLocaleString()}件・事業者${busIndex.meta.operatorCount.toLocaleString()}件（${busIndex.meta.source}／取得日：${busIndex.meta.fetched}）。都道府県を選択してください。`;
        drawTable(['都道府県', 'バス停留所数', '事業者数'], busIndex.prefs.map((x) => [x.pref, x.count.toLocaleString(), x.operators.toLocaleString()]));
        return;
      }
      if (busCode !== sel.code) {
        busCode = sel.code; bus = null;
        status.textContent = `${sel.pref}のバス停データを読み込んでいます…`;
        loadBus(sel.code).then((d) => { if (busCode === sel.code) { bus = d; draw(); } })
          .catch((e: unknown) => { status.textContent = `データの読み込みに失敗しました（未取得）：${e instanceof Error ? e.message : String(e)}`; });
        return;
      }
      if (!bus) return;
      const rows = bus.rows.filter((r) => {
        const op = bus!.operators[r[1]] ?? '';
        const routeNames = r[2].map((i) => bus!.routes[i] ?? '');
        return (!q || r[0].includes(q) || op.includes(q) || routeNames.some((n) => n.includes(q))) &&
          (!typeFilter.value || r[3].split(',').some((c) => BUS_TYPE[c] === typeFilter.value));
      });
      status.textContent = `${bus.meta.pref}のバス停留所 ${rows.length.toLocaleString()}件（全${bus.meta.count.toLocaleString()}件中）／出典：${bus.meta.source}／取得日：${bus.meta.fetched}／2022年時点`;
      drawTable(['バス停名', '都道府県', '事業者名', 'バス系統', 'バス区分', '緯度・経度', '位置', '操作'],
        rows.map((r) => [r[0], bus!.meta.pref, bus!.operators[r[1]] ?? '未確認',
          r[2].map((i) => bus!.routes[i] ?? '').filter(Boolean).join('、') || '未確認',
          r[3].split(',').map((c) => BUS_TYPE[c] ?? '未確認').join('、'),
          `${r[4]}, ${r[5]}`, mapLink(r[4], r[5]),
          actionCell(bookmarkButton(r[0], 'バス停', `${bus!.meta.pref}／${bus!.operators[r[1]] ?? '事業者未確認'}（2022年時点のデータ）`))]));
    } else if (category.value === 'port') {
      if (!ports) return;
      const rows = ports.rows.filter((r) =>
        (!q || r[0].includes(q) || r[1].includes(q)) &&
        (!subFilter.value || r[1] === subFilter.value));
      status.textContent = `フェリーターミナル ${rows.length.toLocaleString()}件（全${ports.meta.count.toLocaleString()}件中）／出典：${ports.meta.source}／利用条件：${ports.meta.license}／取得日：${ports.meta.fetched}／利用者投稿ベースで公式一覧ではありません`;
      drawTable(['名称', '運営者', '最寄り駅（直線距離・参考）', '緯度・経度', '位置', '操作'],
        rows.map((r) => [r[0], r[1] || '未確認', nearestStationText(r[2], r[3], stations), `${r[2]}, ${r[3]}`, mapLink(r[2], r[3]),
          actionCell(bookmarkButton(r[0], 'フェリーターミナル', r[1] ? `運営者：${r[1]}` : '運営者未確認'))]));
    } else if (category.value === 'airport') {
      if (!airports) return;
      const rows = airports.rows.filter((r) =>
        (!q || r.name.includes(q) || r.pref.includes(q)) &&
        (!subFilter.value || r.pref === subFilter.value) &&
        (!typeFilter.value || AIRPORT_TYPE[String(r.type)] === typeFilter.value));
      status.textContent = `空港・飛行場 ${rows.length.toLocaleString()}件（全${airports.meta.count.toLocaleString()}件中）／出典：${airports.meta.source}／取得日：${airports.meta.fetched}`;
      drawTable(['空港名', '都道府県', '種別', '供用状況', '設置者', '管理者', '運用時間（2021年時点）', '定期便（2021年時点）', '滑走路（長さ×幅 m）', '最寄り駅（直線距離・参考）', '位置', '操作'],
        rows.map((r) => [r.name, r.pref, AIRPORT_TYPE[String(r.type)] ?? '未確認', r.status,
          AIRPORT_ADMIN[String(r.installer)] ?? '未確認', AIRPORT_ADMIN[String(r.manager)] ?? '未確認',
          r.open && r.close ? `${r.open.slice(0, 2)}:${r.open.slice(2)}–${r.close.slice(0, 2)}:${r.close.slice(2)}` : '未確認',
          REGULAR_FLIGHT[String(r.regular)] ?? '未確認',
          r.runwayLen ? `${Number(r.runwayLen).toLocaleString()}×${r.runwayWid}` : '未確認',
          nearestStationText(r.lat, r.lon, stations),
          mapLink(r.lat, r.lon),
          actionCell(bookmarkButton(r.name, '空港', `${r.pref}（2021年時点のデータ）`))]));
    } else if (category.value === 'line') {
      if (!stations) return;
      const counts = new Map<number, number>();
      for (const r of stations.rows) counts.set(r[1], (counts.get(r[1]) ?? 0) + 1);
      const rows = stations.lines.map((l, i) => ({ l, i, n: counts.get(i) ?? 0 })).filter(({ l }) =>
        (!q || l[0].includes(q) || l[1].includes(q)) &&
        (!subFilter.value || l[1] === subFilter.value) &&
        (!typeFilter.value || RAILWAY_CLASS[l[2]] === typeFilter.value))
        .sort((a, b) => b.n - a.n);
      status.textContent = `路線 ${rows.length.toLocaleString()}件（全${stations.meta.lineCount.toLocaleString()}件中）／出典：${stations.meta.source}／取得日：${stations.meta.fetched}`;
      drawTable(['路線名', '運営会社', '鉄道区分', '事業者種別', '駅数（このデータ内）', '操作'],
        rows.map(({ l, i, n }) => {
          const listBtn = el('button', 'button secondary', '駅一覧');
          listBtn.type = 'button'; listBtn.dataset.export = ''; listBtn.dataset.lineIndex = String(i);
          return [l[0], l[1], RAILWAY_CLASS[l[2]] ?? '未確認', INSTITUTION[l[3]] ?? '未確認', n.toLocaleString(),
            actionCell(listBtn, bookmarkButton(l[0], '路線', l[1]))];
        }));
    } else {
      if (!stations) return;
      const rows = stations.rows.filter((r) => {
        const l = stations!.lines[r[1]]!;
        return (exactLineIndex === null || r[1] === exactLineIndex) &&
          (!q || r[0].includes(q) || l[0].includes(q) || l[1].includes(q)) &&
          (!subFilter.value || l[1] === subFilter.value) &&
          (!typeFilter.value || RAILWAY_CLASS[l[2]] === typeFilter.value);
      });
      const exactLine = exactLineIndex !== null ? stations.lines[exactLineIndex] : undefined;
      clearLineBtn.style.display = exactLine ? '' : 'none';
      status.textContent = `${exactLine ? `路線「${exactLine[0]}」（${exactLine[1]}）の駅一覧：` : ''}駅 ${rows.length.toLocaleString()}件（全${stations.meta.count.toLocaleString()}件中）／出典：${stations.meta.source}／取得日：${stations.meta.fetched}`;
      drawTable(['駅名', '路線名', '運営会社', '鉄道区分', '事業者種別', '緯度・経度', '位置', '操作'],
        rows.map((r) => { const l = stations!.lines[r[1]]!; return [r[0], l[0], l[1], RAILWAY_CLASS[l[2]] ?? '未確認', INSTITUTION[l[3]] ?? '未確認', `${r[2]}, ${r[3]}`, mapLink(r[2], r[3]),
          actionCell(bookmarkButton(r[0], '駅', `${l[0]}／${l[1]}`))]; }));
    }
  };

  category.addEventListener('change', () => { limit = 200; if (category.value !== 'station') { exactLineIndex = null; clearLineBtn.style.display = 'none'; } setupFilters(); draw(); });
  clearLineBtn.addEventListener('click', () => { exactLineIndex = null; clearLineBtn.style.display = 'none'; limit = 200; draw(); });
  tableWrap.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!target) return;
    if (target.dataset.lineIndex !== undefined) {
      exactLineIndex = Number(target.dataset.lineIndex);
      category.value = 'station'; limit = 200; setupFilters(); draw();
      return;
    }
    const { bookmarkTitle, bookmarkKind, bookmarkNote } = target.dataset;
    if (bookmarkTitle && bookmarkKind) {
      const items = loadBookmarks();
      if (!items.some((b) => b.title === bookmarkTitle && b.kind === bookmarkKind)) {
        items.unshift({ title: bookmarkTitle, kind: bookmarkKind, note: bookmarkNote ?? '' });
        localStorage.setItem('japan-mobility-network:bookmarks', JSON.stringify(items));
        bookmarkKeys().add(`${bookmarkKind}|${bookmarkTitle}`);
      }
      target.textContent = 'お気に入り済み';
    }
  });
  keyword.addEventListener('input', () => { limit = 200; draw(); });
  subFilter.addEventListener('change', () => { limit = 200; draw(); });
  typeFilter.addEventListener('change', () => { limit = 200; draw(); });
  moreBtn.addEventListener('click', () => { limit += 200; draw(); });

  Promise.all([loadStations(), loadAirports(), loadBusIndex(), loadPorts()]).then(([st, ap, bi, po]) => {
    stations = st; airports = ap; busIndex = bi; ports = po;
    setupFilters(); draw();
  }).catch((e: unknown) => {
    status.textContent = `データの読み込みに失敗しました（未取得）：${e instanceof Error ? e.message : String(e)}`;
  });
}

function renderSearch(): void {
  categorySearch('全国交通情報検索', '移動手段ごとの概要と、公式情報で確認した内容を掲載しています。未確認項目：個別の路線・時刻表・運賃・運行状況は事業者・地域・日時ごとに異なるため本サイトでは未確認です（推測で確定せず、各事業者の公式発表で確認してください）。', MODES, '移動手段で検索（例：バス）');
}

function renderFacilities(): void {
  categorySearch('交通施設検索', '交通施設ごとの概要と、公式情報で確認した内容を掲載しています。未確認項目：個別施設の営業時間・料金・空き状況・バリアフリー設備は施設ごとに異なるため本サイトでは未確認です（各施設の公式案内で確認してください）。', FACILITIES, '施設の種類で検索（例：駅）');
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別交通情報'), notice(),
    el('p', '', '都道府県ごとに、本サイトの実データに掲載された空港・飛行場（国土数値情報・空港データ2021年度版、全108件）とバス停留所数（国土数値情報・バス停留所データ2022年度版、全278,515件）を表示します。未確認項目：鉄道駅の都道府県別件数は、現在の実データに都道府県の項目がないため未確認です（駅・路線は実データ検索で駅名・路線名・運営会社から検索できます）。件数の多寡で交通利便性の優劣は断定しません。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  list.append(el('p', '', 'データを読み込んでいます…'));
  page.append(search, list);
  root.replaceChildren(page);
  Promise.all([loadAirports(), loadBusIndex()]).then(([airports, busIndex]) => {
    const draw = () => {
      list.replaceChildren();
      const q = search.value.trim();
      for (const pref of PREFECTURES.filter((p) => p.includes(q))) {
        const rows = airports.rows.filter((r) => r.pref === pref);
        const busPref = busIndex.prefs.find((x) => x.pref === pref);
        const card = el('article', 'card');
        const link = el('a', 'button secondary', '実データ検索を開く');
        link.href = '#/data';
        card.append(el('h3', '', pref),
          el('p', '', rows.length
            ? `概要：この都道府県の空港・飛行場は実データに${rows.length}件掲載されています（${rows.map((r) => r.name).join('、')}）。`
            : '概要：この都道府県の空港・飛行場は、実データ（2021年時点・全108件）には掲載がありません。'),
          el('p', '', busPref ? `バス停留所：実データに${busPref.count.toLocaleString()}件（事業者${busPref.operators.toLocaleString()}件）掲載されています。` : 'バス停留所：実データへの掲載を確認できませんでした。'),
          el('p', '', '確認した内容：空港名・都道府県は国土数値情報（空港データ）2021年度版（2021年12月31日時点）、バス停留所数は国土数値情報（バス停留所データ）2022年度版（概ね2022年8月時点）に基づきます。現在の運行状況ではありません。'),
          el('p', 'meta', '出典：国土交通省 国土数値情報（空港データ・バス停留所データ）／確認日：2026-12-20／確認状態：公式情報で確認'),
          link);
        list.append(card);
      }
      if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
    };
    search.addEventListener('input', draw);
    draw();
  }).catch(() => {
    list.replaceChildren(el('p', '', 'データの読み込みに失敗しました。時間をおいて再読み込みしてください。'));
  });
}

function renderAnalysis(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域分析・交通手段比較'), notice(),
    el('p', '', '本サイトの実データ（バス停留所2022年度版・空港2021年度版）から都道府県別の件数を集計します。件数の多寡だけで交通空白や利便性の優劣は断定しません。人口・面積・運行本数・時刻表はこのデータに含まれず未確認のため、交通空白の判断には自治体・事業者の公式情報が別途必要です。'));
  const controls = el('div', 'row');
  const sortSel = el('select', 'input inline-input');
  sortSel.setAttribute('aria-label', '並び順');
  for (const [v, label] of [['pref', '都道府県順'], ['bus-desc', 'バス停数：多い順'], ['bus-asc', 'バス停数：少ない順'], ['op-desc', '事業者数：多い順'], ['airport-desc', '空港数：多い順']] as const) {
    const o = el('option', '', label); o.value = v; sortSel.append(o);
  }
  controls.append(el('span', '', '並び順：'), sortSel);
  const summary = el('p', 'meta', 'データを読み込んでいます…');
  const tableWrap = el('div', 'table-wrap');
  page.append(controls, summary, tableWrap);

  // 交通手段比較
  page.append(el('h2', '', '交通手段の比較'));
  page.append(el('p', '', '2つの移動手段を選び、概要と公式情報で確認した内容を並べて比べます。運賃・所要時間・運行状況は区間・日時ごとに異なるため本サイトでは未確認です（推測で確定せず、各事業者の公式発表で確認してください）。'));
  const cmpControls = el('div', 'row');
  const selA = el('select', 'input inline-input'); selA.setAttribute('aria-label', '比較する移動手段1');
  const selB = el('select', 'input inline-input'); selB.setAttribute('aria-label', '比較する移動手段2');
  for (const m of MODES) {
    const a = el('option', '', m.name); a.value = m.name; selA.append(a);
    const b = el('option', '', m.name); b.value = m.name; selB.append(b);
  }
  selA.value = 'JR・私鉄'; selB.value = '路線バス';
  cmpControls.append(selA, el('span', '', 'と'), selB);
  const cmpWrap = el('div', 'table-wrap');
  const drawCompare = () => {
    const a = MODES.find((m) => m.name === selA.value) ?? MODES[0]!;
    const b = MODES.find((m) => m.name === selB.value) ?? MODES[1]!;
    const table = el('table', 'data-table');
    const rows: Array<[string, string, string]> = [
      ['項目', a.name, b.name],
      ['概要', a.overview, b.overview],
      ['公式情報で確認した内容', a.confirmed, b.confirmed],
      ['運賃・所要時間・運行状況', '未確認（公式発表で確認）', '未確認（公式発表で確認）'],
      ['出典', `${a.sourceName}（確認日：2026-12-20）`, `${b.sourceName}（確認日：2026-12-20）`],
    ];
    for (const [i, row] of rows.entries()) {
      const tr = el('tr');
      for (const cell of row) tr.append(el(i === 0 ? 'th' : 'td', '', cell));
      table.append(tr);
    }
    cmpWrap.replaceChildren(table);
  };
  selA.addEventListener('change', drawCompare);
  selB.addEventListener('change', drawCompare);
  drawCompare();
  page.append(cmpControls, cmpWrap);

  // バリアフリー・災害時チェック
  const check = el('div', 'card notice');
  check.append(el('h3', '', 'バリアフリー・災害時の確認チェック'),
    el('p', '', '個別施設のエレベーター・エスカレーター・段差・多目的トイレ等の設備は施設ごとに異なるため本サイトでは未確認です。出発前に各施設・事業者の公式案内で確認してください。'),
    el('p', '', '災害時は公式情報を優先してください。気象庁防災情報（https://www.jma.go.jp/bosai/）と各事業者の公式発表を確認し、確認できない運行情報は未確認として扱ってください。現在地は無断取得しません。'));
  page.append(check, dataAttribution());
  root.replaceChildren(page);

  Promise.all([loadAirports(), loadBusIndex()]).then(([airports, busIndex]) => {
    const draw = () => {
      const data = PREFECTURES.map((pref, i) => {
        const busPref = busIndex.prefs.find((x) => x.pref === pref);
        return { pref, i, bus: busPref?.count ?? 0, ops: busPref?.operators ?? 0,
          airports: airports.rows.filter((r) => r.pref === pref).length };
      });
      const sorted = [...data].sort((x, y) =>
        sortSel.value === 'bus-desc' ? y.bus - x.bus :
        sortSel.value === 'bus-asc' ? x.bus - y.bus :
        sortSel.value === 'op-desc' ? y.ops - x.ops :
        sortSel.value === 'airport-desc' ? y.airports - x.airports : x.i - y.i);
      summary.textContent = `全国：バス停留所 ${busIndex.meta.count.toLocaleString()}件・事業者 ${busIndex.meta.operatorCount.toLocaleString()}件（2022年時点）／空港・飛行場 ${airports.meta.count.toLocaleString()}件（2021年時点）。出典：国土交通省 国土数値情報／取得日：2026-12-20。古い時点のデータのため、現在の運行状況ではありません。`;
      const table = el('table', 'data-table');
      const htr = el('tr');
      for (const h of ['都道府県', 'バス停留所数', '全国シェア', 'バス事業者数', '空港・飛行場数', '注意']) htr.append(el('th', '', h));
      const thead = el('thead'); thead.append(htr); table.append(thead);
      const tbody = el('tbody');
      for (const d of sorted) {
        const tr = el('tr');
        const share = busIndex.meta.count ? (d.bus / busIndex.meta.count * 100).toFixed(1) : '未確認';
        for (const cell of [d.pref, d.bus.toLocaleString(), `${share}%`, d.ops.toLocaleString(), d.airports.toLocaleString(), '件数だけで交通空白・利便性は断定しません']) tr.append(el('td', '', cell));
        tbody.append(tr);
      }
      table.append(tbody);
      tableWrap.replaceChildren(table);
    };
    sortSel.addEventListener('change', draw);
    draw();
  }).catch((e: unknown) => {
    summary.textContent = `データの読み込みに失敗しました（未取得）：${e instanceof Error ? e.message : String(e)}`;
  });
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
        bookmarkKeyCache = null;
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
  for (const k of ['路線', '駅', 'バス停', '空港', 'フェリーターミナル', '移動計画', 'その他']) {
    const opt = el('option', '', k); opt.value = k; kind.append(opt);
  }
  const note = el('input', 'input'); note.placeholder = 'メモ・公式URL';
  const add = el('button', 'button', '保存する'); add.type = 'submit';
  form.append(title, kind, note, add);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    items.unshift({ title: title.value.trim(), kind: kind.value, note: note.value.trim() });
    localStorage.setItem(key, JSON.stringify(items));
    bookmarkKeyCache = null;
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
      el('h3', '', '確認項目の整理（AI参考・公式情報ではありません）'),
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
  else if (hash.startsWith('#/analysis')) renderAnalysis();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/ai')) renderAi();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
