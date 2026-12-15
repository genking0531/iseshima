// しおりの表示用の HTML を組み立てる関数と、合言葉を照合する関数。
// どの関数も DOM に触れず、文字列や値を返すだけにしている(ブラウザなしで Node.js のテストから確かめるため)。
// データの文字列は、HTML に入れる前に必ず escapeHtml でエスケープする。
// 「行程の詳細化」を添えた要件の番号(FR1.4 など)は、行程の詳細化の作業の番号で、添えていない番号とは別のものである。
// 「バスと昼ごはん」を添えた要件の番号は、2日目のバスの移動と昼ごはん(宿のリンク、連絡先の削除を含む)の作業の番号で、ほかの番号とは別のものである。
// 「題とアイコン」を添えた要件の番号は、題の変更、「集合」と宿の住所・電話の削除、アイコンの追加の作業の番号で、ほかの番号とは別のものである。
// 「お土産とグルメ」を添えた要件の番号は、お土産の項目とグルメの追加、GitHub での手動の公開の作業の番号で、ほかの番号とは別のものである。

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const PASSCODE_HASH_PATTERN = /^[0-9a-f]{64}$/i;
const MAX_PASSCODE_LENGTH = 256;
// 「8:00」の形と、仮の時刻を表す「9:30(仮)」の形を受け付ける。かっこは全角と半角のどちらでもよい。
const TIME_PATTERN = /^\s*(\d{1,2}):(\d{2})\s*(?:[(（]仮[)）])?\s*$/;

