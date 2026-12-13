// ==UserScript==
// @name         Hamster King Helper Universal
// @namespace    hamster-king-helper-universal
// @version      2026.12.13.7
// @description  Слухи, пазл, купоны, красные/зелёные клетки, Enter, Esc и автораскопки
// @match        https://app.hamsterking.games/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_info
// @grant        unsafeWindow
// @connect      crypto-witch.ru
// @connect      t.me
// @updateURL    https://raw.githubusercontent.com/KapunovKA/Hamster-King-Helper/main/Hamster-King-Helper.user.js
// @downloadURL  https://raw.githubusercontent.com/KapunovKA/Hamster-King-Helper/main/Hamster-King-Helper.user.js
// ==/UserScript==

(() => {
  'use strict';

  const SCRIPT_VERSION =
    (typeof GM_info !== 'undefined' && GM_info.script?.version) || '?';

  const HOST = 'hk-unified-helper';
  if (document.getElementById(HOST)) return;

  const CITY_NAMES = {
    moscow: 'Москва', saint_petersburg: 'Санкт-Петербург', minsk: 'Минск',
    dubai: 'Дубай', tokyo: 'Токио', lagos: 'Лагос',
    berlin: 'Берлин', london: 'Лондон', paris: 'Париж',
    singapore: 'Сингапур', new_york: 'Нью-Йорк', los_angeles: 'Лос-Анджелес',
    boston: 'Бостон', washington: 'Вашингтон', rio_de_janeiro: 'Рио-де-Жанейро',
    sydney: 'Сидней', auckland: 'Окленд'
  };
  const CITIES = Object.values(CITY_NAMES);

  const RUMOR_URL =
    'https://crypto-witch.ru/daily-combo/hamster-king-daily-combo';
  const TELEGRAM_URL =
    'https://t.me/s/official_crypto_witch';
  const CHANNEL_URL =
    'https://t.me/official_crypto_witch';
  const PUZZLE_URL =
    'https://tk-clan.ru/scripts/hk-puzzle-bookmark.js';

  const LAYER = 'hk-unified-rumors';

  let rumors = new Map();
  let city = null;
  let preview = null;
  let pending = null;
  let appliedMap = null;
  let signature = '';
  let completionInfo = 'Ожидаю данные карты';

  let loadState = 'Загрузка слухов...';
  let mapInfo = 'Нет карты';
  let lastAction = 'Ожидание';
  let couponState = 'Не проверены';
  let couponItems = [];

  let loadingRumors = false;
  let loadingCoupons = false;
  let puzzleLoading = false;

  // ===== ИНТЕРФЕЙС =====

  const isIPhone = /iPhone|iPod/i.test(navigator.userAgent);
  const host = document.createElement('div');
  host.id = HOST;
  if (isIPhone) host.classList.add('hk-iphone');

  Object.assign(host.style, {
    position: 'fixed',
    top: 'max(8px, env(safe-area-inset-top))',
    right: '8px',
    zIndex: '2147483647',
    touchAction: 'manipulation'
  });
  if (isIPhone) {
    Object.assign(host.style, {
      top: 'auto',
      right: '0',
      bottom: '0',
      left: '0',
      width: '100%',
      height: '0',
      pointerEvents: 'none'
    });
  }

  document.documentElement.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });

  root.innerHTML = `
  <style>
    * { box-sizing: border-box; }

    button, select, textarea {
      font: 13px -apple-system, Arial, sans-serif;
    }

    button {
      border: 0;
      color: white;
      cursor: pointer;
      touch-action: manipulation;
    }

    .mini {
      position: relative;
      background: #202538;
      border: 1px solid #67738a;
      border-radius: 22px;
      padding: 10px 13px;
      box-shadow: 0 3px 14px #0008;
    }

    .mini.rumors-ready { border-color:#39d98a; box-shadow:0 0 0 2px #39d98a66,0 3px 14px #0008; }
    .mini.rumors-new::after { content:''; position:absolute; top:-2px; right:-2px; width:10px; height:10px; border:2px solid #202538; border-radius:50%; background:#39d98a; pointer-events:none; }

    .panel {
      width: min(320px, calc(100vw - 16px));
      max-height: 70dvh;
      overflow: auto;
      background: #181c29;
      border: 1px solid #566079;
      border-radius: 12px;
      color: #fff;
      padding: 12px;
      box-shadow: 0 5px 24px #0009;
      font: 13px/1.5 -apple-system, Arial, sans-serif;
    }

    .head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-weight: 700;
    }

    .close {
      background: #434c60;
      border-radius: 6px;
      padding: 4px 10px;
    }

    .block {
      background: #272d3d;
      padding: 9px;
      border-radius: 7px;
      white-space: pre-wrap;
      margin: 8px 0;
      overflow-wrap: anywhere;
    }

    .small {
      font-size: 11px;
      color: #c8d1df;
    }

    .good { color: #b5efc5; }

    .btn {
      width: 100%;
      padding: 10px;
      margin-top: 7px;
      border-radius: 7px;
      background: #356ca9;
    }

    .purple { background: #65539b; }

    select, textarea {
      width: 100%;
      padding: 8px;
      background: #272d3d;
      color: #fff;
      border: 1px solid #5c667b;
      border-radius: 7px;
      margin-top: 5px;
    }

    details { margin-top: 10px; }
    summary { cursor: pointer; }
    .hidden { display: none !important; }

    .head-actions { display: flex; gap: 6px; }
    .settings-btn { background: #434c60; border-radius: 6px; padding: 4px 9px; }
    .settings-box { border: 1px solid #59667c; border-radius: 9px; padding: 10px; margin: 9px 0; background: #232a3b; }
    .settings-title { font-weight: 700; margin-bottom: 7px; }
    .setting-row { display: flex; gap: 9px; align-items: center; padding: 7px 0; cursor: pointer; }
    .setting-row input { width: 17px; height: 17px; accent-color: #39d98a; flex: none; }


    #section-coupons-card { grid-column:1 / -1; }
    .coupon-bar { display:flex; align-items:center; justify-content:space-between; gap:8px; }
    .coupon-bar .dash-title { margin:0; }
    .coupon-refresh { background:#434c60; border-radius:6px; padding:3px 9px; font-size:17px; }
    .coupon-codes { margin-top:4px; line-height:1.8; overflow-wrap:anywhere; }
    .coupon-codes:empty { display:none; }
    .coupon-code { background:none; padding:0 2px; color:#b6eac1; font-weight:700; user-select:all; -webkit-user-select:all; overflow-wrap:anywhere; }
    .coupon-code:hover { text-decoration:underline; }
    .coupon-code:focus-visible, .coupon-refresh:focus-visible { outline:2px solid #a8d8ff; outline-offset:2px; }
    #couponStatus { min-height:0; max-height:none; margin-top:4px; }

    .panel { width:min(370px,calc(100vw - 16px)); max-height:78dvh; padding:12px; border-radius:18px; background:#171d2b; border-color:#52617c; box-shadow:0 12px 35px #000b; }
    .head { margin-bottom:12px; font-size:13px; gap:7px; }
    .head span { flex:1; }
    .head-actions button { min-width:30px; min-height:29px; }
    .dashboard-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .dash-card { min-width:0; margin:0; border:1px solid #38465f; border-radius:12px; padding:10px; background:#252e40; }
    .dash-title { display:block; font-size:12px; font-weight:700; margin-bottom:5px; }
    .dash-card .small { font-size:10px; line-height:1.4; min-height:28px; max-height:56px; overflow:auto; }
    .dash-card .btn { margin-top:7px; padding:6px 9px; width:auto; display:inline-block; font-size:11px; }
    .dash-actions { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px; }
    .dash-actions .btn { margin:0; font-size:12px; padding:10px 5px; }
    .dash-actions > .btn:only-child { grid-column:1 / -1; }
    .dash-status { margin:10px 0 0; padding:9px 11px; border:1px solid #38465f; border-radius:11px; background:#202a3b; font-size:11px; }
    .auto-ack-control { display:flex; align-items:center; gap:8px; margin-top:8px; padding:6px 10px; border:1px solid #38465f; border-radius:10px; background:#202a3b; }
    .auto-ack-toggle { display:flex; align-items:center; gap:8px; min-height:32px; cursor:pointer; font-size:12px; font-weight:600; flex-shrink:0; }
    .auto-ack-toggle input { appearance:none; -webkit-appearance:none; position:relative; width:30px; height:18px; margin:0; border:1px solid #67738a; border-radius:12px; background:#434c60; cursor:pointer; flex:none; }
    .auto-ack-toggle input::after { content:''; position:absolute; top:2px; left:2px; width:12px; height:12px; border-radius:50%; background:#fff; transition:transform .15s; }
    .auto-ack-toggle input:checked { background:#258557; border-color:#39d98a; }
    .auto-ack-toggle input:checked::after { transform:translateX(12px); }
    .auto-ack-toggle input:focus-visible { outline:2px solid #a8d8ff; outline-offset:3px; }
    .auto-ack-state { flex:1; min-width:0; font-size:10px; color:#c8d1df; text-align:right; overflow-wrap:anywhere; }
    .quick-actions { position:fixed; z-index:4; width:min(245px,calc(100vw - 16px)); max-height:calc(100dvh - 16px); overflow:auto; padding:5px; border:1px solid #52617c; border-radius:14px; background:#202a3b; color:#fff; box-shadow:0 8px 24px #0008; pointer-events:auto; font:13px/1.4 -apple-system,Arial,sans-serif; }
    .quick-actions .auto-ack-toggle { padding:8px; min-height:44px; border-radius:9px; }
    .quick-actions .auto-ack-toggle:hover { background:#2b374c; }
    .quick-coupons { margin:4px 8px 5px; padding-top:9px; border-top:1px solid #45516a; }
    .quick-coupons .coupon-bar { font-size:12px; font-weight:600; }
    .quick-coupons .coupon-codes { font-size:13px; }
    .quick-coupon-status { margin-top:4px; color:#aeb9ce; font-size:10px; line-height:1.4; overflow-wrap:anywhere; }
    .dash-details { margin-top:9px; border:1px solid #38465f; border-radius:10px; background:#202a3b; padding:8px 10px; }
    .dash-details summary { font-size:12px; font-weight:600; }
    .dash-details .block { margin:6px 0; }
    .dash-details .btn { font-size:11px; padding:7px; }
    .dash-city { margin-top:10px; font-size:11px; color:#cbd5e6; }
    .dash-city select { padding:6px; margin-top:3px; font-size:12px; }
    .settings-box { max-height:45vh; overflow:auto; }
    .settings-box .setting-row { font-size:12px; padding:5px 0; }
    .dash-secondary { margin-top:8px; }
    .dash-secondary .dash-details { margin-top:6px; }
    .build-number { margin-top:8px; text-align:right; font-size:10px; line-height:1.3; color:#8f9bb1; user-select:all; -webkit-user-select:all; }
    @media (max-width:340px) { .dashboard-grid { grid-template-columns:1fr; } }

    .mobile-backdrop { display:none; }
    :host(.hk-iphone) .mobile-backdrop:not(.hidden) {
      display:block;
      position:fixed;
      inset:0;
      background:rgba(8,12,22,.55);
      z-index:1;
      pointer-events:auto;
    }
    :host(.hk-iphone) .mini {
      position:fixed;
      top:calc(8px + env(safe-area-inset-top, 0px));
      right:calc(8px + env(safe-area-inset-right, 0px));
      bottom:auto;
      left:auto;
      z-index:3;
      width:44px;
      height:44px;
      min-width:44px;
      min-height:44px;
      border-radius:14px;
      font-size:20px;
      line-height:1;
      padding:5px;
      display:flex;
      align-items:center;
      justify-content:center;
      pointer-events:auto;
    }
    :host(.hk-iphone) .panel {
      position:fixed;
      left:50%;
      right:auto;
      bottom:0;
      top:auto;
      transform:translateX(-50%);
      z-index:2;
      width:100%;
      max-width:540px;
      max-height:82vh;
      max-height:82dvh;
      overflow-y:auto;
      overscroll-behavior:contain;
      -webkit-overflow-scrolling:touch;
      border-radius:22px 22px 0 0;
      padding:17px 15px max(20px, env(safe-area-inset-bottom, 0px));
      box-shadow:0 -12px 45px #000b;
      pointer-events:auto;
    }
    :host(.hk-iphone) .panel::before {
      content:'';
      display:block;
      width:40px;
      height:4px;
      margin:0 auto 12px;
      border-radius:8px;
      background:#77849a;
    }
    :host(.hk-iphone) .head {
      position:sticky;
      top:-17px;
      z-index:1;
      margin:-4px -3px 12px;
      padding:8px 3px 11px;
      background:#171d2b;
      font-size:14px;
    }
    :host(.hk-iphone) .head-actions button {
      min-height:44px;
      min-width:44px;
      font-size:17px;
    }
    :host(.hk-iphone) .dashboard-grid {
      grid-template-columns:minmax(0,1fr);
      gap:10px;
    }
    :host(.hk-iphone) .dash-card { padding:13px; }
    :host(.hk-iphone) .dash-title { font-size:15px; }
    :host(.hk-iphone) .dash-card .small {
      min-height:0;
      max-height:none;
      font-size:12px;
    }
    :host(.hk-iphone) .btn,
    :host(.hk-iphone) .dash-card .btn,
    :host(.hk-iphone) .dash-details .btn {
      display:block;
      width:100%;
      min-height:44px;
      padding:11px 12px;
      font-size:14px;
      text-align:center;
    }
    :host(.hk-iphone) .dash-actions {
      grid-template-columns:minmax(0,1fr);
      gap:8px;
    }
    :host(.hk-iphone) .dash-actions .btn { min-height:46px; }
    :host(.hk-iphone) .dash-city select,
    :host(.hk-iphone) textarea { font-size:16px; min-height:44px; }
    :host(.hk-iphone) .setting-row { min-height:44px; font-size:14px; }
    :host(.hk-iphone) .setting-row input { width:21px; height:21px; }
    :host(.hk-iphone) .auto-ack-toggle { min-height:44px; font-size:14px; }
    :host(.hk-iphone) .coupon-refresh { min-width:44px; min-height:44px; }
    :host(.hk-iphone) .coupon-code { min-height:36px; font-size:15px; }
  </style>

  <button id="mini" class="mini" aria-label="Открыть Hamster King Helper" aria-controls="quickActions" aria-expanded="false" title="Наведите для быстрых действий; нажмите для открытия помощника">🐹</button>
  <div id="quickActions" class="quick-actions hidden" role="group" aria-label="Быстрые действия">
    <label class="auto-ack-toggle"><input type="checkbox" data-setting="autoAck"><span>Авто «Понятно»</span></label>
    <label class="auto-ack-toggle"><input type="checkbox" data-setting="autoInventoryCases"><span>📦 Автооткрытие</span></label>
    <label class="auto-ack-toggle" title="Расходует игровые ресурсы"><input type="checkbox" data-setting="autoRumors"><span>🗺️ Авто слухи</span></label>
    <div id="quickCouponsBlock" class="quick-coupons">
      <div class="coupon-bar"><span title="Коды из публикаций Telegram за последние 48 часов">🎟️ Купоны Telegram</span>
        <button id="quickCouponRefresh" class="coupon-refresh" title="Обновить купоны" aria-label="Обновить купоны">↻</button>
      </div>
      <div id="quickCoupons" class="coupon-codes" aria-label="Нажми на купон, чтобы скопировать"></div>
      <div id="quickCouponStatus" class="quick-coupon-status" role="status" aria-live="polite">Проверяю купоны…</div>
    </div>
  </div>
  <div id="mobileBackdrop" class="mobile-backdrop hidden" aria-hidden="true"></div>

  <div id="panel" class="panel hidden">
    <div class="head">
      <span>🐹 Hamster King Helper</span>
      <div class="head-actions">
        <button id="settingsToggle" class="settings-btn" title="Настройки" aria-label="Настройки">⚙️</button>
        <button id="close" class="close">−</button>
      </div>
    </div>

    <div id="settingsBox" class="settings-box hidden">
      <div class="settings-title">⚙️ Что показывать в панели</div>
      <label class="setting-row"><input type="checkbox" data-setting="showGifts"> 🎁 Подарки</label>
      <label class="setting-row"><input type="checkbox" data-setting="showRumors"> 🗺️ Кнопка обновления слухов</label>
      <label class="setting-row"><input type="checkbox" data-setting="showRumorStatus"> 🗺️ Статус слухов</label>
      <label class="setting-row"><input type="checkbox" data-setting="coupons"> 🎟️ Купоны Telegram</label>
      <label class="setting-row"><input type="checkbox" data-setting="puzzle"> 🧩 Кнопка пазла</label>
      <label class="setting-row"><input type="checkbox" data-setting="city"> Ручной выбор города</label>
      <label class="setting-row"><input type="checkbox" data-setting="manual"> Ручной ввод слухов</label>
      <label class="setting-row"><input type="checkbox" data-setting="diagnostics"> Диагностика и служебные кнопки</label>
      <div class="settings-title" style="margin-top:12px">⚡ Автоматизация</div>
      <label class="setting-row"><input type="checkbox" data-setting="autoGifts"> Автоматически собирать бесплатные подарки</label>
      <label class="setting-row"><input type="checkbox" data-setting="autoRumors"> 🗺️ Авто слухи (расходует игровые ресурсы)</label>
      <label class="setting-row"><input type="checkbox" data-setting="autoPuzzleAction"> 🧩 Пазл: нажимать кнопки действий в карточках (расходует ресурсы)</label>
      <label class="setting-row"><input type="checkbox" data-setting="autoDigSite"> ⛏️ Автонажатие в окне «Место раскопок» (расходует ресурсы)</label>
      <button id="autoAckReport" class="btn" type="button">🗨 Отчёт закрытия окон</button>
      <button id="ballScreenReport" class="btn" type="button">🟢 Отчёт экрана шаров</button>
      <div class="small">Галочки «Что показывать» скрывают элементы. Галочки «Автоматизация» управляют сбором, не скрывая кнопки. Настройки сохраняются автоматически.</div>
    </div>

    <div class="dashboard-grid">
      <div id="section-gifts" class="dash-card">
        <span class="dash-title">🎁 Подарки</span>
        <div id="giftStatus" class="small">Ожидание магазина</div>
        <button id="giftRun" class="btn">🎁 Собрать</button>
      </div>
      <div id="section-rumors-card" class="dash-card">
        <span class="dash-title">🗺️ Слухи</span>
        <div class="small">Подсветка на карте</div>
        <div id="iphoneRumorStatus" class="small hidden" aria-live="polite"></div>
        <button id="refresh" class="btn">↻ Обновить</button>
      </div>
      <div id="section-coupons-card" class="dash-card">
        <div class="coupon-bar">
          <span class="dash-title">🎟️ Купоны</span>
          <button id="couponRefresh" class="coupon-refresh" title="Проверить купоны" aria-label="Проверить купоны">↻</button>
        </div>
        <div id="coupons" class="coupon-codes" aria-label="Купоны — нажми на код, чтобы скопировать"></div>
        <div id="couponStatus" class="small" role="status" aria-live="polite">Проверяю купоны…</div>
      </div>
    </div>
    <div class="auto-ack-control">
      <label class="auto-ack-toggle" title="Автоматически нажимать «Понятно» и продолжать после результата слухов">
        <input type="checkbox" data-setting="autoAck" aria-label="Автоматически нажимать «Понятно» во всей игре">
        <span>Авто «Понятно»</span>
      </label>
      <span id="autoAckStatus" class="auto-ack-state" role="status" aria-live="polite">Ожидание…</span>
    </div>
    <div class="auto-ack-control">
      <label class="auto-ack-toggle" title="Автоматически открывать сундуки в инвентаре после первого нажатия">
        <input type="checkbox" data-setting="autoInventoryCases" aria-label="Автоматически открывать сундуки в инвентаре">
        <span>📦 Автооткрытие</span>
      </label>
      <span id="inventoryAutoStatus" class="auto-ack-state" role="status" aria-live="polite">Нажми на сундук</span>
    </div>
    <div class="dash-card" id="ballControls" style="margin-top:8px">
      <span class="dash-title">🟢 Автооткрытие шаров</span>
      <select id="ballMode" aria-label="Режим открытия шаров">
        <option value="limited">Все + максимум 500 зелёных</option>
        <option value="all">Открыть все шары</option>
      </select>
      <div id="ballStatus" class="small" role="status" aria-live="polite">Открой экран шаров</div>
      <button id="ballStart" class="btn" type="button">▶ Запустить</button>
    </div>
    <div id="status" class="dash-status good hidden">Запуск...</div>
    <div id="rumorAutoStatus" class="dash-status hidden" role="status" aria-live="polite"></div>
    <label id="section-city" class="dash-city" style="display:block">
      🏙️ Город (резервный выбор)
      <select id="city"><option value="">Автоматически</option></select>
    </label>
    <div id="dashActions" class="dash-actions">
      <button id="puzzle" class="btn purple">🧩 Запустить пазл</button>
    </div>
    <div id="puzzleAckStatus" class="small hidden" aria-live="polite" style="margin-top:6px"></div>
    <div class="dash-secondary">
      <details id="section-diagnostics" class="dash-details">
        <summary>🛠️ Диагностика и служебные кнопки</summary>
        <div id="diag" class="block small"></div>
        <button id="giftScanCopy" class="btn" title="Проверка кнопок подарков без данных аккаунта">🎁 Отчёт подарков</button>
        <button id="inventoryAutoReport" class="btn" type="button">📦 Отчёт инвентаря</button>
      </details>
      <details id="section-manual" class="dash-details">
        <summary>✏️ Ручной ввод слухов</summary>
        <textarea id="manual" rows="3" placeholder="Москва: [16:06] [23:19] [24:07]"></textarea>
        <button id="apply" class="btn">Применить</button>
      </details>
    </div>
    <div class="build-number" title="Номер сборки">Сборка ${SCRIPT_VERSION}</div>
  </div>
  `;

  const $ = id => root.getElementById(id);


  for (const name of CITIES) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    $('city').appendChild(option);
  }

  function openHelperPanel() {
    hideQuickActions();
    $('mini').classList.add('hidden');
    $('panel').classList.remove('hidden');
    updateRumorIndicator();
    if (isIPhone) $('mobileBackdrop').classList.remove('hidden');
  }

  function closeHelperPanel() {
    updateRumorIndicator();
    $('panel').classList.add('hidden');
    $('mini').classList.remove('hidden');
    $('mobileBackdrop').classList.add('hidden');
  }

  let quickHideTimer,quickTouchTimer;
  let quickLongPressed=false;
  function hideQuickActions() {
    clearTimeout(quickHideTimer);
    clearTimeout(quickTouchTimer);
    $('quickActions').classList.add('hidden');
    $('mini').setAttribute('aria-expanded','false');
  }
  function showQuickActions() {
    if($('mini').classList.contains('hidden'))return;
    clearTimeout(quickHideTimer);
    const menu=$('quickActions');
    menu.classList.remove('hidden');
    positionQuickActions();
    $('mini').setAttribute('aria-expanded','true');
  }
  function positionQuickActions() {
    const menu=$('quickActions');
    if(menu.classList.contains('hidden'))return;
    const icon=$('mini').getBoundingClientRect();
    const box=menu.getBoundingClientRect();
    menu.style.left=Math.max(8,Math.min(icon.right-box.width,innerWidth-box.width-8))+'px';
    menu.style.top=Math.max(8,Math.min(icon.bottom+6,innerHeight-box.height-8))+'px';
  }
  function deferQuickHide() {
    clearTimeout(quickHideTimer);
    quickHideTimer=setTimeout(()=>{
      if(!$('quickActions').contains(root.activeElement))hideQuickActions();
    },250);
  }
  $('mini').addEventListener('pointerenter',e=>{
    if(e.pointerType!=='touch')showQuickActions();
  });
  $('mini').addEventListener('pointerleave',deferQuickHide);
  $('quickActions').addEventListener('pointerenter',()=>clearTimeout(quickHideTimer));
  $('quickActions').addEventListener('pointerleave',deferQuickHide);
  $('mini').addEventListener('focus',showQuickActions);
  root.addEventListener('focusout',()=>setTimeout(()=>{
    if(root.activeElement!==$('mini')&&!$('quickActions').contains(root.activeElement))
      hideQuickActions();
  },0));
  $('mini').addEventListener('pointerdown',e=>{
    quickLongPressed=false;
    clearTimeout(quickTouchTimer);
    if(e.pointerType==='touch'||e.pointerType==='pen')
      quickTouchTimer=setTimeout(()=>{quickLongPressed=true;showQuickActions();},500);
  });
  $('mini').addEventListener('pointerup',()=>clearTimeout(quickTouchTimer));
  $('mini').addEventListener('pointercancel',()=>{
    clearTimeout(quickTouchTimer);quickLongPressed=false;
  });
  $('mini').addEventListener('contextmenu',e=>{
    if(quickLongPressed)e.preventDefault();
  });
  $('mini').onclick = e=>{
    if(quickLongPressed){quickLongPressed=false;e.preventDefault();return;}
    openHelperPanel();
  };
  document.addEventListener('pointerdown',e=>{
    if(!e.composedPath().includes(host))hideQuickActions();
  },true);
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape')hideQuickActions();
  });
  window.addEventListener('resize',hideQuickActions);
  $('close').onclick = closeHelperPanel;
  $('mobileBackdrop').onclick = closeHelperPanel;

  // ===== НАСТРОЙКИ ИНТЕРФЕЙСА =====

  const SETTINGS_KEY = 'hk-helper-universal-settings-v3';
  const DEFAULT_SETTINGS = {
    diagnostics: false,
    manual: false,
    city: true,
    coupons: true,
    puzzle: true,
    showGifts: true,
    showRumors: true,
    showRumorStatus: false,
    autoGifts: false,
    autoRumors: false,
    autoAck: true,
    autoPuzzleAction: true,
    autoDigSite: true,
    autoInventoryCases: true
  };

  let uiSettings = { ...DEFAULT_SETTINGS };
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    if (typeof saved.autoAck !== 'boolean' && typeof saved.autoPuzzleAck === 'boolean') {
      saved.autoAck = saved.autoPuzzleAck;
    }
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (typeof saved[key] === 'boolean') uiSettings[key] = saved[key];
    }
  } catch {}

  const visibleSections = {
    diagnostics: [$('section-diagnostics')],
    manual: [$('section-manual')],
    city: [$('section-city')],
    coupons: [$('section-coupons-card'),$('quickCouponsBlock')],
    puzzle: [$('puzzle')],
    showGifts: [$('section-gifts')],
    showRumors: [$('section-rumors-card')],
    showRumorStatus: [$('status')]
  };

  function applyUiSettings() {
    for (const [key, elements] of Object.entries(visibleSections)) {
      for (const element of elements) {
        element.classList.toggle('hidden', !uiSettings[key]);
      }
    }
    $('dashActions').classList.toggle(
      'hidden', !uiSettings.puzzle
    );
    root.querySelectorAll('[data-setting]').forEach(input => {
      input.checked = uiSettings[input.dataset.setting];
    });
    $('rumorAutoStatus').classList.toggle('hidden', !uiSettings.autoRumors);
    positionQuickActions();
  }

  $('settingsToggle').onclick = () => {
    const box = $('settingsBox');
    box.classList.toggle('hidden');
    $('settingsToggle').setAttribute('aria-expanded', String(!box.classList.contains('hidden')));
  };

  root.querySelectorAll('[data-setting]').forEach(input => {
    input.addEventListener('change', () => {
      uiSettings[input.dataset.setting] = input.checked;
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(uiSettings)); } catch {}
      applyUiSettings();
      if (input.dataset.setting === 'autoAck') {
        autoAckLastButton = null;
        autoAckLastContext = '';
        updateAutoAckStatus();
      }
      if (input.dataset.setting === 'autoInventoryCases')
        inventoryAutoStop(uiSettings.autoInventoryCases?'Нажми на сундук':'Выключено');
      if (input.dataset.setting === 'autoRumors') {
        rumorAutoRun = null;
        rumorAutoStatus('Ожидаю карту слухов');
      }
      if (input.dataset.setting === 'autoPuzzleAction' && !uiSettings.autoPuzzleAction) {
        puzzleAckStop();
      }
      if (input.dataset.setting === 'puzzle' && !uiSettings.puzzle) {
        puzzleAckStop();
      }
    });
  });

  applyUiSettings();

  // ===== ОПРЕДЕЛЕНИЕ ГОРОДА =====

  function clean(value) {
    return (value || '').replace(/\s+/g, ' ').trim();
  }

  function exactElements(value) {
    return [...document.querySelectorAll(
      'button,div,span,a,h1,h2,h3,h4,strong,p'
    )].filter(element => {
      const r = element.getBoundingClientRect();
      return (
        r.width > 0 &&
        r.height > 0 &&
        r.width < 600 &&
        r.height < 150 &&
        clean(element.textContent) === value
      );
    });
  }

  function selectButton() {
    return exactElements('Выбрать').sort((a, b) => {
      const x = a.getBoundingClientRect();
      const y = b.getBoundingClientRect();
      return x.width * x.height - y.width * y.height;
    })[0] || null;
  }

  function detectPreview() {
    const button = selectButton();
    if (!button) return null;

    const b = button.getBoundingClientRect();
    const bx = b.left + b.width / 2;
    const candidates = [];

    for (const name of CITIES) {
      for (const element of exactElements(name)) {
        const r = element.getBoundingClientRect();
        if (r.top >= b.top) continue;

        candidates.push({
          name,
          score:
            Math.abs(r.left + r.width / 2 - bx) +
            Math.abs(r.bottom - b.top)
        });
      }
    }

    candidates.sort((a, b) => a.score - b.score);
    return candidates[0]?.name || null;
  }

  function detectDistrictCity() {
    for (const header of document.querySelectorAll('.rumors-drawer__header-content')) {
      if (!header.getClientRects().length) continue;

      const match = clean(header.textContent).match(/^(.+?)\s*\[\d+\s*:\s*\d+\]$/);
      if (!match) continue;

      const name = CITIES.find(cityName => cityName.toLowerCase() === match[1].toLowerCase());
      if (name) return name;
    }

    return null;
  }

  function onSelect(event) {
    const button = selectButton();

    if (
      !button ||
      !(event.target instanceof Element)
    ) return;

    let hit =
      button === event.target ||
      button.contains(event.target);

    for (
      let element = event.target, i = 0;
      !hit && element && i < 7;
      element = element.parentElement, i++
    ) {
      hit = clean(element.textContent) === 'Выбрать';
    }

    if (!hit) return;

    const name = detectPreview() || preview;

    if (name) {
      pending = name;
      lastAction = 'Нажата «Выбрать»: ' + name;
    }
  }

  document.addEventListener('pointerdown', onSelect, true);
  document.addEventListener('click', onSelect, true);

  // ===== ПОИСК MAPLIBRE =====

  function isMap(value) {
    return (
      value &&
      typeof value.addLayer === 'function' &&
      typeof value.getSource === 'function' &&
      typeof value.getStyle === 'function'
    );
  }

  function inspect(rootValue) {
    const seen = new Set();
    const queue = [{ v: rootValue, d: 0 }];
    let steps = 0;

    while (queue.length && steps++ < 1100) {
      const { v, d } = queue.shift();

      if (
        !v ||
        (
          typeof v !== 'object' &&
          typeof v !== 'function'
        ) ||
        seen.has(v) ||
        d > 9
      ) continue;

      seen.add(v);
      if (isMap(v)) return v;

      for (const key of [
        '_map', 'map', 'current',
        'memoizedState', 'memoizedProps',
        'stateNode', 'child', 'return',
        'sibling', 'ref', 'value',
        'element', 'instance',
        '_reactInternals'
      ]) {
        try {
          const next = v[key];

          if (
            next &&
            (
              typeof next === 'object' ||
              typeof next === 'function'
            )
          ) {
            queue.push({ v: next, d: d + 1 });
          }
        } catch {}
      }

      if (d < 3) {
        try {
          for (const key of Object.keys(v)) {
            if (
              key.startsWith('__reactFiber$') ||
              key.startsWith('__reactProps$')
            ) {
              queue.push({
                v: v[key],
                d: d + 1
              });
            }
          }
        } catch {}
      }
    }

    return null;
  }

  function getMap() {
    const candidates = [
      document.querySelector('#areas-map'),
      document.querySelector('#main-map'),
      ...document.querySelectorAll('.maplibregl-map')
    ].filter(Boolean);

    mapInfo = `Элементы карты: ${candidates.length}`;

    for (const element of candidates) {
      let node = element;

      for (
        let level = 0;
        node && level < 8;
        level++, node = node.parentElement
      ) {
        for (const key of Object.keys(node)) {
          if (
            key.startsWith('__reactFiber$') ||
            key.startsWith('__reactProps$') ||
            key.startsWith('__reactContainer$')
          ) {
            const found = inspect(node[key]);

            if (found) {
              mapInfo = 'MapLibre найден';
              return found;
            }
          }
        }
      }
    }

    return null;
  }

  function readyMap() {
    const map = getMap();
    if (!map) return null;

    try {
      if (!map.isStyleLoaded()) {
        mapInfo = 'Карта найдена, стиль загружается';
        return null;
      }

      if (!map.getSource('areas-data')) {
        mapInfo = 'Карта найдена, нет areas-data';
        return null;
      }

      return map;
    } catch (error) {
      mapInfo = 'Ошибка карты: ' + error.message;
      return null;
    }
  }


  function rumorCellFilter(points) {
    return ['any', ...points.map(({ x, y }) => [
      'any',
      ['==', ['get', 'coords'], `${x} : ${y}`],
      ['all', ['==', ['get', 'x'], y], ['==', ['get', 'y'], x]]
    ])];
  }

  // ===== ПОДСВЕТКА СЛУХОВ: МОСТ ДЛЯ iPHONE / SAFARI =====
  function iphonePageMapWorker(channel, cellFilter) {
    'use strict';
    const layerId = 'hk-unified-rumors';
    let mapCache = null, oldSignature = '';
    const respond = data => document.dispatchEvent(new CustomEvent(
      channel + ':response', {detail:JSON.stringify(data)}
    ));
    function isMap(v) {
      return v && typeof v.addLayer === 'function' &&
        typeof v.getSource === 'function' && typeof v.getStyle === 'function';
    }
    function inspect(rootValue) {
      const queue = [{v:rootValue,d:0}], seen = new Set();
      const fields = ['_map','map','mapRef','current','memoizedState',
        'memoizedProps','stateNode','child','return','sibling','ref',
        'value','element','instance','_reactInternals','alternate',
        'baseState','next','props','children'];
      for (let count = 0; queue.length && count < 3000; count++) {
        const {v,d} = queue.shift();
        if (!v || (typeof v !== 'object' && typeof v !== 'function') ||
            seen.has(v) || d > 12) continue;
        seen.add(v);
        if (isMap(v)) return v;
        for (const key of fields) {
          try {
            const next = v[key];
            if (next && (typeof next === 'object' || typeof next === 'function'))
              queue.push({v:next,d:d+1});
          } catch {}
        }
        if (d < 4) {
          try {
            for (const key of Object.keys(v)) {
              if (/^__react(Fiber|Props|Container)\$/.test(key))
                queue.push({v:v[key],d:d+1});
            }
          } catch {}
        }
      }
      return null;
    }
    function locate() {
      if (mapCache) {
        try {
          if (mapCache.getContainer()?.isConnected) return mapCache;
        } catch {}
        mapCache = null;
        oldSignature = '';
      }
      const nodes = [
        document.querySelector('#areas-map'),
        document.querySelector('#main-map'),
        ...document.querySelectorAll('.maplibregl-map')
      ].filter(Boolean);
      const seen = new Set();
      for (const element of nodes) {
        for (let node = element, depth = 0;
             node && depth < 9; node = node.parentElement,depth++) {
          if (seen.has(node)) continue;
          seen.add(node);
          for (const key of Object.keys(node)) {
            if (!/^__react(Fiber|Props|Container)\$/.test(key)) continue;
            const found = inspect(node[key]);
            if (found) {
              mapCache = found;
              return found;
            }
          }
        }
      }
      return null;
    }
    document.addEventListener(channel + ':request', event => {
      try {
        const req = JSON.parse(event.detail);
        if (req?.cmd === 'ping') {
          respond({state:'ready'});
          return;
        }
        if (req?.cmd !== 'apply' && req?.cmd !== 'remove') return;
        const map = locate();
        if (!map) {
          respond({state:'waiting',reason:'MapLibre пока не доступен в странице'});
          return;
        }
        if (!map.isStyleLoaded() || !map.getSource('areas-data')) {
          respond({state:'waiting',reason:'Жду загрузки карты и areas-data'});
          return;
        }
        if (req.cmd === 'remove') {
          if (map.getLayer(layerId)) map.removeLayer(layerId);
          oldSignature = '';
          respond({state:'removed'});
          return;
        }
        const points = req.points;
        if (!Array.isArray(points) || points.length < 1 || points.length > 3 ||
            !points.every(p => Number.isInteger(p.x) &&
              Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 &&
              p.x < 500 && p.y < 500)) {
          respond({state:'error',reason:'Недопустимые координаты слухов'});
          return;
        }
        if (oldSignature === req.signature && map.getLayer(layerId)) {
          respond({state:'applied',count:points.length,city:req.city});
          return;
        }
        if (map.getLayer(layerId)) map.removeLayer(layerId);
        map.addLayer({
          id:layerId,type:'fill',source:'areas-data',
          filter:cellFilter(points),
          paint:{
            'fill-color':['case',['has','rumorId'],'#20d765','#ff3030'],
            'fill-opacity':0.72,'fill-outline-color':'#ffffff'
          }
        },map.getLayer('areas-grid-layer') ? 'areas-grid-layer' : undefined);
        oldSignature = req.signature;
        respond({state:'applied',count:points.length,city:req.city});
      } catch (error) {
        mapCache = null;
        oldSignature = '';
        respond({state:'error',reason:String(error.message || error).slice(0,200)});
      }
    });
    respond({state:'ready'});
  }

  let iphoneBridgeReady = false;
  let iphoneBridgeInstalled = false;
  let iphoneBridgeState = 'Подключение к карте…';
  let iphoneLastSentKey = '';
  let iphoneLastSentAt = 0;
  const iphoneChannel = 'hk-rumors-ios-' + Math.random().toString(36).slice(2);
  function iphoneBridgeNote(text) {
    iphoneBridgeState = text;
    if (!isIPhone) return;
    const status = $('iphoneRumorStatus');
    status.classList.remove('hidden');
    status.textContent = text;
  }
  function iphoneBridgeSend(data) {
    if (!iphoneBridgeReady) return;
    try {
      document.dispatchEvent(new CustomEvent(iphoneChannel + ':request', {
        detail:JSON.stringify(data)
      }));
    } catch (error) {
      iphoneBridgeNote('iPhone: ошибка передачи — ' + error.message);
    }
  }
  function iphoneInitBridge() {
    if (!isIPhone || iphoneBridgeInstalled) return;
    iphoneBridgeInstalled = true;
    iphoneBridgeNote('iPhone: подключаю подсветку к игре…');
    document.addEventListener(iphoneChannel + ':response', event => {
      let response;
      try { response = JSON.parse(event.detail); } catch { return; }
      if (response.state === 'ready') {
        iphoneBridgeReady = true;
        iphoneBridgeNote('iPhone: подключено к странице игры');
        if (city && rumors.size) setTimeout(() => iphoneApplyHighlight(true),0);
      } else if (response.state === 'applied') {
        signature = city + '|' + (rumors.get(city) || [])
          .map(p => p.key).join(',');
        mapInfo = 'iPhone: слой MapLibre установлен';
        completionInfo = '✓ rumorId: зелёный; без ✓: красный';
        iphoneBridgeNote('iPhone: подсвечено ' + response.count +
          ' клеток (' + response.city + ')');
      } else if (response.state === 'waiting') {
        iphoneBridgeNote('iPhone: ' + response.reason);
      } else if (response.state === 'error') {
        iphoneBridgeNote('iPhone: ошибка подсветки — ' + response.reason);
      } else if (response.state === 'removed') {
        iphoneBridgeNote('iPhone: подсветка сброшена');
      }
      renderStatus();
    });
    try {
      const node = document.createElement('script');
      const nonce = document.querySelector('script[nonce]')?.nonce;
      if (nonce) node.nonce = nonce;
      node.textContent = '(' + iphonePageMapWorker.toString() +
        ')(' + JSON.stringify(iphoneChannel) + ', ' +
        rumorCellFilter.toString() + ');';
      (document.head || document.documentElement).appendChild(node);
      node.remove();
    } catch (error) {
      iphoneBridgeNote('iPhone: ошибка подключения — ' + error.message);
    }
    setTimeout(() => {
      if (!iphoneBridgeReady)
        iphoneBridgeNote('iPhone: Safari не разрешил доступ к странице (CSP).');
    },4000);
  }
  function iphoneApplyHighlight(force = false) {
    if (!isIPhone) return;
    iphoneInitBridge();
    if (!iphoneBridgeReady || !city || !rumors.size) return;
    const points = rumors.get(city) || [];
    if (!points.length) return;
    const key = city + '|' + points.map(p => p.key).join(',');
    const now = Date.now();
    if (!force && iphoneLastSentKey === key && now - iphoneLastSentAt < 5000)
      return;
    iphoneLastSentKey = key;
    iphoneLastSentAt = now;
    iphoneBridgeSend({
      cmd:'apply',city,signature:key,
      points:points.map(p => ({x:p.x,y:p.y}))
    });
  }
  function iphoneClearHighlight() {
    if (!isIPhone || !iphoneBridgeReady) return;
    iphoneLastSentKey = '';
    iphoneBridgeSend({cmd:'remove'});
  }

  // ===== ПОДСВЕТКА СЛУХОВ =====

  function removeLayers(map) {
    if (!map) return;

    try {
      if (map.getLayer(LAYER)) {
        map.removeLayer(LAYER);
      }
    } catch {}
  }

  function clearHighlight() {
    if (isIPhone) iphoneClearHighlight();
    removeLayers(readyMap());

    if (appliedMap) {
      removeLayers(appliedMap);
    }
    signature = '';
    appliedMap = null;
  }

  function setCity(name, method) {
    if (!CITIES.includes(name)) return;

    if (city !== name) clearHighlight();

    city = name;
    pending = null;
    preview = name;
    $('city').value = name;

    lastAction = `Выбран ${name} (${method})`;

    highlight();
    renderStatus();
  }

  const RUMOR_COLOR = [
    'case',
    ['has', 'rumorId'],
    '#20d765',
    '#ff3030'
  ];

  function highlight() {
    const map = readyMap();
    if (isIPhone && !map) {
      iphoneApplyHighlight();
      return;
    }
    if (!map || !city || !rumors.size) return;

    const points = rumors.get(city) || [];

    if (!points.length) {
      clearHighlight();
      return;
    }

    completionInfo = '✓ rumorId: зелёный; без ✓: красный';

    const next = city + '|' + points.map(p => p.key).join(',');

    try {
      if (
        map === appliedMap &&
        signature === next &&
        map.getLayer(LAYER)
      ) return;

      removeLayers(map);

      const before = map.getLayer('areas-grid-layer')
        ? 'areas-grid-layer'
        : undefined;

      map.addLayer({
        id: LAYER,
        type: 'fill',
        source: 'areas-data',
        filter: rumorCellFilter(points),
        paint: {
          'fill-color': RUMOR_COLOR,
          'fill-opacity': 0.72,
          'fill-outline-color': '#ffffff'
        }
      }, before);

      appliedMap = map;
      signature = next;

    } catch (error) {
      mapInfo = 'Ошибка подсветки: ' + error.message;
    }
  }

  // ===== ENTER ДЛЯ ОКНА НАГРАДЫ =====

  document.addEventListener('keydown', event => {
    if (
      event.key !== 'Enter' ||
      event.repeat ||
      event.isComposing
    ) return;

    const target = event.target;

    if (
      target instanceof Element &&
      target.closest(
        'input, textarea, select, button, [contenteditable="true"]'
      )
    ) return;

    const candidates = [
      ...document.querySelectorAll(
        'div,span,p,h1,h2,h3,button'
      )
    ].filter(el => {
      const r = el.getBoundingClientRect();
      const text = (el.textContent || '').trim();

      return (
        r.width > 0 &&
        r.height > 0 &&
        text.length < 180 &&
        /нажми, чтобы продолжить/i.test(text)
      );
    });

    if (!candidates.length) return;

    const prompt = candidates.sort(
      (a, b) =>
        a.textContent.length - b.textContent.length
    )[0];

    const r = prompt.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;

    const clickable =
      document.elementFromPoint(x, y) || prompt;

    event.preventDefault();
    event.stopPropagation();

    clickable.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: x,
      clientY: y
    }));
  }, true);

  // ===== СТАТУС И ДИАГНОСТИКА =====

  function renderStatus() {
    const points = rumors.get(city) || [];

    $('status').textContent = city
      ? (
        `Город: ${city}\n` +
        (
          signature
            ? `Подсвечено: ${points.length}`
            : 'Ожидаю карту / подсветку'
        ) +
        '\n' +
        (
          points.map(p => p.key).join(', ') ||
          'Слухи не найдены'
        ) + '\nИсточник: ' + (rumorLock?.source || 'нет')
      )
      : loadState + '\nОжидаю выбора города';

    const total = [...rumors.values()]
      .reduce((sum, list) => sum + list.length, 0);

    $('diag').textContent =
      `Карта: ${mapInfo}\n` +
      `Кнопка «Выбрать»: ${
        selectButton() ? 'Да' : 'Нет'
      }\n` +
      `Карточка: ${preview || 'Не найдена'}\n` +
      `Город: ${city || 'Не определён'}\n` +
      `Слухов загружено: ${total}\n` +
      `Состояние галочек: ${completionInfo}\n` +
      `Последнее действие: ${lastAction}` +
      '\nИсточник слухов: ' + (rumorLock?.source || 'не выбран') +
      (isIPhone ? "\nСвязь iPhone: " + iphoneBridgeState : "");
  }

  // ===== ЗАГРУЗКА СЛУХОВ =====

  const RUMOR_LOCK_KEY = 'hk-rumors-first-source-v1';
  const RUMOR_POLL_MS = 3 * 60 * 1000;
  let rumorLock = null;
  const RUMOR_SEEN_KEY='hk-rumors-notice-seen-day-v1';
  let rumorSeenDay='';
  try { rumorSeenDay=localStorage.getItem(RUMOR_SEEN_KEY)||''; } catch {}
  function updateRumorIndicator(){
    const ready=Boolean(rumorLock&&rumorLock.day===rumorDayKey());
    if(ready&&rumorSeenDay!==rumorLock.day&&
       !$('panel').classList.contains('hidden')&&document.visibilityState==='visible'){
      rumorSeenDay=rumorLock.day;
      try { localStorage.setItem(RUMOR_SEEN_KEY,rumorSeenDay); } catch {}
    }
    const unread=ready&&rumorSeenDay!==rumorLock.day;
    const icon=$('mini');
    icon.classList.toggle('rumors-ready',ready);
    icon.classList.toggle('rumors-new',unread);
    const state=unread?'Новые слухи загружены':ready?'Актуальные слухи загружены':'Ожидаю свежие слухи';
    icon.title=state+'. Наведите для быстрых действий; нажмите для открытия помощника';
    icon.setAttribute('aria-label','Hamster King Helper. '+state);
  }
  let rumorLastPoll = 0;
  const RUMOR_MONTHS = {
    января:1, февраля:2, марта:3, апреля:4, мая:5, июня:6,
    июля:7, августа:8, сентября:9, октября:10, ноября:11, декабря:12
  };
  const rumorDayKey = (timestamp = Date.now()) => {
    const shifted = new Date(timestamp + 3 * 3600000);
    if (shifted.getUTCHours() < 15) shifted.setUTCDate(shifted.getUTCDate() - 1);
    return shifted.toISOString().slice(0,10);
  };
  const emptyRumors = () => new Map(CITIES.map(name => [name,[]]));
  const rumorPoint = pair => ({
    x:Number(pair[1]), y:Number(pair[2]),
    key:Number(pair[1]) + ':' + Number(pair[2])
  });
  function rumorCount(data) {
    return [...data.values()].reduce((total,points) => total + points.length,0);
  }
  function rumorValid(data, minimumCities = 8) {
    let complete = 0;
    for (const points of data.values()) {
      if (points.length === 3 && points.every(p =>
          Number.isInteger(p.x) && Number.isInteger(p.y) &&
          p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100 &&
          new Set(points.map(q => q.key)).size === 3)) complete++;
    }
    return complete >= minimumCities;
  }
  function parseRumors(text) {
    const result = emptyRumors();
    const normalized = String(text || '').replace(/\u00a0/g,' ')
      .replace(/[：﹕]/g,':');
    const lines = normalized.split(/\r?\n/);
    for (const lineRaw of lines) {
      const line = lineRaw.trim();
      if (!line || line.length > 450) continue;
      const pairs = [...line.matchAll(/(\d{1,3})\s*:\s*(\d{1,3})/g)]
        .map(rumorPoint);
      if (pairs.length !== 3) continue;
      for (const name of CITIES) {
        if (line.startsWith(name + ':') ||
            line.startsWith(name + ' :') ||
            line.endsWith(' ' + name)) {
          result.set(name,pairs);
          break;
        }
      }
    }
    return result;
  }
  function rumorPlainText(html) {
    if (!/<html|<body|<div/i.test(html)) return String(html);
    const doc = new DOMParser().parseFromString(html,'text/html');
    doc.querySelectorAll('script,style,noscript').forEach(el => el.remove());
    doc.querySelectorAll('br').forEach(el => el.replaceWith('\n'));
    doc.querySelectorAll('p,li,h1,h2,h3,h4').forEach(el => el.append('\n'));
    return doc.body?.textContent || '';
  }

  function siteRumorDay(html) {
    const text = rumorPlainText(html);
    const match = text.match(/(\d{1,2})\s*(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)?\s*[-–—]\s*(\d{1,2})\s+(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)\s+(\d{4})\s*[-–—:]?\s*(?:координат|слух)/i);
    if (!match) return null;
    const endYear = Number(match[5]);
    const endMonth = RUMOR_MONTHS[match[4].toLowerCase()];
    const startMonth = match[2] ? RUMOR_MONTHS[match[2].toLowerCase()] : endMonth;
    const startYear = startMonth > endMonth ? endYear-1 : endYear;
    const date = new Date(Date.UTC(startYear,startMonth-1,Number(match[1])));
    if (date.getUTCDate() !== Number(match[1]) ||
        date.getUTCMonth() !== startMonth-1) return null;
    return date.toISOString().slice(0,10);
  }

  function telegramRumorDataset(html, day) {
    const doc = new DOMParser().parseFromString(html,'text/html');
    const posts = [];
    for (const post of doc.querySelectorAll('.tgme_widget_message_wrap')) {
      const body = post.querySelector('.tgme_widget_message_text');
      const time = post.querySelector('time[datetime]');
      if (!body || !time) continue;
      const timestamp = Date.parse(time.getAttribute('datetime') || '');
      if (!Number.isFinite(timestamp) || rumorDayKey(timestamp) !== day) continue;
      const content = body.cloneNode(true);
      content.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
      content.querySelectorAll('p,div').forEach(el => el.append('\n'));
      const text = content.textContent || '';
      if (!/hamster\s*king/i.test(text) || !/слух/i.test(text)) continue;
      const parsed = parseRumors(text);
      if (!rumorValid(parsed)) continue;
      posts.push({timestamp,data:parsed});
    }
    posts.sort((a,b) => a.timestamp-b.timestamp);
    return posts[0]?.data || null;
  }

  function serializeRumors(data) {
    return Object.fromEntries([...data].map(([name,points]) => [
      name,points.map(p => ({x:p.x,y:p.y,key:p.key}))
    ]));
  }
  function restoreRumorLock() {
    if (rumorLock) return;
    try {
      const stored = JSON.parse(localStorage.getItem(RUMOR_LOCK_KEY) || 'null');
      if (stored?.day !== rumorDayKey() || !stored?.data ||
          !['Сайт','Telegram','Ручной ввод'].includes(stored?.source)) return;
      const data = emptyRumors();
      for (const name of CITIES) {
        const points = stored.data[name];
        if (!Array.isArray(points)) continue;
        data.set(name,points.slice(0,3).map(p => ({
          x:Number(p.x),y:Number(p.y),key:Number(p.x)+':'+Number(p.y)
        })));
      }
      if (!rumorValid(data, stored.source === 'Ручной ввод' ? 1 : 8)) return;
      rumorLock = {day:stored.day,source:stored.source};
      rumors = data;
      loadState = 'Слухи: ' + stored.source + ' (сохранённый выбор)';
      updateRumorIndicator();
      highlight();
    } catch {}
  }
  function acceptRumorSource(data,source,day,manual = false) {
    if (day !== rumorDayKey() || (!manual && rumorLock?.day === day)) return false;
    if (!rumorValid(data,manual ? 1 : 8)) return false;
    rumorLock = {day,source};
    clearHighlight();
    rumors = data;
    loadState = 'Слухи: ' + source + ', выбраны первыми (до 15:00 МСК)';
    updateRumorIndicator();
    try {
      localStorage.setItem(RUMOR_LOCK_KEY,JSON.stringify({
        day,source,data:serializeRumors(data)
      }));
    } catch {}
    highlight();
    renderStatus();
    return true;
  }
  function expireRumorLock() {
    const day = rumorDayKey();
    if (rumorLock && rumorLock.day !== day) {
      rumorLock = null;
      rumors = emptyRumors();
      updateRumorIndicator();
      clearHighlight();
      loadState = 'Новый игровой день: ожидаю свежие слухи';
      try { localStorage.removeItem(RUMOR_LOCK_KEY); } catch {}
    }
  }
  function useRumors(text) {
    const data = parseRumors(rumorPlainText(text));
    if (!acceptRumorSource(data,'Ручной ввод',rumorDayKey(),true))
      throw Error('В ручном вводе нет трёх координат одного города');
  }

  // ===== СЕТЕВЫЕ ЗАПРОСЫ =====

  function request(url) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest === 'function') {
        try {
          GM_xmlhttpRequest({
            method: 'GET',
            url,
            timeout: 20000,

            onload(response) {
              if (response.status >= 200 &&
                response.status < 300
              ) {
                resolve(response.responseText);
              } else {
                reject(Error('HTTP ' + response.status));
              }
            },

            onerror() {
              reject(Error('Запрос заблокирован'));
            },

            ontimeout() {
              reject(Error('Тайм-аут'));
            }
          });
        } catch (error) {
          reject(error);
        }
      } else {
        fetch(url, { credentials: 'omit' })
          .then(response => {
            if (!response.ok) {
              throw Error('HTTP ' + response.status);
            }
            return response.text();
          })
          .then(resolve, reject);
      }
    });
  }

  async function loadRumors() {
    expireRumorLock();
    restoreRumorLock();
    if (loadingRumors) return;
    if (rumorLock?.day === rumorDayKey()) {
      loadState = 'Слухи закреплены: ' + rumorLock.source + ' (до 15:00 МСК)';
      renderStatus();
      return;
    }

    loadingRumors = true;
    rumorLastPoll = Date.now();
    const day = rumorDayKey();
    const errors = [];
    loadState = 'Ищу свежие слухи: сайт и Telegram…';
    renderStatus();

    const tasks = [
      request(RUMOR_URL + '?t=' + Date.now()).then(html => {
        if (siteRumorDay(html) !== day) {
          errors.push('Сайт: дата слухов не сегодняшняя');
          return;
        }
        const data = parseRumors(rumorPlainText(html));
        if (!acceptRumorSource(data,'Сайт',day))
          errors.push('Сайт: координаты отсутствуют или уже выбран источник');
      }).catch(error => errors.push('Сайт: ' + error.message)),
      request(TELEGRAM_URL + '?t=' + Date.now()).then(html => {
        const data = telegramRumorDataset(html,day);
        if (!data) {
          errors.push('Telegram: свежий пост пока не найден');
          return;
        }
        acceptRumorSource(data,'Telegram',day);
      }).catch(error => errors.push('Telegram: ' + error.message))
    ];
    try {
      await Promise.all(tasks);
      if (!rumorLock && day === rumorDayKey()) {
        loadState = 'Свежих слухов пока нет. ' +
          errors.filter(x => !x.includes('уже выбран')).join('; ');
        renderStatus();
      }
    } finally {
      loadingRumors = false;
    }
  }

  $('refresh').onclick = () => loadRumors();

  $('apply').onclick = () => {
    try {
      useRumors($('manual').value);
    } catch (error) {
      loadState = error.message;
      renderStatus();
    }
  };

  $('city').onchange = () => {
    const value = $('city').value;

    if (value) {
      setCity(value, 'вручную');
    } else {
      clearHighlight();

      city = null;
      pending = null;
      lastAction = 'Автоматический режим';

      renderStatus();
    }
  };

  // ===== «ПОНЯТНО» ВО ВСЕЙ ИГРЕ И СЕАНС ДЕЙСТВИЙ ПАЗЛА =====
  const PUZZLE_ACK_SESSION_MS = 45 * 60 * 1000;
  let puzzleAckUntil = 0;
  let autoAckLastButton = null;
  let autoAckLastContext = '';
  let autoAckCount = 0;
  let puzzleActionLastDialog = null;
  let puzzleActionLastTitle = '';
  let puzzleActionUsed = false;
  let puzzleActionMissingTicks = 0;
  let puzzleActionCount = 0;

  function puzzleAckStop() {
    puzzleAckUntil = 0;
    puzzleActionLastDialog = null;
    puzzleActionLastTitle = '';
    puzzleActionUsed = false;
    puzzleActionMissingTicks = 0;
    $('puzzleAckStatus').classList.add('hidden');
  }
  function puzzleAckArm() {
    if (!uiSettings.puzzle ||
        (!uiSettings.autoAck && !uiSettings.autoPuzzleAction)) return;
    puzzleAckUntil = Date.now() + PUZZLE_ACK_SESSION_MS;
    puzzleActionLastDialog = null;
    puzzleActionLastTitle = '';
    puzzleActionUsed = false;
    puzzleActionMissingTicks = 0;
    puzzleActionCount = 0;
    $('puzzleAckStatus').textContent =
      '🧩 Пазл: ' +
      [
        uiSettings.autoAck ? 'авто «Понятно»' : '',
        uiSettings.autoPuzzleAction ? 'авто действия (расход ресурсов)' : ''
      ].filter(Boolean).join(' + ');
    $('puzzleAckStatus').classList.remove('hidden');
  }
  const puzzleAckText = node => String(
    node?.innerText || node?.textContent || node?.value || ''
  ).replace(/\s+/g,' ').trim().toLowerCase();

  function puzzleAckVisible(node, allowNoninteractiveLabel = false) {
    if (!node || !node.isConnected || node.disabled ||
        node.getAttribute('aria-disabled') === 'true' ||
        node.hasAttribute('disabled')) return false;
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return rect.width > 5 && rect.height > 5 &&
      rect.top < innerHeight && rect.bottom > 0 &&
      rect.left < innerWidth && rect.right > 0 &&
      style.display !== 'none' && style.visibility !== 'hidden' &&
      (allowNoninteractiveLabel || style.pointerEvents !== 'none') &&
      style.opacity !== '0';
  }
  function puzzleAckFindButton() {
    const nodes = document.querySelectorAll(
      'button,[role="button"],div,span,p,a,input[type="button"],input[type="submit"]'
    );
    const matched = [];
    for (const node of nodes) {
      if (puzzleAckText(node) !== 'понятно' ||
          [...node.children].some(child => puzzleAckText(child) === 'понятно') ||
          !puzzleAckVisible(node, true)) continue;
      const rect = node.getBoundingClientRect();
      const hit = document.elementFromPoint(
        rect.left + rect.width / 2, rect.top + rect.height / 2
      );
      if (!hit || !(node === hit || node.contains(hit) ||
          (hit !== document.body && hit !== document.documentElement &&
           hit.contains(node)))) continue;
      const target = hit.closest('button,[role="button"],a,[onclick]') || hit;
      if (!puzzleAckVisible(target)) continue;
      if (!matched.some(item => item.node === target)) {
        matched.push({node:target,label:node});
      }
    }
    return matched.length === 1 ? matched[0] : null;
  }
  function puzzleAckContext(label) {
    let parent = label.parentElement;
    for (let depth = 0; parent && depth < 7; depth++, parent = parent.parentElement) {
      const rect = parent.getBoundingClientRect();
      if (rect.width >= innerWidth * .95 && rect.height >= innerHeight * .85) break;
      const text = puzzleAckText(parent);
      if (text.length >= 14 && text.length <= 280 &&
          text.includes('понятно')) return text;
    }
    return 'понятно';
  }
  let rumorResultPendingNode=null;
  let autoAckLastAttempt=null;
  let rumorResultPendingContext='';
  let rumorResultPendingSince=0;
  function rumorResultContinueButton() {
    const isTitle=node=>/^(?:вчерашние слухи|слухи собраны|ценные слухи)$/.test(puzzleAckText(node));
    const isPrompt=node=>/^нажми(?:те)?,?\s+чтобы\s+продолжить[.!…]?$/.test(puzzleAckText(node));
    const isNotice=node=>/^один из секретов сегодняшнего дня[!.…]?$/.test(puzzleAckText(node));
    const nodes=[...document.querySelectorAll('h1,h2,h3,h4,strong,div,span,p,button,[role="button"]')];
    const titles=nodes.filter(node=>isTitle(node)&&puzzleAckVisible(node,true)&&
      ![...node.children].some(isTitle));
    const prompts=nodes.filter(node=>isPrompt(node)&&puzzleAckVisible(node,true)&&
      ![...node.children].some(isPrompt));
    const notices=nodes.filter(node=>isNotice(node)&&puzzleAckVisible(node,true)&&
      ![...node.children].some(isNotice));
    const matches=[];
    for(const label of [...prompts,...notices]){
      let scope=label.parentElement;
      for(let depth=0;scope&&depth<12;depth++,scope=scope.parentElement){
        if(scope===document.body||scope===document.documentElement)break;
        const text=puzzleAckText(scope);
        if(text.length>1600)break;
        if(!titles.some(title=>scope.contains(title)))continue;
        if(isNotice(label)){
          if(!titles.some(title=>puzzleAckText(title)==='ценные слухи'&&scope.contains(title)))continue;
          if(prompts.some(prompt=>scope.contains(prompt)))break;
        }
        const rect=label.getBoundingClientRect();
        const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
        if(!hit||!(hit===label||label.contains(hit)||hit.contains(label)))break;
        const target=hit.closest('button,[role="button"],a,[onclick]')||hit;
        if(!scope.contains(target)||!puzzleAckVisible(target))break;
        if(!matches.some(item=>item.node===target))
          matches.push({node:target,label,context:'rumor-result:'+text,needsDelay:isNotice(label)});
        break;
      }
    }
    // Подзаголовок награды и продолжение могут находиться в разных
    // вложенных контейнерах одного окна. Продолжение приоритетнее.
    const continuations=matches.filter(item=>!item.needsDelay);
    const preferred=continuations.length?continuations:matches;
    const match=preferred.length===1?preferred[0]:null;
    if(!match||!match.needsDelay){
      rumorResultPendingNode=null;
      rumorResultPendingContext='';
      return match;
    }
    // Дать окну наград завершить появление перед кликом по содержимому.
    if(match.node!==rumorResultPendingNode||match.context!==rumorResultPendingContext){
      rumorResultPendingNode=match.node;
      rumorResultPendingContext=match.context;
      rumorResultPendingSince=Date.now();
      return null;
    }
    return Date.now()-rumorResultPendingSince>=1000?match:null;
  }
  function puzzleAckDispatchClick(target) {
    const rect = target.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const common = {bubbles:true,cancelable:true,clientX:x,clientY:y,button:0};
    if (typeof PointerEvent === 'function') {
      target.dispatchEvent(new PointerEvent('pointerdown',{
        ...common,pointerId:1,pointerType:'mouse',isPrimary:true,buttons:1
      }));
    }
    target.dispatchEvent(new MouseEvent('mousedown',{...common,buttons:1}));
    if (typeof PointerEvent === 'function') {
      target.dispatchEvent(new PointerEvent('pointerup',{
        ...common,pointerId:1,pointerType:'mouse',isPrimary:true,buttons:0
      }));
    }
    target.dispatchEvent(new MouseEvent('mouseup',{...common,buttons:0}));
    if (typeof target.click === 'function') target.click();
    else target.dispatchEvent(new MouseEvent('click',{...common,buttons:0}));
  }
  function updateAutoAckStatus() {
    $('autoAckStatus').textContent = !uiSettings.autoAck
      ? 'Выключено'
      : autoAckCount ? 'Нажато: ' + autoAckCount
      : 'Включено';
  }
  function autoAckNodeInfo(node){
    if(!node)return null;
    const r=node.getBoundingClientRect(),s=getComputedStyle(node);
    return {tag:node.tagName,cls:String(node.className?.baseVal||node.className||'').slice(0,180),
      text:puzzleAckText(node).slice(0,100),visible:puzzleAckVisible(node,true),
      rect:{x:r.left,y:r.top,w:r.width,h:r.height},
      style:{display:s.display,visibility:s.visibility,pointerEvents:s.pointerEvents,opacity:s.opacity}};
  }
  function autoAckDiagnostic(){
    const relevant=node=>/^(?:ценные слухи|вчерашние слухи|слухи собраны|понятно|один из секретов сегодняшнего дня[!.…]?|нажми(?:те)?,?\s+чтобы\s+продолжить[.!…]?)$/.test(puzzleAckText(node));
    const candidates=[...document.querySelectorAll('h1,h2,h3,h4,strong,div,span,p,button,[role="button"]')]
      .filter(node=>relevant(node)&&![...node.children].some(relevant));
    return JSON.stringify({version:SCRIPT_VERSION,browser:navigator.userAgent,
      pageVisibility:document.visibilityState,autoAck:uiSettings.autoAck,
      inventoryAutoRunning,giftFlowActive,
      giftBlocks:Boolean(giftFlowActive&&(giftShopOpen()||giftOfferVisible())),
      clicks:autoAckCount,lastAttempt:autoAckLastAttempt,
      pending:{node:autoAckNodeInfo(rumorResultPendingNode),
        contextLength:rumorResultPendingContext.length,
        waitedMs:rumorResultPendingNode?Date.now()-rumorResultPendingSince:null},
      nodes:candidates.slice(0,20).map(node=>{
        const r=node.getBoundingClientRect();
        const ancestors=[];
        for(let a=node.parentElement,d=0;a&&d<12;d++,a=a.parentElement){
          ancestors.push({tag:a.tagName,cls:String(a.className||'').slice(0,120),
            textLength:puzzleAckText(a).length,
            hasTitle:[...a.querySelectorAll('h1,h2,h3,h4,strong,div,span,p')].some(el=>
              /^(?:ценные слухи|вчерашние слухи|слухи собраны)$/.test(puzzleAckText(el))&&puzzleAckVisible(el,true))});
          if(a===document.body)break;
        }
        return {...autoAckNodeInfo(node),
          hit:autoAckNodeInfo(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),ancestors};
      })
    },null,2);
  }
  $('autoAckReport').onclick=()=>{
    const report=autoAckDiagnostic();
    if(navigator.clipboard?.writeText)
      navigator.clipboard.writeText(report).then(()=>{
        $('autoAckReport').textContent='✓ Отчёт скопирован';
      }).catch(()=>window.prompt('Отчёт закрытия окон:',report));
    else window.prompt('Отчёт закрытия окон:',report);
  };
  function autoAckTick() {
    if (inventoryAutoRunning || ballRun) return;
    if (!uiSettings.autoAck) return;
    if (document.visibilityState !== 'visible') return;
    if (giftFlowActive && (giftShopOpen() || giftOfferVisible())) return;

    try {
      const match = rumorResultContinueButton() || puzzleAckFindButton();
      if (!match) {
        autoAckLastButton = null;
        autoAckLastContext = '';
        return;
      }
      const button = match.node;
      const context = match.context || puzzleAckContext(match.label);
      if (button === autoAckLastButton && context === autoAckLastContext)
        return;
      autoAckLastButton = button;
      autoAckLastContext = context;
      autoAckLastAttempt={time:new Date().toISOString(),
        kind:match.context?'rumor-result':'understood',
        target:autoAckNodeInfo(button)};
      puzzleAckDispatchClick(button);
      autoAckCount++;
      updateAutoAckStatus();
    } catch (error) {
      if(autoAckLastAttempt)autoAckLastAttempt.error=String(error.message||error);
      $('autoAckStatus').textContent =
        'Не удалось нажать «Понятно»: ' + error.message;
    }
  }

  // ===== ПАЗЛ: КНОПКА ДЕЙСТВИЯ В КАРТОЧКАХ ЛОКАЦИЙ =====
  const PUZZLE_ENEMY_MARKER =
    /^(?:можно\s+(?:отыскать|найти|встретить)|содержит|(?:включ[её]нная|выключ[её]нная|горящая)\s+лампочка)$/i;
  const PUZZLE_ACTION_UNSAFE =
    /покинуть\s+локацию|ты\s+покинешь\s+локацию|не\s+сможешь\s+сюда\s+вернуться|продолжить\s*\?|назад|отмена|₽|usdt|visa|mastercard|ежедневный\s+подарок|сделка\s+стратега|доля\s+капо|выбор\s+босса/i;
  const PUZZLE_ACTION_COST = /^(?:⚔\uFE0F?\s*|🗡\uFE0F?\s*)?(\d{1,5})$/u;
  function puzzleActionEligibleCost(node) {
    const text = puzzleAckText(node);
    const match = text.match(PUZZLE_ACTION_COST);
    return match ? Number(match[1]) : 0;
  }
  function puzzleActionButtonInDialog(dialog) {
    const rect = dialog.getBoundingClientRect();
    const actions = new Map();
    const priceLabels = dialog.querySelectorAll(
      'button,[role="button"],[class*="button"],[class*="Button"],div,span,strong'
    );
    for (const label of priceLabels) {
      const cost = puzzleActionEligibleCost(label);
      if (!cost || cost > 9999 || !puzzleAckVisible(label,true)) continue;
      if ([...label.children].some(child =>
        puzzleActionEligibleCost(child) === cost)) continue;
      let candidate = null;
      let node = label;
      for (let depth = 0; node && node !== dialog && depth < 5;
           depth++, node = node.parentElement) {
        const r = node.getBoundingClientRect();
        if (r.width < 70 || r.height < 30 ||
            r.width > rect.width * .85 ||
            r.height > rect.height * .24) continue;
        const cx = r.left + r.width/2;
        const cy = r.top + r.height/2;
        if (cy < rect.top + rect.height*.64 ||
            Math.abs(cx - (rect.left+rect.width/2)) > rect.width*.28) continue;
        if (!puzzleAckVisible(node)) continue;
        const hit = document.elementFromPoint(cx,cy);
        if (!hit || !(node === hit || node.contains(hit))) continue;
        const hasButtonClass = /button|btn|fight|battle|attack|action/i.test(
          String(node.className || '')
        );
        if (node.matches('button,[role="button"]') || hasButtonClass ||
            node.querySelector('img,svg,[class*="icon"],[class*="Icon"]')) {
          candidate = node;
          break;
        }
        if (!candidate) candidate = node;
      }
      if (!candidate) continue;
      if (!actions.has(candidate)) actions.set(candidate,cost);
    }
    return actions.size === 1
      ? {button:[...actions.keys()][0],cost:[...actions.values()][0]}
      : null;
  }
  function puzzleActionFindCard() {
    const headings = document.querySelectorAll('h1,h2,h3,h4,h5,div,span,p,strong');
    for (const heading of headings) {
      if (!PUZZLE_ENEMY_MARKER.test(puzzleAckText(heading)) ||
          !puzzleAckVisible(heading,true) ||
          [...heading.children].some(c =>
            PUZZLE_ENEMY_MARKER.test(puzzleAckText(c)))) continue;
      let dialog = heading.parentElement;
      for (let depth = 0; dialog && depth < 9;
           depth++, dialog = dialog.parentElement) {
        if (dialog === document.body || dialog === document.documentElement)
          break;
        const box = dialog.getBoundingClientRect();
        if (box.width < 185 || box.height < 185 ||
            box.height > innerHeight*1.1 ||
            box.width > innerWidth*1.1) continue;
        if (box.width >= innerWidth*.98 && box.height >= innerHeight*.92)
          break;
        const text = puzzleAckText(dialog);
        if (text.length < 55 || text.length > 2200) continue;
        if (PUZZLE_ACTION_UNSAFE.test(text)) continue;
        if (/лампочка/i.test(puzzleAckText(heading)) &&
            !/лампочка\s+горит|зажги\s+все\s+девять\s+лампочек/i.test(text))
          continue;
        const match = puzzleActionButtonInDialog(dialog);
        if (!match) continue;
        const title = text.split(
          /можно\s+(?:отыскать|найти|встретить)|содержит|лампочка\s+горит/i
        )[0].slice(-100).trim();
        return {...match,dialog,title:title || 'Карточка локации'};
      }
    }
    return null;
  }
  function puzzleActionTick() {
    if (!puzzleAckUntil || !uiSettings.puzzle || !uiSettings.autoPuzzleAction)
      return;
    if (Date.now() >= puzzleAckUntil) return;
    if (document.visibilityState !== 'visible') return;
    if (giftFlowActive && (giftShopOpen() || giftOfferVisible())) return;
    const match = puzzleActionFindCard();
    if (!match) {
      if (++puzzleActionMissingTicks >= 2) {
        puzzleActionUsed = false;
        puzzleActionLastDialog = null;
        puzzleActionLastTitle = '';
      }
      return;
    }
    puzzleActionMissingTicks = 0;
    if (puzzleActionUsed && puzzleActionLastTitle === match.title) return;
    puzzleActionUsed = true;
    puzzleActionLastDialog = match.dialog;
    puzzleActionLastTitle = match.title;
    try {
      puzzleAckDispatchClick(match.button);
      puzzleActionCount++;
      $('puzzleAckStatus').textContent =
        '🧩 Пазл: кнопка действия (' + match.cost +
        ' ресурсов); нажатий: ' + puzzleActionCount;
    } catch (error) {
      $('puzzleAckStatus').textContent =
        '🧩 Пазл: кнопка действия недоступна: ' + error.message;
    }
  }

  // ===== МЕСТО РАСКОПОК: АВТОНАЖАТИЕ =====
  // Ищет окно с заголовком «Место раскопок» и нажимает кнопку
  // с ценой в нижней части диалога. Работает по настройке
  // autoPuzzleAction (расходует ресурсы), независимо от сессии пазла.
  let digLastDialog = null;
  let digLastClickedAt = 0;
  let digLastClickedLabel = '';
  let digClickCount = 0;

  function digSiteFindButton() {
    const headings = document.querySelectorAll(
      'div,span,p,h1,h2,h3,h4,h5,strong'
    );
    for (const heading of headings) {
      if (puzzleAckText(heading) !== 'место раскопок' ||
          !puzzleAckVisible(heading, true)) continue;
      if ([...heading.children].some(c =>
          puzzleAckText(c) === 'место раскопок')) continue;

      let dialog = heading.parentElement;
      for (let depth = 0; dialog && depth < 9;
           depth++, dialog = dialog.parentElement) {
        if (dialog === document.body || dialog === document.documentElement)
          break;
        const box = dialog.getBoundingClientRect();
        if (box.width < 185 || box.height < 185 ||
            box.height > innerHeight * 1.1 ||
            box.width > innerWidth * 1.1) continue;
        if (box.width >= innerWidth * .98 && box.height >= innerHeight * .92)
          break;

        const text = puzzleAckText(dialog);
        if (text.length < 55 || text.length > 2200) continue;
        if (!/копни/i.test(text)) continue;

        if (/покинуть\s+локацию|ты\s+покинешь\s+локацию|не\s+сможешь\s+сюда\s+вернуться|отмена|₽|usdt|visa|mastercard/i.test(text))
          continue;

        const candidates = dialog.querySelectorAll(
          'button,[role="button"],[class*="button"],[class*="Button"],div,span'
        );
        for (const btn of candidates) {
          if (!puzzleAckVisible(btn) || btn.disabled ||
              btn.getAttribute('aria-disabled') === 'true') continue;
          if ([...btn.children].some(child =>
              /\d{1,5}\s*$/.test(puzzleAckText(child)))) continue;

          const btnText = puzzleAckText(btn);
          if (!/\d{1,5}\s*$/.test(btnText) || btnText.length > 40) continue;

          const r = btn.getBoundingClientRect();
          if (r.top < box.top + box.height * 0.55) continue;
          if (Math.abs((r.left + r.width / 2) -
              (box.left + box.width / 2)) > box.width * 0.32) continue;

          const hit = document.elementFromPoint(
            r.left + r.width / 2, r.top + r.height / 2
          );
          if (!hit || !(btn === hit || btn.contains(hit) || hit.contains(btn)))
            continue;

          return { button: btn, dialog, label: btnText };
        }
      }
    }
    return null;
  }

  function digSiteTick() {
    if (!uiSettings.autoDigSite) return;
    if (document.visibilityState !== 'visible') return;
    if (giftFlowActive && (giftShopOpen() || giftOfferVisible())) return;

    const match = digSiteFindButton();
    if (!match) {
      digLastDialog = null;
      digLastClickedLabel = '';
      return;
    }

    const now = Date.now();
    if (digLastDialog === match.dialog &&
        digLastClickedLabel === match.label &&
        now - digLastClickedAt < 4000) return;

    digLastDialog = match.dialog;
    digLastClickedLabel = match.label;
    digLastClickedAt = now;

    try {
      puzzleAckDispatchClick(match.button);
      digClickCount++;
      if (!$('puzzleAckStatus').classList.contains('hidden')) {
        $('puzzleAckStatus').textContent =
          '⛏️ Раскопки: нажато (' + match.label +
          '); всего: ' + digClickCount;
      }
    } catch (error) {
      // silent
    }
  }

  setInterval(() => {
    autoAckTick();
    puzzleActionTick();
    digSiteTick();
  }, 500);
  updateAutoAckStatus();

  function puzzleNote(text) {
    $('puzzleAckStatus').textContent = '🧩 Пазл: ' + text;
    $('puzzleAckStatus').classList.remove('hidden');
  }

  function puzzleSolver() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    for (const scope of [page, window]) {
      const solver = scope.__HK_PUZZLE_SOLVER__;
      if (solver && typeof solver.check === 'function') return solver;
    }
    return null;
  }

  $('puzzle').onclick = async () => {
    if (puzzleLoading) return;

    try {
      const solver = puzzleSolver();
      if (solver) {
        puzzleAckArm();
        puzzleNote('запускаю проверку игрового поля…');
        await solver.check();
        return;
      }
    } catch (error) {
      puzzleAckStop();
      puzzleNote('ошибка запуска — ' + (error.message || String(error)));
      return;
    }

    puzzleLoading = true;
    $('puzzle').textContent = '⏳ Загрузка...';
    puzzleNote('загружаю модуль с tk-clan.ru…');

    const script = document.createElement('script');
    let settled = false;
    let timer;
    const finish = error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.onload = script.onerror = null;
      script.remove();
      puzzleLoading = false;
      $('puzzle').textContent = '🧩 Запустить пазл';
      if (error) {
        puzzleAckStop();
        puzzleNote(error);
        return;
      }
      try {
        if (!puzzleSolver()) {
          puzzleAckStop();
          puzzleNote('файл загружен, но модуль не запустился. ' +
            'Возможна ошибка или изменение внешнего скрипта.');
          return;
        }
        puzzleAckArm();
        puzzleNote('модуль загружен. Если поле не решается, ' +
          'нажми «Запустить пазл» ещё раз.');
      } catch (error) {
        puzzleAckStop();
        puzzleNote('ошибка модуля — ' + (error.message || String(error)));
      }
    };

    timer = setTimeout(() => finish('модуль не ответил за 20 секунд. ' +
      'Проверь доступ к tk-clan.ru и попробуй ещё раз.'), 20000);
    script.onload = () => finish();
    script.onerror = () => finish('не удалось загрузить модуль с tk-clan.ru. ' +
      'Возможна блокировка браузером или недоступность сайта.');
    try {
      const nonce = document.querySelector('script[nonce]')?.nonce;
      if (nonce) script.nonce = nonce;
      script.src = PUZZLE_URL + '?' + Date.now();
      document.documentElement.appendChild(script);
    } catch (error) {
      finish('ошибка загрузки — ' + (error.message || String(error)));
    }
  };

  // ===== КУПОНЫ TELEGRAM =====

  function parseCoupons(html) {
    const doc = new DOMParser()
      .parseFromString(html, 'text/html');

    const result = [];

    for (const post of doc.querySelectorAll(
      '.tgme_widget_message_wrap'
    )) {
      const body = post.querySelector(
        '.tgme_widget_message_text'
      );

      if (!body) continue;

      const text = (
        body.innerText ||
        body.textContent ||
        ''
      )
        .replace(/\u00a0/g, ' ')
        .trim();

      if (
        !/hamster\s*king|хамстер\s*кинг|хомяк/i.test(text) ||
        !/купон|coupon|промокод|promo.?code/i.test(text)
      ) continue;

      const time = post.querySelector(
        'time[datetime]'
      );

      const timestamp = Date.parse(
        time?.getAttribute('datetime') || ''
      );

      if (!Number.isFinite(timestamp)) continue;

      let code = null;

      const patterns = [
        /(?:вводим|код\s*[:—–-]|купон\s*[:—–-]|промокод\s*[:—–-]|coupon\s*[:—–-]|promo\s*code\s*[:—–-])\s*[«"'`]?\s*([A-Za-z0-9_-]{4,32})/i,
        /\b(HK[A-Z0-9]{3,30})\b/
      ];

      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (!match) continue;

        const value = match[1];

        if (
          !/^(hamster|king|coupon|promo|code|вводим)$/i
            .test(value)
        ) {
          code = value;
          break;
        }
      }

      if (!code) continue;

      const link = post.querySelector(
        '.tgme_widget_message_date'
      )?.getAttribute('href') || CHANNEL_URL;

      result.push({ code, timestamp, link });
    }

    result.sort((a, b) => b.timestamp - a.timestamp);

    return result.filter(
      (item, index, array) =>
        array.findIndex(
          other => other.code === item.code
        ) === index
    );
  }

  function renderCoupons() {
    const state=couponState.replace(/\s+/g,' ').trim();
    $('couponStatus').textContent = state;
    $('quickCouponStatus').textContent = couponItems.length&&!loadingCoupons
      ? 'Нажми на код для копирования' : state;
    $('quickCouponStatus').title = state;
    $('couponRefresh').disabled = $('quickCouponRefresh').disabled = loadingCoupons;
    for(const container of [$('coupons'),$('quickCoupons')]){
      container.replaceChildren();

      for (const [index, item] of couponItems.entries()) {
        if (index) container.appendChild(document.createTextNode(', '));
        const code = document.createElement('button');
        code.type = 'button';
        code.className = 'coupon-code';
        code.textContent = item.code;
        code.title = 'Скопировать ' + item.code;
        code.setAttribute('aria-label', 'Скопировать купон ' + item.code);
        code.onclick = async () => {
          try {
            await navigator.clipboard.writeText(item.code);
            $('couponStatus').textContent = '✓ Скопирован: ' + item.code;
            $('quickCouponStatus').textContent = '✓ Скопирован: ' + item.code;
            positionQuickActions();
          } catch {
            window.prompt('Скопируй купон:', item.code);
          }
        };
        container.appendChild(code);
      }
    }
    positionQuickActions();
  }

  async function loadCoupons() {
    if (loadingCoupons) return;

    loadingCoupons = true;
    couponState = 'Проверяю публикации Telegram...';
    renderCoupons();

    try {
      const html = await request(
        TELEGRAM_URL + '?t=' + Date.now()
      );

      const now = Date.now();
      const cutoff = now - 48 * 60 * 60 * 1000;

      couponItems = parseCoupons(html)
        .filter(item =>
          item.timestamp >= cutoff &&
          item.timestamp <= now + 60000
        )
        .slice(0, 5);

      couponState = couponItems.length
        ? (
          `Найдено: ${couponItems.length}.\n` +
          'Действие купонов не подтверждено.'
        )
        : (
          'За последние 48 часов купоны ' +
          'в доступных сообщениях не найдены.\n' +
          'Проверь канал вручную.'
        );

    } catch (error) {
      couponItems = [];

      couponState =
        'Telegram недоступен: ' +
        error.message +
        '. Открой канал по ссылке.';

    } finally {
      loadingCoupons = false;
      renderCoupons();
    }
  }

  $('couponRefresh').onclick = loadCoupons;
  $('quickCouponRefresh').onclick = loadCoupons;

  const COUPON_CHECK_INTERVAL_MS = 30 * 60 * 1000;
  setInterval(() => {
    if (document.visibilityState === 'visible') loadCoupons();
  }, COUPON_CHECK_INTERVAL_MS);

  let lastCouponAutoCheck = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastCouponAutoCheck < COUPON_CHECK_INTERVAL_MS) return;
    lastCouponAutoCheck = Date.now();
    loadCoupons();
  });


  // ===== БЕЗОПАСНЫЙ СБОР БЕСПЛАТНЫХ ПОДАРКОВ =====
  let giftBusy = false;
  let giftClicks = 0;
  const giftClickedLabels = new WeakMap();
  const giftAwaitingChanges = new Set();
  function giftObserveButtonChanges() {
    for (const button of giftAwaitingChanges) {
      if (!button.isConnected ||
          giftText(button) !== giftClickedLabels.get(button)) {
        giftClickedLabels.delete(button);
        giftAwaitingChanges.delete(button);
      }
    }
  }
  function giftActionReady(button) {
    return button && !giftClickedLabels.has(button);
  }
  function giftMarkClicked(button) {
    giftClickedLabels.set(button, giftText(button));
    giftAwaitingChanges.add(button);
  }
  const giftStatus = message => { $('giftStatus').textContent = message; };
  const giftVisible = (element, allowText = false) => {
    if (!element || !element.isConnected) return false;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 3 && rect.height > 3 &&
      rect.bottom > 0 && rect.top < innerHeight &&
      rect.right > 0 && rect.left < innerWidth &&
      style.display !== 'none' && style.visibility !== 'hidden' &&
      style.opacity !== '0' &&
      (allowText || style.pointerEvents !== 'none');
  };
  const giftText = element => (element?.innerText || element?.textContent || '')
    .replace(/\s+/g, ' ').trim().toLowerCase();
  function giftSection(button) {
    let node = button.parentElement;
    for (let depth = 0; node && depth < 7; depth++, node = node.parentElement) {
      const text = giftText(node);
      if (text.length > 1400) break;
      if (/vip\s*30|купить|стоимость|цена|оплатить|пополнить|₽|\$|usdt/i.test(text)) return null;
      if (/ежедневный подарок|получить\s*\(\s*\d+\s*\/\s*5\s*\)/i.test(text)) return 'daily';
      if (/подарки/i.test(text) && /получить/i.test(text) && text.length < 900) return 'gifts';
    }
    return null;
  }
  function giftShopOpen() {
    return Array.from(document.querySelectorAll('h1,h2,h3,h4,div,span,p'))
      .some(el => el.children.length < 4 && giftVisible(el,true) &&
        /ежедневный подарок/i.test(giftText(el)) && giftText(el).length < 90);
  }
  function giftCandidate() {
    if (!giftShopOpen()) return null;
    const buttons = Array.from(document.querySelectorAll(
      'button,[role="button"],[class*="button"],[class*="Button"]'
    )).filter(element => {
      if (element.matches('button,[role="button"]')) return true;
      if (element.closest('button,[role="button"]')) return false;
      return ![...element.querySelectorAll('button,[role="button"]')]
        .some(child => giftText(child) === giftText(element));
    });
    for (const button of buttons) {
      if (!giftVisible(button) || button.disabled || button.getAttribute('aria-disabled') === 'true') continue;
      const label = giftText(button);
      if (!/^получить(?:\s*\(\s*\d+\s*\/\s*5\s*\))?$/.test(label)) continue;
      const kind = giftSection(button);
      if (!kind) continue;
      if (kind === 'daily') return button;
    }
    for (const button of buttons) {
      if (!giftVisible(button) || button.disabled || button.getAttribute('aria-disabled') === 'true') continue;
      if (giftText(button) !== 'получить' || giftSection(button) !== 'gifts') continue;
      return button;
    }
    return null;
  }
  let giftManualUntil = 0;
  let giftFlowActive = false;
  const GIFT_OFFER_TITLE = /сделка стратега|доля капо|выбор босса/i;
  function giftOfferTitleVisible() {
    return Array.from(document.querySelectorAll('div,span,h1,h2,h3'))
      .some(el => el.children.length < 4 && giftVisible(el,true) &&
        GIFT_OFFER_TITLE.test(giftText(el)) && giftText(el).length < 90);
  }
  function giftSkipInOfferContext(node) {
    let parent = node.parentElement;
    for (let depth = 0; parent && depth < 9;
         depth++, parent = parent.parentElement) {
      if (parent === document.body || parent === document.documentElement)
        break;
      const text = giftText(parent);
      if (text.length > 1600) break;
      if (/покинуть локацию|не сможешь сюда вернуться|удалить аккаунт/i.test(text))
        return false;
      if (GIFT_OFFER_TITLE.test(text)) return true;
      if (parent.matches(
        '[role="dialog"],[aria-modal="true"],[class*="modal"],[class*="Modal"],[class*="popup"],[class*="Popup"]'
      )) {
        return !/ежедневный подарок|поздравляем,? получено/i.test(text) &&
          /предложени|скидк|купить|платн|цена|стоимость|vip|₽|usdt/i.test(text);
      }
    }
    return false;
  }
  function giftSafeSkipControl(button, label) {
    if (!button || !giftVisible(button) || button.disabled ||
        button.getAttribute('aria-disabled') === 'true' ||
        button.hasAttribute('disabled') ||
        button.classList?.contains('disabled') ||
        getComputedStyle(button).cursor === 'not-allowed' ||
        giftText(button) !== label) return false;
    const childLabel = [...button.querySelectorAll('span,div')].find(child =>
      giftText(child) === label && giftVisible(child,true) &&
      giftSkipInOfferContext(child));
    return giftSkipInOfferContext(button) || Boolean(childLabel);
  }
  function giftSafeAdvanceTarget() {
    if (!giftFlowActive) return null;
    const buttons = [...document.querySelectorAll('button,[role="button"]')];
    const skip = buttons.filter(button =>
      giftSafeSkipControl(button,'пропустить'));
    if (skip.length === 1) return skip[0];
    if (skip.length > 1) return null;
    const next = buttons.filter(button =>
      giftSafeSkipControl(button,'продолжить'));
    if (next.length === 1) return next[0];
    if (next.length > 1) return null;
    if (buttons.some(button =>
        /^(пропустить|продолжить)$/.test(giftText(button)))) return null;

    const fallback = new Set();
    for (const node of document.querySelectorAll('div,span,a')) {
      const label = giftText(node);
      if (label !== 'пропустить' && label !== 'продолжить') continue;
      if (buttons.some(button => button.contains(node))) continue;
      const control = node.closest('[class*="button"],[class*="Button"],[class*="btn"]');
      if (!control || control.matches('button,[role="button"]') ||
          !/button|btn/i.test(String(control.className||''))) continue;
      if (giftSafeSkipControl(control,label)) fallback.add(control);
    }
    return fallback.size === 1 ? [...fallback][0] : null;
  }
  function giftOfferVisible() {
    if (!giftFlowActive) return false;
    if (giftSafeAdvanceTarget()) return true;
    if (!giftOfferTitleVisible()) return false;
    const candidate = giftCandidate();
    if (candidate) {
      const rect = candidate.getBoundingClientRect();
      const hit = document.elementFromPoint(
        rect.left + rect.width / 2, rect.top + rect.height / 2
      );
      if (hit && (candidate === hit || candidate.contains(hit))) return false;
    }
    return true;
  }
  function giftDispatchClick(target) {
    const rect = target.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const hit = document.elementFromPoint(x, y);
    if (!hit || (!target.contains(hit) && !hit.contains(target))) return false;
    const actual = hit.closest('button,[role="button"],a') || hit;
    const common = {bubbles:true,cancelable:true,clientX:x,clientY:y,button:0};
    if (typeof PointerEvent === 'function') {
      actual.dispatchEvent(new PointerEvent('pointerdown',{
        ...common,pointerId:1,pointerType:'mouse',isPrimary:true,buttons:1
      }));
    }
    actual.dispatchEvent(new MouseEvent('mousedown',{...common,buttons:1}));
    if (typeof PointerEvent === 'function') {
      actual.dispatchEvent(new PointerEvent('pointerup',{
        ...common,pointerId:1,pointerType:'mouse',isPrimary:true,buttons:0
      }));
    }
    actual.dispatchEvent(new MouseEvent('mouseup',{...common,buttons:0}));
    if (typeof actual.click === 'function') actual.click();
    else actual.dispatchEvent(new MouseEvent('click',{...common,buttons:0}));
    return true;
  }
  const giftSkipAttempts = new WeakMap();
  function giftClickSafeSkip(target) {
    if (target.matches('button,[role="button"]') &&
        giftSafeSkipControl(target,giftText(target))) {
      target.click();
      return true;
    }
    return giftDispatchClick(target);
  }
  function advanceGiftOffer() {
    if (!giftOfferVisible()) {
      return false;
    }
    const target = giftSafeAdvanceTarget();
    if (!target) {
      giftStatus('Ожидаю исчезновения таймера на кнопке «Пропустить»…');
      return true;
    }
    const now = Date.now();
    let attempt = giftSkipAttempts.get(target);
    if (attempt && now - attempt.started > 25000) attempt = null;
    if (!giftActionReady(target)) {
      if (!attempt || now - attempt.last < 4000 || attempt.count >= 3) {
        giftStatus(attempt?.count >= 3
          ? '«Пропустить» не реагирует после 3 попыток. См. отчёт подарков.'
          : 'Жду реакции на «Пропустить»…');
        return true;
      }
      giftClickedLabels.delete(target);
      giftAwaitingChanges.delete(target);
    }
    if (giftClickSafeSkip(target)) {
      giftMarkClicked(target);
      giftSkipAttempts.set(target,{
        count:(attempt?.count || 0) + 1,
        started:attempt?.started || now,
        last:now
      });
      giftStatus('Нажал «Пропустить» без покупки. Проверяю следующий подарок…');
    } else {
      giftStatus('Кнопка пропуска перекрыта. Не нажимаю другие элементы.');
    }
    return true;
  }
  function confirmReceivedGift() {
    const heading = Array.from(document.querySelectorAll('div,span,h1,h2,h3,h4'))
      .find(el => el.children.length < 4 && giftVisible(el,true) &&
        /ежедневный подарок/i.test(giftText(el)) && giftText(el).length < 80);
    const received = Array.from(document.querySelectorAll('div,span,p'))
      .find(el => el.children.length < 4 && giftVisible(el,true) &&
        /поздравляем,? получено/i.test(giftText(el)) && giftText(el).length < 100);
    if (!heading || !received) return false;
    const target = Array.from(document.querySelectorAll('button,[role="button"],div,span'))
      .find(el => giftVisible(el) && giftText(el) === 'понятно' &&
        !Array.from(el.children).some(child => giftText(child) === 'понятно') &&
        !el.disabled && el.getAttribute('aria-disabled') !== 'true');
    if (!target) {
      giftStatus('Награда получена. Ожидаю кнопку «Понятно»…');
      return true;
    }
    if (!giftActionReady(target)) {
      giftStatus('Ожидаю закрытия подтверждения награды…');
      return true;
    }
    if (giftDispatchClick(target)) {
      giftMarkClicked(target);
      giftFlowActive = false;
      giftStatus('Награда подтверждена. Проверяю следующий подарок…');
    } else {
      giftStatus('Кнопка «Понятно» перекрыта. Не нажимаю другие элементы.');
    }
    return true;
  }

  async function collectGifts(manual = false) {
    if (giftBusy) return;
    if (manual) giftManualUntil = Date.now() + 15 * 60 * 1000;
    if (!manual && !uiSettings.autoGifts && Date.now() > giftManualUntil && !giftFlowActive) return;
    giftObserveButtonChanges();
    if (confirmReceivedGift()) return;
    if (advanceGiftOffer()) return;
    if (!giftShopOpen()) {
      giftStatus('Ожидаю открытый магазин: «Ежедневный подарок».');
      return;
    }
    if (giftClicks >= 30) {
      giftStatus('Лимит 30 нажатий за сессию. Перезагрузи страницу для повтора.');
      return;
    }
    const button = giftCandidate();
    if (!button) {
      const labels = [...document.querySelectorAll(
        'button,[role="button"],[class*="button"],[class*="Button"]'
      )].filter(x => giftVisible(x,true)).map(giftText).filter(x =>
        /получить|таймер|^\d{1,2}:\d{2}(?::\d{2})?$/.test(x)
      ).slice(0,8);
      giftStatus(labels.length
        ? 'Жду доступную «Получить»: ' + labels.join('; ').slice(0,100)
        : 'Кнопка «Получить» не найдена. См. «Отчёт подарков» в диагностике.');
      return;
    }
    if (!giftActionReady(button)) {
      giftStatus('Жду изменения кнопки после предыдущего получения…');
      return;
    }
    const rect = button.getBoundingClientRect();
    const underPointer = document.elementFromPoint(
      rect.left + rect.width / 2, rect.top + rect.height / 2
    );
    if (!underPointer || !button.contains(underPointer)) {
      giftStatus('Кнопка закрыта другим окном. Ожидаю доступности…');
      return;
    }
    giftBusy = true;
    try {
      giftMarkClicked(button);
      giftFlowActive = true;
      if (button.matches('button,[role="button"]')) {
        button.click();
      } else if (!giftDispatchClick(button)) {
        giftFlowActive = false;
        giftClickedLabels.delete(button);
        giftAwaitingChanges.delete(button);
        giftStatus('Кнопка «Получить» недоступна для нажатия.');
        return;
      }
      giftClicks++;
      giftStatus('Попыток получения: ' + giftClicks + '. Проверяю следующую награду…');
    } catch (error) {
      giftFlowActive = false;
      giftClickedLabels.delete(button);
      giftAwaitingChanges.delete(button);
      giftStatus('Не удалось нажать: ' + error.message);
    } finally {
      giftBusy = false;
    }
  }
  $('giftRun').onclick = () => collectGifts(true);
  function giftAutoTick() {
    if (uiSettings.autoGifts || Date.now() < giftManualUntil) collectGifts();
  }
  setInterval(giftAutoTick,600);
  function giftAutoResume() {
    if (uiSettings.autoGifts || Date.now() < giftManualUntil)
      setTimeout(giftAutoTick,100);
  }
  document.addEventListener('visibilitychange',giftAutoResume);
  document.addEventListener('resume',giftAutoResume);
  window.addEventListener('focus',giftAutoResume);
  window.addEventListener('pageshow',giftAutoResume);

  function giftDiagnosticReport() {
    const buttons = [...document.querySelectorAll(
      'button,[role="button"],[class*="button"],[class*="Button"]'
    )].filter(x => /получить|пропустить|продолжить|понятно|\d+:\d+/.test(
      giftText(x)
    )).slice(0,25).map(element => ({
      text:giftText(element).slice(0,90),
      tag:element.tagName,
      cls:String(element.className || '').slice(0,100),
      visible:giftVisible(element),
      disabled:Boolean(element.disabled) ||
        element.getAttribute('aria-disabled') === 'true',
      section:giftSection(element)
    }));
    return JSON.stringify({
      version:SCRIPT_VERSION,
      browser:navigator.userAgent.slice(0,180),
      pageVisibility:document.visibilityState,
      autoGifts:uiSettings.autoGifts,
      manualActive:Date.now()<giftManualUntil,
      flowActive:giftFlowActive,
      offerDetected:giftOfferVisible(),
      offerTitleDetected:giftOfferTitleVisible(),
      skipCandidateFound:Boolean(giftSafeAdvanceTarget()),
      actualSkipButtons:[...document.querySelectorAll(
        'button,[role="button"]'
      )].filter(el => /^(пропустить|продолжить)$/.test(giftText(el)))
        .slice(0,8).map(el => ({
          text:giftText(el),
          cls:String(el.className||'').slice(0,110),
          visible:giftVisible(el),
          context:giftSkipInOfferContext(el),
          safe:giftSafeSkipControl(el,giftText(el)),
          childContexts:[...el.querySelectorAll('span,div')].slice(0,5)
            .map(c => ({
              text:giftText(c).slice(0,40),
              context:giftSkipInOfferContext(c)
            }))
        })),
      visibleSkipLabels:[...document.querySelectorAll(
        'button,[role="button"],div,span,a'
      )].filter(el => {
        const label = giftText(el);
        return (label === 'пропустить' || label === 'продолжить') &&
          giftVisible(el,true) &&
          ![...el.children].some(child => giftText(child) === label);
      }).slice(0,8).map(el => ({
        text:giftText(el),
        tag:el.tagName,
        cls:String(el.className || '').slice(0,110),
        inOfferContext:giftSkipInOfferContext(el)
      })),
      clicks:giftClicks,
      shopDetected:giftShopOpen(),
      candidateFound:Boolean(giftCandidate()),
      currentStatus:$('giftStatus').textContent,
      buttons
    },null,2);
  }
  $('giftScanCopy').onclick = () => {
    const report = giftDiagnosticReport();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(report).then(() =>
        giftStatus('Отчёт подарков скопирован. Пришли его в чат.')
      ).catch(() => window.prompt('Скопируй отчёт подарков:',report));
    } else {
      window.prompt('Скопируй отчёт подарков:',report);
    }
  };


  // ===== ИНВЕНТАРЬ: АВТООТКРЫТИЕ СЛЕДУЮЩИХ СУНДУКОВ =====
  // Проверяем тип предмета до нажатия кнопок открытия.
  let inventoryAutoRunning=false;
  let inventoryAutoSession=null;
  const inventoryText=el=>String(el?.innerText||el?.textContent||'')
    .replace(/\s+/g,' ').trim().toLowerCase();
  function inventoryVisible(el){
    if(!el?.isConnected)return false;
    const r=el.getBoundingClientRect(),css=getComputedStyle(el);
    return r.width>0&&r.height>0&&r.right>0&&r.bottom>0&&
      r.left<innerWidth&&r.top<innerHeight&&css.display!=='none'&&
      css.visibility!=='hidden'&&css.opacity!=='0';
  }
  function inventoryShown(){
    return [...document.querySelectorAll('div,span,button,h1,h2,h3')]
      .some(el=>el.children.length<3&&inventoryVisible(el)&&
        /(?:^|\s)инвентарь(?:\s|$)/i.test(inventoryText(el)) && inventoryText(el).length<80);
  }
  function inventoryCount(card){
    if(!card||!inventoryVisible(card))return null;
    const labels=[inventoryText(card),...[...card.querySelectorAll('span,div,strong')]
      .filter(el=>el.children.length<2&&inventoryVisible(el)).map(inventoryText)];
    const raw=labels.find(t=>/^\d{1,7}(?:[.,]\d{1,2})?\s*[kкmм]?$/i.test(t));
    const m=raw?.replace(/\s/g,'').match(/^(\d+(?:[.,]\d+)?)([kкmм]?)$/i);
    if(!m)return null;
    return Math.round(Number(m[1].replace(',','.'))*
      (/[kк]/i.test(m[2])?1000:/[mм]/i.test(m[2])?1000000:1));
  }
  function inventoryFingerprint(card){
    const img=card.querySelector('img[src],image[href]');
    if(img)return img.currentSrc||img.src||img.getAttribute('href')||'';
    for(const el of [card,...card.querySelectorAll('*')].slice(0,20)){
      const bg=getComputedStyle(el).backgroundImage;
      if(bg&&bg!=='none')return bg;
    }
    return '';
  }
  function inventoryGridFromClick(target){
    // В том числе последний сундук и короткие подписи количества.
    const item=target?.closest?.('.inventory-item');
    if(item){
      const cards=inventoryAllCards();
      if(cards.includes(item))return {clicked:item,first:cards[0]};
    }
    // В адаптивной мобильной сетке карточки могут лежать в разных
    // контейнерах. Не требуем общего parentElement у всех пяти.
    const square=el=>{
      if(!inventoryVisible(el))return false;
      const r=el.getBoundingClientRect();
      return r.width>=48&&r.width<=240&&r.height>=52&&r.height<=250;
    };
    const clickedCandidates=[];
    for(let n=target,i=0;n&&n!==document.body&&i<12;n=n.parentElement,i++){
      if(square(n)&&inventoryCount(n)!==null)clickedCandidates.push(n);
    }
    if(!clickedCandidates.length)return null;
    for(const clicked of clickedCandidates){
      const base=clicked.getBoundingClientRect();
      for(let parent=clicked.parentElement,depth=0;parent&&depth<8;
          parent=parent.parentElement,depth++){
        if(parent===document.body)break;
        const box=parent.getBoundingClientRect();
        if(box.width<base.width*3.1)continue;
        const matches=[];
        for(const el of parent.querySelectorAll('div,button,[role="button"],li')){
          if(!square(el)||inventoryCount(el)===null)continue;
          const r=el.getBoundingClientRect();
          if(Math.abs(r.width-base.width)>Math.max(15,base.width*.28)||
             Math.abs(r.height-base.height)>Math.max(16,base.height*.35))continue;
          if(matches.some(item=>item.el.contains(el)))continue;
          const index=matches.findIndex(item=>el.contains(item.el));
          if(index>=0)matches.splice(index,1);
          matches.push({el,x:r.left,y:r.top});
        }
        if(matches.length<4)continue;
        const inClicked=matches.find(item=>item.el===clicked||item.el.contains(clicked));
        if(!inClicked)continue;
        const top=Math.min(...matches.map(item=>item.y));
        const row=matches.filter(item=>Math.abs(item.y-top)<Math.max(14,base.height*.2))
          .sort((a,b)=>a.x-b.x);
        if(row.length<4)continue;
        const first=row[0].el;
        if(!first.isConnected||inventoryCount(first)===null)continue;
        return {clicked:inClicked.el,first};
      }
    }
    return null;
  }
  // Игровая панель использует DIV-кнопки, а «Открыть» является
  // заголовком, а не HTML button. Ищем минимальный видимый контейнер,
  // где одновременно есть «Открыть», «x1» и «Все»/числовая партия.
  const INVENTORY_AMOUNT_LABEL=/^(?:все|x\s*\d{1,5}|\d{1,5})$/i;
  function inventoryAmountLabels(scope){
    const nodes=[scope,...scope.querySelectorAll('button,[role="button"],div,span,a')];
    return nodes.filter(el=>inventoryVisible(el) &&
      INVENTORY_AMOUNT_LABEL.test(inventoryText(el)) &&
      ![...el.children].some(child =>
        INVENTORY_AMOUNT_LABEL.test(inventoryText(child))));
  }
  function inventoryDialog(){
    const labels=[...document.querySelectorAll(
      'div,span,h2,h3,h4,strong,p'
    )].filter(el=>inventoryVisible(el)&&el.children.length<4&&
      inventoryText(el)==='открыть');
    for(const title of labels){
      for(let box=title.parentElement,d=0;box&&d<11;
          box=box.parentElement,d++){
        if(box===document.body||box===document.documentElement)break;
        const r=box.getBoundingClientRect();
        if(r.width<180||r.height<90||r.width>innerWidth*1.1||
           r.height>innerHeight*1.1)continue;
        const choices=inventoryAmountLabels(box);
        const values=choices.map(inventoryText);
        // Должна присутствовать минимум пара команд количества.
        if(choices.length<2||!values.some(v=>/^x?\s*1$/i.test(v)) ||
           !values.some(v=>v==='все'||/^x?\s*(?:100|1000|\d{2,5})$/i.test(v)))
          continue;
        // Не взаимодействуем с магазином и платными предложениями.
        const text=inventoryText(box);
        if(/оплатить|купить за|₽|usdt|visa|mastercard|пополнить баланс/i.test(text))
          continue;
        return box;
      }
    }
    return null;
  }
  function inventoryAmountControl(label,dialog){
    if(!label||!dialog)return null;
    const caption=inventoryText(label);
    let candidate=null;
    for(let el=label,d=0;el&&el!==dialog&&d<6;
        el=el.parentElement,d++){
      if(!inventoryVisible(el)||el.disabled||
         el.getAttribute('aria-disabled')==='true'||
         el.hasAttribute('disabled')||
         /(?:^|[\s_-])disabled(?:$|[\s_-])/i.test(String(el.className||''))||
         getComputedStyle(el).pointerEvents==='none')return null;
      if(!candidate&&inventoryText(el)===caption&&(
         el.matches('button,[role="button"],[onclick],a') ||
         /(?:button|btn|quantity|amount|action)/i.test(String(el.className||'')) ||
         getComputedStyle(el).cursor==='pointer'))candidate=el;
    }
    // Без уверенно определённой кликабельной обёртки не нажимаем.
    return candidate;
  }
  function inventoryBatchButton(dialog,availableCount=Infinity){
    if(!dialog)return null;
    const choices=inventoryAmountLabels(dialog).map(el=>{
      const label=inventoryText(el);
      const btn=inventoryAmountControl(el,dialog);
      const m=label.match(/^x?\s*(\d{1,5})$/i);
      return btn?{btn,label,quantity:label==='все'?Infinity:m?Number(m[1]):0}:null;
    }).filter(Boolean).filter(c=>c.quantity>0&&
      (c.label==='все'||c.quantity<=availableCount));
    const unique=[...new Map(choices.map(c=>[c.btn,c])).values()]
      .sort((a,b)=>b.quantity-a.quantity||
        a.btn.getBoundingClientRect().left-b.btn.getBoundingClientRect().left);
    return unique[0]?.btn||null;
  }
  function inventoryClose(dialog){
    if(!dialog)return false;
    // Игровой крестик в правой верхней части внешнего окна.
    // Сначала ищем короткую явную метку закрытия и выбираем
    // её самый близкий интерактивный предок внутри карточки.
    const ancestors=[];
    for(let node=dialog,d=0;node&&d<7;node=node.parentElement,d++){
      if(node===document.body||node===document.documentElement)break;
      const r=node.getBoundingClientRect();
      if(d>0&&r.height>innerHeight*.96)break;
      ancestors.push(node);
    }
    for(const scope of ancestors){
      const box=scope.getBoundingClientRect();
      const options=[...scope.querySelectorAll(
        'button,[role="button"],div,span,a,[class*="close"],[class*="Close"],[aria-label]'
      )].filter(el=>{
        if(!inventoryVisible(el))return false;
        const r=el.getBoundingClientRect();
        const t=inventoryText(el);
        const c=String(el.className||'')+' '+String(el.getAttribute('aria-label')||'');
        const explicit=/^(?:×|✕|✖|x)$/i.test(t) ||
          /(?:^|[\s_-])close(?:$|[\s_-])|закрыть/i.test(c);
        return explicit && r.width>=10&&r.width<=95&&
          r.height>=10&&r.height<=95 &&
          r.left>box.left+box.width*.55 &&
          r.top>=box.top-15 &&
          r.top<box.top+Math.min(190,box.height*.4);
      });
      if(!options.length)continue;
      const clickables=new Set();
      for(const el of options){
        const rect=el.getBoundingClientRect();
        const hit=document.elementFromPoint(
          rect.left+rect.width/2,rect.top+rect.height/2);
        if(!hit || !(el===hit||el.contains(hit)||hit.contains(el)))continue;
        const control=hit.closest('button,[role="button"],[class*="close"],[class*="Close"],[onclick]') ||
          el.closest('button,[role="button"],[class*="close"],[class*="Close"],[onclick]') ||
          hit;
        if(scope.contains(control)&&inventoryVisible(control))clickables.add(control);
      }
      if(clickables.size!==1)continue;
      const target=[...clickables][0];
      // В React обработчик может быть на родителе SVG/span.
      target.click();
      return true;
    }
    return false;
  }
  function inventoryAllCards(){
    // Количество в реальной разметке: span.inventory-item__quantity.
    const seen=new Set(),result=[];
    for(const q of document.querySelectorAll('[class*="inventory-item__quantity"]')){
      if(!inventoryVisible(q))continue;
      let card=q.parentElement;
      for(let i=0;card&&i<7;i++,card=card.parentElement){
        if(String(card.className||'').split(/\s+/).includes('inventory-item'))
          break;
      }
      if(!card||card===document.body||seen.has(card)||
         !inventoryVisible(card)||inventoryCount(card)===null)continue;
      const r=card.getBoundingClientRect();
      if(r.width<45||r.height<45||r.width>250||r.height>270)continue;
      seen.add(card);result.push({card,x:r.left,y:r.top});
    }
    result.sort((a,b)=>Math.abs(a.y-b.y)<15?a.x-b.x:a.y-b.y);
    return result.map(x=>x.card);
  }
  let inventoryLastDiagnostic='Нажми на сундук в инвентаре';
  let inventoryLastSession=null;
  function inventoryAutoStatus(msg){
    $('inventoryAutoStatus').textContent=msg;
  }
  inventoryAutoStatus(uiSettings.autoInventoryCases?'Нажми на сундук':'Выключено');
  function inventoryDiagnostic(){
    return JSON.stringify({
      version:SCRIPT_VERSION,
      inventoryDetected:inventoryShown(),
      running:inventoryAutoRunning,
      phase:inventoryAutoSession?.phase||'idle',
      previousPhase:inventoryLastSession?.phase||null,
      previousStopReason:inventoryLastSession?.reason||null,
      closeAttempts:inventoryAutoSession?.closeAttempts||0,
      previousCloseAttempts:inventoryLastSession?.closeAttempts||0,
      currentDialogOpen:Boolean(inventoryDialog()),
      firstCount:inventoryCount(inventoryAutoSession?.first),
      typesDone:inventoryAutoSession?.typesDone||0,
      typeIndex:inventoryAutoSession?.typeIndex||0,
      inventoryCards:inventoryAllCards().slice(0,10).map(inventoryCount),
      isChestDialog:Boolean(inventoryDialog()),
      dialogDetected:Boolean(inventoryDialog()),
      openingLabels:[...document.querySelectorAll('div,span,h2,h3,h4,strong,p')]
        .filter(el=>inventoryVisible(el)&&inventoryText(el)==='открыть')
        .slice(0,6).map(el=>({tag:el.tagName,cls:String(el.className||'').slice(0,80)})),
      amountLabels:[...document.querySelectorAll('button,[role="button"],div,span')]
        .filter(el=>inventoryVisible(el)&&INVENTORY_AMOUNT_LABEL.test(inventoryText(el))&&
          ![...el.children].some(c=>INVENTORY_AMOUNT_LABEL.test(inventoryText(c))))
        .slice(0,12).map(el=>({text:inventoryText(el),tag:el.tagName,
          cls:String(el.className||'').slice(0,90),cursor:getComputedStyle(el).cursor})),
      lastAction:inventoryLastDiagnostic,
      status:$('inventoryAutoStatus').textContent
    },null,2);
  }
  $('inventoryAutoReport').onclick=()=>{
    const report=inventoryDiagnostic();
    if(navigator.clipboard?.writeText)
      navigator.clipboard.writeText(report).then(()=>
        inventoryAutoStatus('Отчёт скопирован — пришли его в чат')
      ).catch(()=>window.prompt('Отчёт инвентаря:',report));
    else window.prompt('Отчёт инвентаря:',report);
  };
  function inventoryAutoStop(msg='Остановлено'){
    if(inventoryAutoSession){
      inventoryLastSession={
        phase:inventoryAutoSession.phase,
        closeAttempts:inventoryAutoSession.closeAttempts||0,
        typesDone:inventoryAutoSession.typesDone||0,
        typeIndex:inventoryAutoSession.typeIndex||0,
        reason:msg
      };
    }
    inventoryAutoRunning=false;
    inventoryAutoSession=null;
    inventoryLastDiagnostic=msg;
    inventoryAutoStatus(msg);
  }
  function inventorySameFirst(a){
    return a.first?.isConnected&&inventoryVisible(a.first)&&
      (!a.fingerprint||inventoryFingerprint(a.first)===a.fingerprint);
  }
  function inventoryNextType(a,reason){
    a.typesDone++;
    a.first=null;
    a.fingerprint='';
    a.phase='nextClose';
    a.changedAt=Date.now();
    a.closeAttempts=0;
    a.nextCloseClickedAt=0;
    a.ackClicked=false;
    inventoryLastDiagnostic='Тип '+a.typesDone+' завершён: '+reason;
    inventoryAutoStatus('Кейс закончился, ищу следующий');
  }
  function inventoryAutoTick(){
    const a=inventoryAutoSession;
    if(!inventoryAutoRunning||!a)return;
    if(!uiSettings.autoInventoryCases||!inventoryShown()||
       document.visibilityState!=='visible'){
      inventoryAutoStop('Остановлено: инвентарь закрыт или вкладка скрыта');
      return;
    }
    const now=Date.now();
    if(now-a.changedAt>14000){
      inventoryAutoStop('Остановлено: нет ответа игры на текущем этапе');
      return;
    }
    const modal=inventoryDialog();
    const switching=['nextClose','nextSelect','nextVerify'].includes(a.phase);
    if(!switching){
      // После «Все» старая DOM-карточка исчезает, следующая
      // передвигается на её место. Это НЕ конец всей автоматизации.
      if(!inventorySameFirst(a)){
        inventoryNextType(a,'предмет исчез из сетки');return;
      }
      const count=inventoryCount(a.first);
      if(count===0){inventoryNextType(a,'осталось 0');return;}
      if(count===null){
        inventoryAutoStop('Остановлено: не удалось прочитать количество');
        return;
      }
    }
    if(a.phase==='nextClose'||a.phase==='nextSelect'){
      // «Открыть» исчезает только после закрытия панели: прежний
      // вариант делал click один раз и застревал в nextSelect.
      if(modal){
        if(now-(a.nextCloseClickedAt||0)<1100)return;
        if((a.closeAttempts||0)>=4){
          inventoryAutoStop('Остановлено: окно кейса не закрылось после 4 попыток');
          return;
        }
        a.closeAttempts=(a.closeAttempts||0)+1;
        a.nextCloseClickedAt=now;
        if(!inventoryClose(modal)){
          inventoryAutoStop('Остановлено: крестик окна не найден');
          return;
        }
        a.phase='nextClose';
        a.changedAt=now;
        inventoryAutoStatus('Закрываю пустой кейс ('+a.closeAttempts+'/4)');
        return;
      }
      // Не переходим к следующему предмету, пока старая панель видна.
      a.phase='nextSelect';
      a.closeAttempts=0;
      a.nextCloseClickedAt=0;
      a.changedAt=now;
      const cards=inventoryAllCards();
      const next=cards[0];
      if(!next){
        inventoryAutoStop('Готово: больше подходящих сундуков не найдено');
        return;
      }
      if(a.typeIndex>=40){
        inventoryAutoStop('Остановлено: проверено слишком много предметов');
        return;
      }
      a.first=next;
      a.fingerprint=inventoryFingerprint(next);
      a.typeIndex++;
      a.phase='nextVerify';a.changedAt=now;
      next.click();
      inventoryAutoStatus('Проверяю следующий предмет №'+a.typeIndex);
      return;
    }
    if(a.phase==='nextVerify'){
      if(!modal){
        if(now-a.changedAt>3500){
          inventoryAutoStop('Готово: следующий предмет без кнопок открытия');
        }
        return;
      }
      a.phase='batch';a.batches=0;a.changedAt=now;
      inventoryAutoStatus('Следующий сундук найден — открываю');
      return;
    }
    const count=inventoryCount(a.first);
    if(a.phase==='initial'){
      if(!modal){inventoryAutoStatus('Ищу окно «Открыть» и кнопки количества…');return;}
      a.phase=a.clicked===a.first?'batch':'closeOther';
      a.changedAt=now;
    }
    if(a.phase==='closeOther'){
      if(modal&&!inventoryClose(modal)){
        inventoryAutoStop('Остановлено: не закрывается выбранный сундук');
        return;
      }
      a.phase='openFirst';a.changedAt=now;return;
    }
    if(a.phase==='openFirst'){
      if(modal)return;
      a.first.click();a.phase='waitFirst';a.changedAt=now;return;
    }
    if(a.phase==='waitFirst'){
      if(!modal)return;
      a.phase='batch';a.changedAt=now;
    }
    if(a.phase==='batch'){
      if(!modal){a.phase='openFirst';a.changedAt=now;return;}
      if(a.batches>=100){
        inventoryAutoStop('Остановлено: лимит 100 партий');return;
      }
      const btn=inventoryBatchButton(modal,count);
      if(!btn){
        inventoryAutoStop('Остановлено: нет доступной кнопки открытия');
        return;
      }
      a.before=count;a.ackClicked=false;a.batches++;
      btn.click();a.phase='waitResult';a.changedAt=now;
      inventoryAutoStatus('Кейс '+a.typeIndex+', партия '+a.batches);
      return;
    }
    if(a.phase==='waitResult'){
      if(count<a.before){
        if(count<=0){inventoryNextType(a,'количество стало 0');return;}
        a.phase='finishResult';a.changedAt=now;return;
      }
      if(!a.ackClicked){
        const awarded=[...document.querySelectorAll('div,span,h2,h3')]
          .some(el=>el.children.length<3&&inventoryVisible(el)&&
            /^(награды|награда получена|поздравляем|получено)$/i.test(inventoryText(el)));
        const ok=[...document.querySelectorAll('button,[role="button"]')]
          .filter(inventoryVisible).filter(el=>
            /^(понятно|хорошо|забрать|ок|ok)$/i.test(inventoryText(el)));
        if(awarded&&ok.length===1){
          a.ackClicked=true;ok[0].click();
        }
      }
      return;
    }
    if(a.phase==='finishResult'){
      a.ackClicked=false;
      if(modal&&!inventoryClose(modal)){
        inventoryAutoStop('Остановлено: не закрывается окно кейса');
        return;
      }
      a.phase='openFirst';a.changedAt=now;
    }
  }
  // Старт от реального нажатия; при ошибке показываем причину.
  document.addEventListener('click',e=>{
    if(!e.isTrusted||ballRun||inventoryAutoRunning||!uiSettings.autoInventoryCases||
       document.visibilityState!=='visible'||e.composedPath().includes(host))
      return;
    if(!inventoryShown())return;
    const grid=inventoryGridFromClick(e.target);
    if(!grid){
      inventoryLastDiagnostic='Не удалось найти верхнюю левую ячейку сетки';
      inventoryAutoStatus('Сетка не распознана — нажми «Отчёт»');
      return;
    }
    const count=inventoryCount(grid.clicked);
    if(!count||count<=0){
      inventoryLastDiagnostic='Нет количества на первой карточке: '+String(count);
      inventoryAutoStatus('Не вижу количество сундуков — нажми «Отчёт»');
      return;
    }
    inventoryAutoSession={
      first:grid.clicked,clicked:grid.clicked,
      fingerprint:inventoryFingerprint(grid.clicked),
      phase:'initial',before:count,batches:0,ackClicked:false,
      typeIndex:1,typesDone:0,closeAttempts:0,
      nextCloseClickedAt:0,changedAt:Date.now()
    };
    inventoryAutoRunning=true;
    inventoryLastDiagnostic='Старт: первый тип, '+count+' шт.';
    inventoryAutoStatus('Нашёл первый сундук ('+count+'), ожидаю окно');
  },true);
  setInterval(inventoryAutoTick,450);

  // ===== ШАРЫ: ДИАГНОСТИКА ЭКРАНА (БЕЗ ИГРОВЫХ ДЕЙСТВИЙ) =====
  function ballScreenDiagnostic(){
    const normalized=el=>String(el?.innerText||el?.textContent||'').replace(/\s+/g,' ').trim();
    const interesting=/^(?:открыть|все|[xх×]\s*(?:1|10|100|500)|хомячий шар|\d+\s+шар(?:а|ов)?\s+до гарантированного.{0,70}|нажми(?:те)?,?\s+чтобы продолжить[.!…]?|понятно|награды|получено)$/i;
    const rect=el=>{
      const r=el.getBoundingClientRect();
      return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};
    };
    const describe=el=>{
      const text=normalized(el),r=rect(el),style=getComputedStyle(el);
      const img=el.matches('img')?el:el.querySelector('img');
      let image='';
      try{if(img)image=new URL(img.currentSrc||img.src,location.href).pathname.split('/').pop().slice(0,120)}catch{}
      return {tag:el.tagName,cls:String(el.className?.baseVal||el.className||'').slice(0,180),
        role:el.getAttribute('role'),selected:el.getAttribute('aria-selected'),
        pressed:el.getAttribute('aria-pressed'),disabled:el.hasAttribute('disabled')||el.getAttribute('aria-disabled')==='true',
        text:interesting.test(text)||/^\d{1,8}$/.test(text)?text:'',
        image,rect:r,cursor:style.cursor,border:style.borderColor,
        overflowX:style.overflowX,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,
        children:el.children.length};
    };
    const nodes=[...document.querySelectorAll('button,[role="button"],div,span,p,h1,h2,h3,h4,strong')]
      .filter(el=>interesting.test(normalized(el))&&inventoryVisible(el)&&
        ![...el.children].some(child=>normalized(child)===normalized(el)));
    const anchors=nodes.slice(0,20).map(el=>{
      const ancestors=[];
      for(let p=el,d=0;p&&p!==document.body&&p!==document.documentElement&&d<8;p=p.parentElement,d++){
        ancestors.push({...describe(p),items:[...p.children].slice(0,35).map(child=>{
          const counts=[...child.querySelectorAll('span,div,strong,p')]
            .filter(n=>/^\d{1,8}$/.test(normalized(n))&&![...n.children].some(c=>normalized(c)===normalized(n)))
            .slice(0,8).map(describe);
          return {...describe(child),counts};
        })});
      }
      return {label:normalized(el),ancestors};
    });
    return JSON.stringify({version:SCRIPT_VERSION,viewport:{w:innerWidth,h:innerHeight},ballTrace:ballLastTrace,anchors},null,2);
  }
  $('ballScreenReport').onclick=async()=>{
    const report=ballScreenDiagnostic();
    try{
      await navigator.clipboard.writeText(report);
      $('ballScreenReport').textContent='✓ Отчёт шаров скопирован';
    }catch{window.prompt('Скопируй отчёт экрана шаров:',report)}
  };

  // ===== АВТООТКРЫТИЕ ШАРОВ =====
  // Только штатные кнопки игры, без сетевых запросов и без покупки.
  const BALL_MODE_KEY='hk-helper-ball-mode-v1';
  const BALL_GREEN_LIMIT=500;
  const BALL_GREEN_BATCH=100;
  // Быстрые интервалы только для шаров; сетевые таймауты и проверки расхода прежние.
  const BALL_TIMING={poll:150,start:200,firstAck:450,nextAck:650,retryAck:1100,
    afterAck:350,clear:250,nextBatch:150,select:300,afterSelect:150};
  const BALL_GREEN_KEY='hamster_ball_default_icon_v3.png';
  let ballLastTrace=[];
  function ballTrace(message,details={}){
    ballLastTrace.push({time:new Date().toISOString(),message,...details});
    if(ballLastTrace.length>40)ballLastTrace.shift();
  }
  let ballRun=null;
  let ballMode='limited';
  try{if(localStorage.getItem(BALL_MODE_KEY)==='all')ballMode='all'}catch{}
  $('ballMode').value=ballMode;
  $('ballMode').onchange=()=>{
    if(ballRun)return;
    ballMode=$('ballMode').value==='all'?'all':'limited';
    try{localStorage.setItem(BALL_MODE_KEY,ballMode)}catch{}
    ballStatus(ballMode==='limited'?'Выбери зелёный «Хомячий шар» перед запуском':'Открой экран шаров');
  };
  function ballStatus(message){
    $('ballStatus').textContent=message;
  }
  function ballStop(message){
    ballTrace('stop',{message,opened:ballRun?.opened||0,pending:ballRun?.pending?.quantity||0});
    ballRun=null;
    $('ballMode').disabled=false;
    $('ballStart').textContent='▶ Запустить';
    ballStatus(message);
  }
  const ballText=el=>String(el?.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
  function ballImage(el){
    const img=el?.matches('img')?el:el?.querySelector('img');
    if(!img)return '';
    try{return new URL(img.currentSrc||img.src,location.href).pathname.split('/').pop()||''}catch{return ''}
  }
  function ballScreen(){
    const pages=[...document.querySelectorAll('.hamster-balls-page__content')].filter(inventoryVisible);
    if(pages.length!==1)return null;
    const page=pages[0],main=page.querySelector('.hamster-balls-page__ball');
    const carousel=[...page.children].find(el=>[...el.classList].some(c=>c.startsWith('_items-carousel_')));
    if(!main||!carousel)return null;
    const quantities=[...carousel.querySelectorAll('.inventory-item__quantity')];
    if(!quantities.length||quantities.length>40)return null;
    const cards=[];
    for(const q of quantities){
      const raw=ballText(q);
      if(!/^\d{1,8}$/.test(raw))return null;
      let card=null;
      for(let el=q.parentElement;el&&el!==carousel;el=el.parentElement){
        if(el.querySelectorAll('.inventory-item__quantity').length!==1)break;
        if(ballImage(el)){card=el;break;}
      }
      if(!card)return null;
      const key=ballImage(card);
      if(!key||cards.some(c=>c.key===key))return null;
      cards.push({key,card,count:Number(raw)});
    }
    const selectedKey=ballImage(main);
    const selected=cards.find(c=>c.key===selectedKey)||null;
    const greenLabels=[...carousel.querySelectorAll('div,span,p,strong,h1,h2,h3,h4')]
      .filter(el=>inventoryVisible(el)&&ballText(el)==='хомячий шар'&&
        ![...el.children].some(child=>ballText(child)==='хомячий шар'));
    const greenSelected=greenLabels.length===1;
    const hasOpen=[...main.querySelectorAll('div,span,p')].some(el=>ballText(el)==='открыть');
    return {page,main,carousel,cards,selected,greenSelected,hasOpen};
  }
  function ballHit(el){
    if(!el||!puzzleAckVisible(el))return false;
    const r=el.getBoundingClientRect();
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return Boolean(hit&&(hit===el||el.contains(hit)));
  }
  function ballBatch(screen,remaining,limited){
    if(!screen.hasOpen||!screen.selected)return null;
    const count=screen.selected.count;
    const choices=[...screen.main.querySelectorAll('button')]
      .filter(btn=>!btn.disabled&&!btn.hasAttribute('disabled')&&
        btn.getAttribute('aria-disabled')!=='true'&&ballHit(btn))
      .map(btn=>{
        const text=ballText(btn);
        const m=text.match(/^[xх×]\s*(1|10|100)$/);
        return {btn,quantity:text==='все'?count:m?Number(m[1]):0,all:text==='все'};
      })
      .filter(c=>c.quantity>0&&c.quantity<=count&&c.quantity<=remaining&&(!limited||!c.all));
    // Зелёные: строго x100, без «Все», x10 или x1.
    if(limited)return choices.find(c=>c.quantity===BALL_GREEN_BATCH&&!c.all)||null;
    choices.sort((a,b)=>b.quantity-a.quantity||Number(b.all)-Number(a.all));
    return choices[0]||null;
  }
  // Реальные слои награды из диагностического отчёта 2026.12.13.
  // Они остаются поверх обычной панели шаров до завершения обеих стадий.
  function ballRewardLayer(){
    const pages=[...document.querySelectorAll('.hamster-balls-page__content')].filter(inventoryVisible);
    if(pages.length!==1)return null;
    const page=pages[0];
    const opener=[...page.querySelectorAll('.cards-opener')].find(inventoryVisible)||null;
    const bg=[...page.querySelectorAll('.hamster-balls-page__reward-bg')].find(inventoryVisible)||null;
    return opener||bg?{page,opener,bg}:null;
  }
  function ballSafeRewardHit(hit,layer=ballRewardLayer()){
    if(!hit||!layer||hit===host||host.contains(hit)||typeof hit.closest!=='function')return false;
    if(hit.closest('#hk-unified-helper,.menu,.app-back-button,[class*="_items-carousel_"],[class*="_actions_"],[class*="_buttons_"]'))return false;
    return Boolean(layer.opener?.contains(hit)||layer.bg?.contains(hit));
  }
  function ballContinue(){
    const layer=ballRewardLayer();
    if(!layer)return null;
    const surface=layer.opener||layer.bg;
    const rect=surface.getBoundingClientRect();
    const cx=Math.round(rect.left+rect.width/2);
    const cy=Math.round(rect.top+rect.height/2);
    const points=[];
    const candidates=[{x:cx,y:cy,name:'центр награды'}];
    const prompt=layer.opener?.querySelector('.tap-to-continue');
    if(prompt&&inventoryVisible(prompt)){
      const r=prompt.getBoundingClientRect();
      candidates.push({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),name:'нажми, чтобы продолжить'});
    }
    candidates.push({x:cx,y:Math.round(rect.top+rect.height*.72),name:'свободная область'});
    for(const point of candidates){
      if(point.x<0||point.y<0||point.x>=innerWidth||point.y>=innerHeight)continue;
      const hit=document.elementFromPoint(point.x,point.y);
      if(ballSafeRewardHit(hit,layer))points.push({...point,hit});
    }
    return {kind:'cards-opener',points,prompt:Boolean(prompt&&inventoryVisible(prompt))};
  }
  function ballRewardClick(point){
    const {x,y}=point;
    const hit=document.elementFromPoint(x,y);
    const layer=ballRewardLayer();
    if(!ballSafeRewardHit(hit,layer)||!hit.isConnected)return false;
    const cls=String(hit.className?.baseVal||hit.className||'').slice(0,160);
    // Нативный click не требует передавать window из песочницы Tampermonkey.
    // В Safari new MouseEvent(...,{view:window}) мог выбрасывать Type error.
    ballTrace('reward-click-attempt',{method:point.name,x,y,tag:hit.tagName,cls});
    try{
      if(typeof hit.click==='function'){
        hit.click();
      }else{
        const event=document.createEvent('MouseEvents');
        event.initMouseEvent('click',true,true,null,1,x,y,x,y,false,false,false,false,0,null);
        hit.dispatchEvent(event);
      }
      ballTrace('reward-click',{method:point.name,x,y,tag:hit.tagName,cls});
      return true;
    }catch(error){
      ballTrace('reward-click-error',{name:String(error.name||''),message:String(error.message||error),stack:String(error.stack||'').slice(0,450)});
      return false;
    }
  }
  function ballConfirmedRemaining(screen,p,plan){
    const current=screen.cards.find(c=>c.key===p.item.key);
    if(current)return current.count;
    // Полностью израсходованный тип иногда исчезает из карусели.
    // Частично открытый зелёный тип никогда не считаем исчезнувшим/нулевым.
    if(!p.rewardSeen||p.before!==p.quantity)return null;
    const othersMatch=plan.every(item=>{
      if(item.key===p.item.key)return true;
      const expected=item.initial-item.done;
      const actual=screen.cards.find(c=>c.key===item.key);
      return actual?actual.count===expected:expected===0;
    });
    return othersMatch?0:null;
  }
  function ballStart(){
    if(ballRun){ballStop('Остановлено пользователем');return;}
    if(document.visibilityState!=='visible'||inventoryAutoRunning||giftFlowActive){
      ballStatus('Заверши другие автоматические действия');return;
    }
    if(ballRewardLayer()){ballStatus('Сначала закрой текущую награду');return;}
    const screen=ballScreen();
    if(!screen||!screen.selected){ballStatus('Не распознан экран или выбранный шар — открой экран шаров');return;}
    const limited=ballMode==='limited';
    if(limited&&(!screen.greenSelected||screen.selected.key!==BALL_GREEN_KEY)){
      ballStatus('Сначала выбери зелёный «Хомячий шар», затем запусти');return;
    }
    const greenKey=limited?screen.selected.key:null;
    const plan=screen.cards.filter(c=>c.count>0).map(c=>({
      key:c.key,initial:c.count,
      target:limited&&c.key===greenKey?Math.min(BALL_GREEN_LIMIT,Math.floor(c.count/BALL_GREEN_BATCH)*BALL_GREEN_BATCH):c.count,
      done:0
    }));
    if(!plan.some(c=>c.target>0)){ballStatus('Нет шаров для открытия выбранными партиями');return;}
    ballLastTrace=[];
    ballTrace('start',{mode:ballMode,plan:plan.map(c=>({key:c.key,initial:c.initial,target:c.target}))});
    ballRun={limited,greenKey,plan,index:0,pending:null,selectKey:null,
      selectAt:0,readyAt:Date.now()+BALL_TIMING.start,deadline:Date.now()+18000,opened:0};
    $('ballMode').disabled=true;
    $('ballStart').textContent='■ Остановить';
    ballStatus('Запуск: '+plan.reduce((sum,c)=>sum+c.target,0)+' шаров');
    closeHelperPanel();
  }
  $('ballStart').onclick=ballStart;
  function ballTick(){
    const a=ballRun;
    if(!a)return;
    const now=Date.now();
    if(document.visibilityState!=='visible'){ballStop('Остановлено: вкладка скрыта');return;}
    if(now>a.deadline){ballStop('Остановлено: нет подтверждения игры. Открыто подтверждённо '+a.opened);return;}
    if(a.pending){
      const p=a.pending;
      // Не отправляем следующую команду, пока не подтверждён расход предыдущей.
      const reward=ballContinue();
      if(reward){
        p.clearSince=0;
        if(!p.rewardSeen){
          p.rewardSeen=true;p.rewardAt=now;a.deadline=now+120000;
          ballTrace('reward-visible',{kind:reward.kind,points:reward.points.length,prompt:reward.prompt});
        }
        // Первое нажатие пропускает/завершает анимацию, второе закрывает награду.
        // Каждый клик разрешён только пока реальный слой награды существует.
        const gap=p.ackAttempts<2?BALL_TIMING.nextAck:BALL_TIMING.retryAck;
        if(now-p.rewardAt<BALL_TIMING.firstAck||now-(p.lastAckAt||0)<gap)return;
        if(!reward.points.length||p.ackAttempts>=8){
          ballStatus('Нажми на награду вручную — сеанс продолжится (открыто '+a.opened+')');
          return;
        }
        const point=reward.points[p.ackAttempts<2?0:p.ackAttempts%reward.points.length];
        p.ackAttempts++;
        p.lastAckAt=now;
        a.readyAt=now+BALL_TIMING.afterAck;
        const ok=ballRewardClick(point);
        ballStatus('Закрываю награду: нажатие '+p.ackAttempts+(ok?'':' (повтор)'));
        return;
      }
      const screen=ballScreen();
      // При остатке 0 игра заменяет «Открыть» на «Получить».
      // Подтверждение расхода не должно зависеть от наличия кнопок открытия.
      if(!screen){
        p.clearSince=0;
        if(!p.waitLogged&&now-p.sentAt>2500){
          p.waitLogged=true;
          ballTrace('waiting-result',{screen:false});
        }
        if(now-p.sentAt>7000)ballStatus('Ожидаю возврат к списку шаров');
        return;
      }
      if(!p.clearSince)p.clearSince=now;
      // После исчезновения обоих слоёв даём игре обновить DOM и остатки.
      if(now<a.readyAt||now-p.clearSince<BALL_TIMING.clear)return;
      // Если награда не была обнаружена, сохраняем прежний запас времени.
      if(!p.rewardSeen&&now-p.sentAt<1400)return;
      const remaining=ballConfirmedRemaining(screen,p,a.plan);
      if(remaining===null){
        if(!p.countWaitLogged){
          p.countWaitLogged=true;
          ballTrace('waiting-quantity',{key:p.item.key,hasOpen:screen.hasOpen,cards:screen.cards.map(c=>({key:c.key,count:c.count}))});
        }
        return;
      }
      const decrease=p.before-remaining;
      if(decrease===0)return;
      if(decrease!==p.quantity){
        ballStop('Остановлено: ожидался расход '+p.quantity+', игра показала '+decrease);return;
      }
      p.item.done+=decrease;
      a.opened+=decrease;
      ballTrace('confirmed',{key:p.item.key,quantity:decrease,remaining,opened:a.opened,ackAttempts:p.ackAttempts});
      if(remaining===0)ballTrace('skip-empty',{key:p.item.key});
      a.pending=null;
      a.readyAt=now+BALL_TIMING.nextBatch;
      a.deadline=now+18000;
      ballStatus(remaining===0?'Тип исчерпан — перехожу к следующему · открыто '+a.opened:
        'Открыто '+a.opened+(a.limited?' · зелёных '+(a.plan.find(c=>c.key===a.greenKey)?.done||0)+'/500':''));
      return;
    }
    if(now<a.readyAt)return;
    if(ballRewardLayer()){ballStop('Остановлено: обнаружена награда вне текущей партии');return;}
    const screen=ballScreen();
    if(!screen){ballStop('Остановлено: экран шаров закрыт или изменился');return;}
    while(a.index<a.plan.length&&a.plan[a.index].done>=a.plan[a.index].target)a.index++;
    if(a.index>=a.plan.length){
      const green=a.plan.find(c=>c.key===a.greenKey);
      ballStop('Готово: открыто '+a.opened+(green?' · зелёных '+green.done+', осталось '+(green.initial-green.done):''));
      return;
    }
    const item=a.plan[a.index];
    const card=screen.cards.find(c=>c.key===item.key);
    if(!card||card.count!==item.initial-item.done){
      ballStop('Остановлено: количество или состав шаров изменились');return;
    }
    if(screen.selected?.key!==item.key){
      if(a.selectKey===item.key)return;
      a.selectKey=item.key;a.selectAt=now;a.deadline=now+12000;
      ballTrace('select-next',{from:screen.selected?.key||null,to:item.key,count:card.count});
      card.card.scrollIntoView({block:'nearest',inline:'center',behavior:'auto'});
      card.card.click();
      ballStatus('Выбираю тип '+(a.index+1)+'/'+a.plan.length+' · '+card.count+' шт.');
      return;
    }
    if(a.selectKey){
      if(now-a.selectAt<BALL_TIMING.select)return;
      a.selectKey=null;
      a.readyAt=now+BALL_TIMING.afterSelect;
      return;
    }
    const greenLimited=a.limited&&item.key===a.greenKey;
    // Повторная проверка имени перед любым расходом в ограниченном режиме.
    if(a.limited&&(screen.greenSelected!==greenLimited||(item.key===BALL_GREEN_KEY)!==greenLimited)){
      ballStatus('Ожидаю обновление названия выбранного шара');return;
    }
    const batch=ballBatch(screen,item.target-item.done,greenLimited);
    if(!batch){
      ballStatus(greenLimited?'Ожидаю доступную кнопку x100':'Ожидаю кнопку открытия');
      return;
    }
    a.pending={item,before:card.count,quantity:batch.quantity,sentAt:now,ackAttempts:0,lastAckAt:0};
    a.readyAt=now+1400;
    a.deadline=now+45000;
    ballTrace('open',{key:item.key,quantity:batch.quantity,before:card.count,button:ballText(batch.btn)});
    ballStatus(greenLimited?'Зелёные: партия '+(item.done/BALL_GREEN_BATCH+1)+'/'+(item.target/BALL_GREEN_BATCH)+' (x100)':'Тип '+(a.index+1)+'/'+a.plan.length+' · открываю '+batch.quantity);
    batch.btn.click();
  }
  // Ручное вмешательство в игру останавливает сеанс, кнопка помощника не мешает.
  document.addEventListener('pointerdown',e=>{
    if(!ballRun||!e.isTrusted||e.composedPath().includes(host))return;
    if(ballRun.pending&&ballSafeRewardHit(e.target)){
      ballRun.pending.lastAckAt=Date.now();
      ballRun.readyAt=Date.now()+1400;
      ballRun.deadline=Date.now()+45000;
      ballTrace('manual-reward-click');
      return;
    }
    ballStop('Остановлено: ручное действие');
  },true);
  document.addEventListener('visibilitychange',()=>{
    if(ballRun&&document.visibilityState!=='visible')ballStop('Остановлено: вкладка скрыта');
  });
  setInterval(()=>{
    if(!ballRun)return;
    try{ballTick()}catch(error){
      ballTrace('error',{name:String(error.name||''),message:String(error.message||error),stack:String(error.stack||'').slice(0,700)});
      ballStop('Остановлено: '+String(error.message||error));
    }
  },BALL_TIMING.poll);

  // ===== АВТОСБОР СЛУХОВ =====

  let rumorAutoRun = null;
  let rumorAutoAttemptDay = '';
  const rumorAutoAttempts = new Set();

  function rumorAutoStatus(message) {
    const node = $('rumorAutoStatus');
    if (node.textContent !== message) node.textContent = message;
  }

  function rumorMapContext(canvas) {
    const mapNode = document.getElementById('areas-map');
    if (!canvas || !mapNode?.contains(canvas)) return null;

    const key = Object.keys(mapNode).find(key => key.startsWith('__reactFiber$'));
    for (let fiber = mapNode[key], depth = 0; fiber && depth < 24; fiber = fiber.return, depth++) {
      const { areas, selection, onSelect } = fiber.memoizedProps || {};
      if (areas?.type !== 'FeatureCollection' || selection?.mode !== 'areas' ||
          typeof onSelect !== 'function') continue;

      // The rumor drawer is in the city controls, next to the map component.
      const controls = fiber.sibling;
      const queue = controls ? [controls] : [];
      for (let i = 0; i < queue.length && i < 180; i++) {
        const node = queue[i];
        const { cityName, state } = node.memoizedProps || {};
        const name = typeof cityName === 'string' &&
          CITY_NAMES[cityName.replace(/^city_name_/, '')];
        if (CITIES.includes(name) && typeof state?.search === 'function')
          return { name, state, features: areas.features };
        if (node.child) queue.push(node.child);
        if (node !== controls && node.sibling) queue.push(node.sibling);
      }
    }
    return null;
  }

  function rumorAutoTarget(features, point) {
    return features.find(({ properties: p }) =>
      p?.coords === `${point.x} : ${point.y}` || (p?.x === point.y && p?.y === point.x));
  }

  function rumorAutoOpenCell(map, canvas, feature) {
    const ring = feature.geometry?.type === 'Polygon' && feature.geometry.coordinates[0];
    if (!ring?.length) return 'Клетка недоступна на карте';
    const lngs = ring.map(point => point[0]);
    const lats = ring.map(point => point[1]);
    const center = [(Math.min(...lngs) + Math.max(...lngs)) / 2,
      (Math.min(...lats) + Math.max(...lats)) / 2];
    if (!center.every(Number.isFinite)) return 'Клетка недоступна на карте';
    if (map.isMoving()) return 'Ожидаю остановку карты';

    const point = map.project(center);
    if (point.x < 16 || point.y < 16 ||
        point.x > canvas.clientWidth - 16 || point.y > canvas.clientHeight - 16) {
      map.jumpTo({ center });
      return 'Перехожу к клетке';
    }
    const bounds = canvas.getBoundingClientRect();
    const clientX = bounds.left + point.x * bounds.width / canvas.clientWidth;
    const clientY = bounds.top + point.y * bounds.height / canvas.clientHeight;
    if (document.elementFromPoint(clientX, clientY) !== canvas)
      return 'Ожидаю свободную карту';

    const hits = map.queryRenderedFeatures(point, { layers: ['areas-layer'] });
    const hit = hits[0]?.properties;
    if (!hit || hit.id !== feature.properties.id || Object.hasOwn(hit, 'rumorId'))
      return 'Ожидаю данные клетки на карте';

    for (const type of ['mousedown', 'mouseup', 'click']) {
      canvas.dispatchEvent(new MouseEvent(type, {
        bubbles: true, cancelable: true, clientX, clientY,
        button: 0, buttons: type === 'mousedown' ? 1 : 0
      }));
    }
    return '';
  }

  function rumorAutoHit(node) {
    if (!puzzleAckVisible(node)) return false;
    const rect = node.getBoundingClientRect();
    return node.contains(document.elementFromPoint(
      rect.left + rect.width / 2, rect.top + rect.height / 2));
  }

  function rumorAutoTick(map, context) {
    if (!uiSettings.autoRumors || document.visibilityState !== 'visible') return;
    const canvas = map?.getCanvas?.();
    if (!canvas || !map.getLayer('areas-layer')) {
      if (!document.getElementById('areas-map')) rumorAutoRun = null;
      rumorAutoStatus('Ожидаю карту слухов');
      return;
    }

    const run = rumorAutoRun;
    if (run?.map === map && run.sentAt) {
      const reward = document.querySelector('.map-page__rumor-congrats .congrats-modal__window');
      if (run.state.reward && !run.closedReward && rumorAutoHit(reward)) {
        run.closedReward = true;
        reward.click();
      }
      if (run.state.reward) return;
      const elapsed = Date.now() - run.sentAt;
      if (run.state.areaInProgress && elapsed < 30000) return;
      if (run.state.isSearched) {
        run.point = null;
        run.sentAt = 0;
        run.closedReward = false;
        run.openedAt = 0;
        return;
      }
      if (elapsed < 12000) return;
      run.sentAt = 0;
      run.stopped = 'Игра не подтвердила сбор. Проверь клетку вручную';
    }

    if (!context) {
      rumorAutoStatus('Ожидаю данные города');
      return;
    }
    const day = rumorDayKey();
    const points = rumors.get(context.name) || [];
    if (rumorLock?.day !== day || !points.length) {
      rumorAutoStatus('Ожидаю актуальные слухи для ' + context.name);
      return;
    }
    if (rumorAutoAttemptDay !== day) {
      rumorAutoAttemptDay = day;
      rumorAutoAttempts.clear();
    }

    if (run?.map !== map || run.state !== context.state || run.city !== context.name || run.day !== day) {
      rumorAutoRun = { map, state: context.state, city: context.name, day };
    }
    const current = rumorAutoRun;
    if (current.stopped) {
      rumorAutoStatus(current.stopped);
      return;
    }
    if (city !== context.name) setCity(context.name, 'по карте слухов');

    const cells = points.map(point => ({ point, feature: rumorAutoTarget(context.features, point) }));
    const red = cells.filter(({ feature }) => feature && !Object.hasOwn(feature.properties, 'rumorId'));
    const next = current.point
      ? red.find(({ point }) => point.key === current.point.key)
      : red.find(({ feature }) => !feature.properties.blocked || feature.properties.claimed);
    if (current.point && !next) {
      current.point = null;
      current.openedAt = 0;
      return;
    }
    if (!next) {
      if (red.length) rumorAutoStatus('Оставшиеся клетки недоступны на карте');
      else rumorAutoStatus(cells.every(({ feature }) => feature)
        ? 'Слухи собраны' : 'Часть клеток отсутствует на карте');
      return;
    }

    const { point, feature } = next;
    const { state } = context;
    const attempt = `${context.name}|${point.key}`;
    if (rumorAutoAttempts.has(attempt)) {
      rumorAutoStatus('Проверь результат сбора клетки ' + point.key);
      return;
    }
    const drawer = document.querySelector('.rumors-drawer');
    if (!current.point) {
      if (state.opened || state.areaInProgress || state.reward ||
          document.querySelector('.drawer, .congrats-modal, [aria-modal="true"]')) {
        rumorAutoStatus('Ожидаю закрытие окна');
        return;
      }
      const waiting = rumorAutoOpenCell(map, canvas, feature);
      if (waiting) {
        rumorAutoStatus(waiting);
        return;
      }
      current.point = point;
      current.openedAt = Date.now();
      rumorAutoStatus('Открываю клетку ' + point.key);
      return;
    }
    if (!state.opened || state.gameAreaId !== feature.properties.id || !drawer) {
      if (Date.now() - current.openedAt > 6000)
        current.stopped = 'Не удалось открыть клетку ' + point.key;
      return;
    }
    if (state.isSearched || state.areaInProgress) return;
    if (state.offer?.canBuy === false) {
      current.stopped = 'Недостаточно ресурсов для сбора слухов';
      return;
    }
    const collect = drawer.querySelector('button.rumors-drawer__search');
    if (state.offer?.canBuy !== true || puzzleAckText(collect) !== 'собрать слухи' ||
        !rumorAutoHit(collect)) {
      if (Date.now() - current.openedAt > 6000)
        current.stopped = 'Кнопка «Собрать слухи» недоступна';
      return;
    }
    rumorAutoAttempts.add(attempt);
    current.sentAt = Date.now();
    rumorAutoStatus('Собираю слух в клетке ' + point.key);
    collect.click();
  }

  // ===== АВТОМАТИЧЕСКОЕ ОБНОВЛЕНИЕ =====

  let lastCouponDay = new Date().toDateString();

  setInterval(() => {
    const button = selectButton();
    const found = detectPreview();
    const map = readyMap();
    const mapContext = !city || uiSettings.autoRumors
      ? rumorMapContext(map?.getCanvas?.()) : null;

    if (button && found) {
      preview = found;
    }

    if (pending && !button) {
      setCity(pending, 'автоматически');
    }

    if (!city && !button && (map || (isIPhone && document.querySelector('#areas-map')))) {
      if (mapContext) setCity(mapContext.name, 'по карте слухов');
      else {
        const districtCity = detectDistrictCity();
        if (districtCity) setCity(districtCity, 'по карточке округа');
      }
    }

    if ((map || isIPhone) && city) {
      highlight();
    }

    expireRumorLock();
    try {
      rumorAutoTick(map, mapContext);
    } catch (error) {
      if (rumorAutoRun) rumorAutoRun.stopped = 'Автосбор остановлен';
      rumorAutoStatus('Автосбор остановлен: ' + error.message);
    }
    if (!rumorLock && !loadingRumors &&
        Date.now() - rumorLastPoll > RUMOR_POLL_MS &&
        document.visibilityState === 'visible') loadRumors();

    const currentDay = new Date().toDateString();

    if (currentDay !== lastCouponDay) {
      lastCouponDay = currentDay;
      renderCoupons();
      loadCoupons();
    }

    renderStatus();
  }, 1000);

  if (isIPhone) iphoneInitBridge();
  restoreRumorLock();
  renderStatus();
  loadRumors();
  loadCoupons();
  // Esc: закрытие / назад / клик по центру. Только настольные устройства.
  function desktopEscapeEnabled(){
    return !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)&&
      !(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  }
  function desktopEscapeControl(kind){
    const found=[];
    for(const el of document.querySelectorAll('button,[role="button"],a,div,span,svg,img')){
      if(!puzzleAckVisible(el,true))continue;
      const text=puzzleAckText(el);
      const meta=[el.getAttribute('aria-label'),el.getAttribute('title'),
        el.getAttribute('alt'),el.className?.baseVal||el.className].join(' ').toLowerCase();
      const named=kind==='close'
        ? /^(закрыть|close|×|✕|✖|x)$/.test(text)||
          /(?:^|[\s_-])(?:close|закрыть)(?:$|[\s_-])/.test(meta)
        : /^(назад|вернуться|back|←|↩|↶|⤺)$/.test(text)||
          /(?:^|[\s_-])(?:back|назад)(?:$|[\s_-])/.test(meta);
      if(!named)continue;
      const target=el.closest('button,[role="button"],a,[onclick]')||el;
      if(!puzzleAckVisible(target))continue;
      const r=target.getBoundingClientRect();
      const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      if(!hit||!(target===hit||target.contains(hit)))continue;
      if(!found.includes(target))found.push(target);
    }
    return found.at(-1)||null;
  }
  function desktopEscapeClick(target,x,y){
    const common={bubbles:true,cancelable:true,composed:true,
      clientX:x,clientY:y,button:0};
    if(typeof PointerEvent==='function')target.dispatchEvent(new PointerEvent('pointerdown',{
      ...common,pointerId:1,pointerType:'mouse',isPrimary:true,buttons:1
    }));
    target.dispatchEvent(new MouseEvent('mousedown',{...common,buttons:1}));
    if(typeof PointerEvent==='function')target.dispatchEvent(new PointerEvent('pointerup',{
      ...common,pointerId:1,pointerType:'mouse',isPrimary:true,buttons:0
    }));
    target.dispatchEvent(new MouseEvent('mouseup',{...common,buttons:0}));
    target.dispatchEvent(new MouseEvent('click',{...common,buttons:0}));
  }
  function desktopEscapeKey(event){
    if(event.key!=='Escape'||event.repeat||event.isComposing||
       event.ctrlKey||event.altKey||event.metaKey||!desktopEscapeEnabled())return;
    const active=root.activeElement||event.composedPath()[0]||document.activeElement;
    if(active?.matches?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
    if(!$('quickActions').classList.contains('hidden')||event.composedPath().includes(host)){
      if(!$('quickActions').classList.contains('hidden'))hideQuickActions();
      else if(!$('panel').classList.contains('hidden'))closeHelperPanel();
      event.preventDefault();event.stopImmediatePropagation();return;
    }
    const control=desktopEscapeControl('close')||desktopEscapeControl('back');
    const rect=control?.getBoundingClientRect();
    const x=rect?rect.left+rect.width/2:Math.round(innerWidth/2);
    const y=rect?rect.top+rect.height/2:Math.round(innerHeight/2);
    const target=control||document.elementFromPoint(x,y);
    if(!target||target===host)return;
    event.preventDefault();event.stopImmediatePropagation();
    desktopEscapeClick(target,x,y);
  }
  document.addEventListener('keydown',desktopEscapeKey,true);
document.addEventListener('keydown', event => {
 if (event.key !== 'Enter' || event.repeat) return;

 const active = document.activeElement;
 if (active?.matches('input, textarea, select')) return;

 const x = Math.round(window.innerWidth / 2);
 const y = Math.round(window.innerHeight / 2);
 const target = document.elementFromPoint(x, y);

 if (!target) return;

 event.preventDefault();

 const options = {
   bubbles: true,
   cancelable: true,
   composed: true,
   clientX: x,
   clientY: y,
   button: 0,
   buttons: 1,
   pointerId: 1,
   pointerType: 'mouse',
   isPrimary: true,
   view: window
 };

 target.dispatchEvent(
   new PointerEvent('pointerdown', options)
 );

 target.dispatchEvent(
   new MouseEvent('mousedown', options)
 );

 target.dispatchEvent(
   new PointerEvent('pointerup', {
     ...options,
     buttons: 0
   })
 );

 target.dispatchEvent(
   new MouseEvent('mouseup', {
     ...options,
     buttons: 0
   })
 );

 target.dispatchEvent(
   new MouseEvent('click', {
     ...options,
     buttons: 0
   })
 );
}, true);
})();
