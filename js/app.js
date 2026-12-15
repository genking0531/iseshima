// しおりの画面の動き。
// 合言葉が正しければ合言葉の画面を隠し、js/shiori.js の関数でしおりの本体を組み立てて表示する(FR5.2)。
// 違えば誤りを伝える文を出し、本体は表示しない(FR5.3)。

import { shiori } from './data.js';
import {
  checkPasscode,
  normalizePasscode,
  renderItinerary,
  renderSouvenirs,
  renderSpots,
  renderStay,
} from './shiori.js';

const MESSAGES = {
  empty: '合言葉を入れてください。',
  wrong: '合言葉が違います。もう一度入れてください。',
  checkFailed: '合言葉を確かめられませんでした。',
  renderFailed: 'しおりの内容を表示できませんでした。js/data.js の書き方を確認してください。',
};

const elements = {
  gate: document.getElementById('gate'),
  form: document.getElementById('passcode-form'),
  input: document.getElementById('passcode-input'),
  button: document.getElementById('passcode-open-button'),
  error: document.getElementById('passcode-error'),
  loading: document.getElementById('gate-loading'),
  body: document.getElementById('shiori'),
  title: document.getElementById('shiori-title'),
  subtitle: document.getElementById('shiori-subtitle'),
  notice: document.getElementById('shiori-notice'),
  itinerary: document.getElementById('itinerary-content'),
  stay: document.getElementById('stay-content'),
  spots: document.getElementById('spots-content'),
  souvenirs: document.getElementById('souvenirs-content'),
};

function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = false;
  elements.input.setAttribute('aria-invalid', 'true');
}

function clearError() {
  elements.error.textContent = '';
  elements.error.hidden = true;
  elements.input.removeAttribute('aria-invalid');
}

/**
 * データからしおりの本体を組み立てる。データの文字列は js/shiori.js の関数の中でエスケープされる。
 * お土産の区分の中身も、ここでデータ(souvenirs)から組み立てる。(お土産とグルメ FR1.2)
 */
function buildShiori(data) {
  elements.title.textContent = data.title ?? '';
  elements.subtitle.textContent = data.subtitle ?? '';
  elements.notice.textContent = data.notice ?? '';
  elements.notice.hidden = !data.notice;
  elements.itinerary.innerHTML = renderItinerary(data.days);
  elements.stay.innerHTML = renderStay(data.hotels, data.transports, data.references);
  elements.spots.innerHTML = renderSpots(data.spots);
  elements.souvenirs.innerHTML = renderSouvenirs(data.souvenirs);
}

function openShiori() {
  buildShiori(shiori);
  elements.gate.hidden = true;
  elements.body.hidden = false;
  document.title = shiori.title || document.title;
  window.scrollTo(0, 0);
  elements.title.focus();
}

async function handleSubmit(event) {
  event.preventDefault();
  clearError();

  const input = elements.input.value;
  if (normalizePasscode(input) === '') {
    showError(MESSAGES.empty);
    elements.input.focus();
    return;
  }

  elements.button.disabled = true;
  try {
    const isCorrect = await checkPasscode(input, shiori.passcodeHash);
    if (!isCorrect) {
      showError(MESSAGES.wrong);
      elements.input.select();
      return;
    }
  } catch (error) {
    console.error('合言葉の照合に失敗しました:', error);
    showError(`${MESSAGES.checkFailed}${error instanceof Error ? error.message : ''}`);
    return;
  } finally {
    elements.button.disabled = false;
  }

  try {
    openShiori();
  } catch (error) {
    console.error('しおりの表示に失敗しました:', error);
    showError(MESSAGES.renderFailed);
  }
}

// ここまで読み込めたら、合言葉を入れられるようにする(読み込めない間は「開く」ボタンを押せない)。
elements.form.addEventListener('submit', handleSubmit);
elements.loading.hidden = true;
elements.button.disabled = false;
elements.input.focus();