/** HTML の特殊文字をエスケープする。null と undefined は空の文字列にする。 */
export function escapeHtml(text) {
  if (text === null || text === undefined) {
    return '';
  }
  return String(text).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

/**
 * アイコンの名前の一覧。index.html の SVG のスプライトの <symbol id="icon-<名前>"> と1対1で対応する。
 * 行程の予定の icon は、この一覧から選ぶ。(題とアイコン FR4.7、FR4.8、NFR2)
 * souvenir はお土産の区分の札と見出しのアイコンである。(お土産とグルメ FR1.3)
 */
export const ICON_NAMES = Object.freeze([
  'itinerary',
  'stay',
  'spots',
  'hotel',
  'route',
  'link',
  'train',
  'bus',
  'arrival',
  'meal',
  'aquarium',
  'shrine',
  'sightseeing',
  'gourmet',
  'souvenir',
  'default',
]);

const DEFAULT_ICON_NAME = 'default';

/**
 * アイコンの SVG(スプライトの <symbol> を <use> で参照する形)を返す。
 * 一覧にない名前、null、undefined、文字列でない値は、汎用のアイコン(default)にする。
 * 出力に入れるのは一覧の中の名前だけで、渡された値をそのまま入れない。
 * アイコンは飾りなので、読み上げの対象にせず、フォーカスも当てない。(題とアイコン FR4.8、NFR1、NFR2)
 */
export function renderIcon(name) {
  const iconName = ICON_NAMES.find((candidate) => candidate === name) ?? DEFAULT_ICON_NAME;
  return `<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-${iconName}"></use></svg>`;
}

function requireArray(value, label) {
  if (!Array.isArray(value)) {
    throw new TypeError(`${label}が配列になっていません。js/data.js の書き方を確認してください。`);
  }
  return value;
}

/**
 * 「8:00」や「9:30(仮)」の形の時刻を、先頭の時:分で0時からの分に直す。
 * 形が違う時刻は最後に並ぶように無限大を返す。(行程の詳細化 FR1.4)
 */
function timeToMinutes(time) {
  const match = TIME_PATTERN.exec(String(time ?? ''));
  if (!match) {
    return Number.POSITIVE_INFINITY;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * 予定を時刻の早い順に並べた新しい配列を返す。元の配列は変えない。同じ時刻は登録順のまま。
 * 「9:30(仮)」は 9:30 として並べる。(FR1.2、行程の詳細化 FR1.4)
 */
export function sortByTime(items) {
  return [...requireArray(items, '予定(items)')].sort((first, second) => {
    const difference = timeToMinutes(first?.time) - timeToMinutes(second?.time);
    return Number.isNaN(difference) ? 0 : difference;
  });
}

function renderEmptyNote(message) {
  return `<p class="empty-note">${escapeHtml(message)}</p>`;
}

/**
 * 行程の予定の1行を返す。時刻、予定のアイコン、行き先の順に出す。
 * 「集合」の欄は出さない。(題とアイコン FR2.1、FR4.4、FR4.8)
 */
function renderScheduleItem(item) {
  return (
    '<li class="schedule-item">' +
    `<span class="schedule-time">${escapeHtml(item?.time)}</span>` +
    `<span class="schedule-icon">${renderIcon(item?.icon)}</span>` +
    `<span class="schedule-place">${escapeHtml(item?.place)}</span>` +
    '</li>'
  );
}

function renderDay(day) {
  const items = sortByTime(day?.items ?? []);
  const body =
    items.length === 0
      ? renderEmptyNote('この日の予定はまだありません。')
      : `<ol class="schedule">${items.map(renderScheduleItem).join('')}</ol>`;
  return (
    '<section class="day">' +
    `<h3 class="day-title">${escapeHtml(day?.label)}<span class="day-date">${escapeHtml(day?.date)}</span></h3>` +
    body +
    '</section>'
  );
}

/** 日ごとの区切りと、各予定の時刻、アイコン、行き先を含む HTML を返す。(FR1.1、FR1.2、題とアイコン FR2.1、FR4.4) */
export function renderItinerary(days) {
  const dayList = requireArray(days, '行程(days)');
  if (dayList.length === 0) {
    return renderEmptyNote('行程はまだ登録されていません。');
  }
  return dayList.map(renderDay).join('');
}

function renderLabel(label) {
  return label ? `<p class="card-label">${escapeHtml(label)}</p>` : '';
}

/** 「宿と交通」の小見出しを、頭にアイコンを付けて返す。title はコードの中の固定の文字列だけを渡す。(題とアイコン FR4.3) */
function renderBlockTitle(iconName, title) {
  return `<h3 class="block-title">${renderIcon(iconName)}${escapeHtml(title)}</h3>`;
}

// リンクの一覧の class と data-testid。ul の class(listClass)、a の class(linkClass)、a の data-testid(testId)の組。
const SPOT_LINK_STYLE = { listClass: 'spot-links', linkClass: 'spot-link', testId: 'spot-link' };
const HOTEL_LINK_STYLE = { listClass: 'hotel-links', linkClass: 'hotel-link', testId: 'hotel-link' };
const REFERENCE_LINK_STYLE = { listClass: 'reference-links', linkClass: 'reference-link', testId: 'reference-link' };

/** リンクの URL が安全かを確かめる。https:// で始まる URL だけを受け付ける(// で始まる URL は受け付けない)。 */
function isSafeLinkUrl(url) {
  return !url.startsWith('//') && /^https:\/\//i.test(url);
}

function renderLink(link, style) {
  const url = String(link?.url ?? '').trim();
  if (!isSafeLinkUrl(url)) {
    return '';
  }
  const label = hasText(link?.label) ? link.label : url;
  return (
    '<li>' +
    `<a class="${style.linkClass}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" data-testid="${style.testId}">` +
    `${escapeHtml(label)}</a>` +
    '</li>'
  );
}

/**
 * リンク(links: { label, url } の配列)の一覧を返す。観光地とグルメ、宿、参考リンクで共通に使う。
 * https:// で始まる URL のリンクだけを新しいタブで開く形で出し、出せるリンクが1つもなければ空の文字列を返す。
 * 配列でない値のときも空の文字列を返す。(行程の詳細化 FR4.3、バスと昼ごはん FR3.2)
 */
function renderLinkList(links, style) {
  if (!Array.isArray(links)) {
    return '';
  }
  const items = links.map((link) => renderLink(link, style)).join('');
  return items === '' ? '' : `<ul class="${style.listClass}">${items}</ul>`;
}

/**
 * 宿の何泊目か、名前と、リンク(links)があればその一覧を返す。(FR2.1、バスと昼ごはん FR3.1、FR3.2)
 * 住所と電話の欄と、その枠(info-list)は出さない。(題とアイコン FR3.1、FR3.2)
 */
function renderHotel(hotel) {
  return (
    '<li class="card hotel">' +
    renderLabel(hotel?.label) +
    `<h4 class="card-title">${escapeHtml(hotel?.name)}</h4>` +
    renderLinkList(hotel?.links, HOTEL_LINK_STYLE) +
    '</li>'
  );
}

/** 値が null、undefined、空白だけの文字列のときは false を返す。省略できる項目の有無を確かめるのに使う。 */
function hasText(value) {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

/**
 * 移動の予定の号車(car)と座席(seats)の欄を返す。値があるものだけを出し、どちらもなければ空の文字列を返す。
 * 行程表には出さない。(行程の詳細化 FR2.2、FR2.3)
 */
function renderTransportSeats(transport) {
  const rows = [
    ['号車', transport?.car],
    ['座席', transport?.seats],
  ].filter(([, value]) => hasText(value));
  if (rows.length === 0) {
    return '';
  }
  const rowsHtml = rows
    .map(([term, value]) => `<div class="info-row"><dt>${term}</dt><dd>${escapeHtml(value)}</dd></div>`)
    .join('');
  return `<dl class="info-list transport-seats">${rowsHtml}</dl>`;
}

/**
 * 移動の手段(means)の文字から、移動の予定のアイコンの名前を決める。
 * 「バス」を含めば bus、「電車」「特急」「近鉄」のどれかを含めば train、どちらでもなければ route にする。(題とアイコン FR4.5)
 */
function transportIconName(means) {
  const text = typeof means === 'string' ? means : '';
  if (text.includes('バス')) {
    return 'bus';
  }
  if (['電車', '特急', '近鉄'].some((keyword) => text.includes(keyword))) {
    return 'train';
  }
  return 'route';
}

/** 移動の予定のラベルを、頭に手段のアイコンを付けて返す。ラベルが空でもアイコンは出す。(題とアイコン FR4.5) */
function renderTransportLabel(transport) {
  return (
    '<p class="card-label transport-label">' +
    renderIcon(transportIconName(transport?.means)) +
    escapeHtml(transport?.label) +
    '</p>'
  );
}

function renderTransport(transport) {
  return (
    '<li class="card transport">' +
    renderTransportLabel(transport) +
    '<p class="transport-route">' +
    `<span class="transport-from">${escapeHtml(transport?.from)}</span>` +
    '<span class="transport-arrow" aria-hidden="true">→</span>' +
    '<span class="visually-hidden">から</span>' +
    `<span class="transport-to">${escapeHtml(transport?.to)}</span>` +
    '</p>' +
    `<p class="transport-means"><span class="transport-means-label">手段</span>${escapeHtml(transport?.means)}</p>` +
    renderTransportSeats(transport) +
    '</li>'
  );
}

function renderList(items, label, listClass, renderItem) {
  const list = requireArray(items, label);
  if (list.length === 0) {
    return renderEmptyNote('まだ登録されていません。');
  }
  return `<ul class="${listClass}">${list.map(renderItem).join('')}</ul>`;
}

/**
 * 参考リンクの欄を返す。出せるリンクが1件以上あるときだけ、見出し「参考リンク」の欄を出す。
 * references が undefined か空の配列のときは、欄を出さずに空の文字列を返す。
 * 配列でない値(null を含む)のときは、何が違うかを伝える TypeError を投げる。(バスと昼ごはん FR4.1、FR4.2)
 */
function renderReferences(references) {
  if (references === undefined) {
    return '';
  }
  const links = requireArray(references, '参考リンク(references)');
  const list = renderLinkList(links, REFERENCE_LINK_STYLE);
  return list === '' ? '' : `<div class="stay-block">${renderBlockTitle('link', '参考リンク')}${list}</div>`;
}

/**
 * 宿の名前・リンク、移動の予定、参考リンクを含む HTML を返す。(FR2.1、FR2.2、バスと昼ごはん FR3.1、FR4.1)
 * 移動の予定に号車(car)と座席(seats)があれば、その欄も出す。(行程の詳細化 FR2.2)
 * 連絡先の欄は出さない。(バスと昼ごはん FR6.1)宿の住所と電話の欄も出さない。(題とアイコン FR3.1)
 * 小見出し「宿」「移動の予定」「参考リンク」の頭に、hotel、route、link のアイコンを出す。(題とアイコン FR4.3)
 */
export function renderStay(hotels, transports, references) {
  return (
    `<div class="stay-block">${renderBlockTitle('hotel', '宿')}${renderList(hotels, '宿(hotels)', 'card-list', renderHotel)}</div>` +
    `<div class="stay-block">${renderBlockTitle('route', '移動の予定')}${renderList(transports, '移動の予定(transports)', 'card-list', renderTransport)}</div>` +
    renderReferences(references)
  );
}

/**
 * 区分の札の見た目(札の class とアイコンの名前)。「グルメ」と「お土産」のほかの区分は、観光の見た目にする。
 * Map にしているのは、'toString' などの区分の名前で Object の持ち物を拾わないため。(題とアイコン FR4.6、お土産とグルメ FR1.3)
 */
const SPOT_CATEGORY_STYLES = new Map([
  ['グルメ', { className: 'spot-category--gourmet', iconName: 'gourmet' }],
  ['お土産', { className: 'spot-category--souvenir', iconName: 'souvenir' }],
]);
const DEFAULT_SPOT_CATEGORY_STYLE = { className: 'spot-category--sightseeing', iconName: 'sightseeing' };

/** 区分の札を返す。区分がないカードには札を出さない。(題とアイコン FR4.6、お土産とグルメ FR1.3) */
function renderSpotCategory(category) {
  if (!category) {
    return '';
  }
  const style = SPOT_CATEGORY_STYLES.get(category) ?? DEFAULT_SPOT_CATEGORY_STYLE;
  return `<p class="spot-category ${style.className}">${renderIcon(style.iconName)}${escapeHtml(category)}</p>`;
}

/**
 * 場所(place)の欄を返す。値があるときだけ出し、ない・空白だけのときは空の文字列を返す。
 * 場所の文字は escapeHtml を通して出す。(お土産とグルメ FR2.1、FR2.2、FR2.3)
 */
function renderSpotPlace(place) {
  return hasText(place) ? `<p class="spot-place">${escapeHtml(place)}</p>` : '';
}

/**
 * 観光地とグルメ、お土産のカードを返す。区分の札の中に、区分のアイコンを出す。
 * 区分が「グルメ」なら gourmet、「お土産」なら souvenir、それ以外は sightseeing のアイコンにする(色分けと同じ決まり)。
 * 場所(place)があれば、名前の直後に場所の欄を出す。(題とアイコン FR4.6、お土産とグルメ FR1.3、FR2.1)
 */
function renderSpot(spot) {
  return (
    '<li class="card spot">' +
    renderSpotCategory(spot?.category) +
    `<h3 class="card-title">${escapeHtml(spot?.name)}</h3>` +
    renderSpotPlace(spot?.place) +
    `<p class="spot-description">${escapeHtml(spot?.description)}</p>` +
    renderLinkList(spot?.links, SPOT_LINK_STYLE) +
    '</li>'
  );
}

/**
 * 観光地とグルメの名前と説明を含む HTML を返す。(FR3.1)
 * リンク(links)があれば、新しいタブで開くリンクの一覧も出す。行程表にはリンクを出さない。(行程の詳細化 FR4.3、FR4.4)
 * 区分の札には、区分のアイコンを付ける。(題とアイコン FR4.6)
 */
export function renderSpots(spots) {
  return renderList(spots, '観光地とグルメ(spots)', 'spot-list', renderSpot);
}

/**
 * お土産のお店のカードの一覧を返す。カードの形と並べ方は観光地とグルメと同じ(spot-list と renderSpot)。(お土産とグルメ FR1.2、NFR3)
 * 空の配列のときは「まだ登録されていません。」を返し、配列でない値のときは何が違うかを伝える TypeError を投げる。(お土産とグルメ FR1.5)
 */
export function renderSouvenirs(souvenirs) {
  return renderList(souvenirs, 'お土産(souvenirs)', 'spot-list', renderSpot);
}

/** 文字列の SHA-256 のハッシュ値を16進の文字列で返す。ブラウザと Node.js の Web Crypto を使う。 */
export async function hashPasscode(text) {
  if (typeof text !== 'string') {
    throw new TypeError('合言葉は文字列で渡してください。');
  }
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('この画面では合言葉を確かめられません。https のアドレスか http://localhost で開いてください。');
  }
  const digest = await subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * 入力された合言葉を照合用にそろえる。前後の空白を除き、全角の英数字を半角にする(NFKC)。
 * README.md のハッシュの作り方も、同じそろえ方をしている。
 */
export function normalizePasscode(input) {
  if (typeof input !== 'string') {
    return '';
  }
  return input.trim().normalize('NFKC');
}

/** 入力をハッシュにして照合し、一致すれば true を返す。空の入力や長すぎる入力は false を返す。(FR5.2、FR5.3) */
export async function checkPasscode(input, expectedHash) {
  if (typeof expectedHash !== 'string' || !PASSCODE_HASH_PATTERN.test(expectedHash)) {
    throw new TypeError('合言葉のハッシュ値(passcodeHash)の形が正しくありません。README.md の手順で作り直してください。');
  }
  const normalized = normalizePasscode(input);
  if (normalized === '' || normalized.length > MAX_PASSCODE_LENGTH) {
    return false;
  }
  const actualHash = await hashPasscode(normalized);
  return actualHash === expectedHash.toLowerCase();
}
