(() => {
  "use strict";

  const STORAGE_WORKING = "kinshu.working.v1";
  const STORAGE_RECORDS = "kinshu.records.v1";
  const STORAGE_SETTINGS = "kinshu.settings.v1";
  const STORAGE_INSTALL = "kinshu.installHint.v1";
  const MAX_QTY = 999999;

  const DENOMINATIONS = [
    { value: 10000, type: "note", image: "assets/coins/note-10000.svg" },
    { value: 5000, type: "note", image: "assets/coins/note-5000.svg" },
    { value: 1000, type: "note", image: "assets/coins/note-1000.svg" },
    { value: 500, type: "coin", image: "assets/coins/coin-500.svg" },
    { value: 100, type: "coin", image: "assets/coins/coin-100.svg" },
    { value: 50, type: "coin", image: "assets/coins/coin-50.svg" },
    { value: 10, type: "coin", image: "assets/coins/coin-10.svg" },
    { value: 5, type: "coin", image: "assets/coins/coin-5.svg" },
    { value: 1, type: "coin", image: "assets/coins/coin-1.svg" }
  ];

  const I18N = {
    ja: {
      appKicker: "CASH COUNT",
      appTitle: "金種計算機",
      grandTotal: "合計金額",
      banknotes: "紙幣",
      coins: "硬貨",
      countPieces: "枚数計算",
      exportCsv: "CSV出力",
      printReport: "印刷",
      save: "保存",
      load: "読込",
      delete: "削除",
      history: "履歴",
      clear: "クリア",
      notesCount: (n) => `紙幣 ${formatNumber(n)}枚`,
      coinsCount: (n) => `硬貨 ${formatNumber(n)}枚`,
      piecesCount: (n) => `合計 ${formatNumber(n)}枚`,
      unitNote: "枚",
      unitCoin: "枚",
      qtyLabel: (value) => `${formatYen(value)}の枚数`,
      saveTitle: "計算結果を保存",
      saveName: "記録名",
      saveNamePlaceholder: "例: レジ締め 12/19",
      saveConfirm: "保存する",
      cancel: "キャンセル",
      loadTitle: "記録を読み込む",
      deleteTitle: "記録を削除",
      historyTitle: "保存履歴",
      emptyRecords: "保存された記録はありません。",
      clearTitle: "入力をクリア",
      clearConfirm: "すべての枚数を0にしますか？",
      clearOk: "クリアする",
      deleteConfirm: (name) => `「${name}」を削除しますか？`,
      deleteOk: "削除する",
      loadOk: "読み込む",
      countTitle: "紙幣・硬貨の枚数",
      countDenom: "金種",
      countQty: "枚数",
      countSubtotal: "小計",
      countNotes: "紙幣合計",
      countCoins: "硬貨合計",
      countAll: "総合計枚数",
      saved: "保存しました",
      loaded: "読み込みました",
      deleted: "削除しました",
      cleared: "クリアしました",
      csvDone: "CSVを出力しました",
      invalidQty: "0以上の整数を入力してください",
      defaultName: (stamp) => `金種計算 ${stamp}`,
      printTitle: "金種計算レポート",
      printDate: "作成日時",
      printTotal: "合計金額",
      langBtn: "EN",
      themeDark: "☾",
      themeLight: "☀",
      close: "閉じる",
      installAndroid: "ホーム画面に追加すると、オフラインでも使えます。",
      installIos: "iPhoneでは共有ボタンから「ホーム画面に追加」を選んでください。",
      installAction: "インストール",
      installDismiss: "閉じる",
      installed: "インストールできます"
    },
    en: {
      appKicker: "CASH COUNT",
      appTitle: "Cash Calculator",
      grandTotal: "Grand Total",
      banknotes: "Banknotes",
      coins: "Coins",
      countPieces: "Count Pieces",
      exportCsv: "Export CSV",
      printReport: "Print",
      save: "Save",
      load: "Load",
      delete: "Delete",
      history: "History",
      clear: "Clear",
      notesCount: (n) => `Notes ${formatNumber(n)}`,
      coinsCount: (n) => `Coins ${formatNumber(n)}`,
      piecesCount: (n) => `Pieces ${formatNumber(n)}`,
      unitNote: "pcs",
      unitCoin: "pcs",
      qtyLabel: (value) => `Quantity for ${formatYen(value)}`,
      saveTitle: "Save this count",
      saveName: "Record name",
      saveNamePlaceholder: "e.g. Register close 12/19",
      saveConfirm: "Save",
      cancel: "Cancel",
      loadTitle: "Load a record",
      deleteTitle: "Delete a record",
      historyTitle: "Saved history",
      emptyRecords: "No saved records yet.",
      clearTitle: "Clear quantities",
      clearConfirm: "Reset every quantity to 0?",
      clearOk: "Clear",
      deleteConfirm: (name) => `Delete “${name}”?`,
      deleteOk: "Delete",
      loadOk: "Load",
      countTitle: "Banknote and coin counts",
      countDenom: "Denomination",
      countQty: "Qty",
      countSubtotal: "Subtotal",
      countNotes: "Banknotes",
      countCoins: "Coins",
      countAll: "Total pieces",
      saved: "Saved",
      loaded: "Loaded",
      deleted: "Deleted",
      cleared: "Cleared",
      csvDone: "CSV exported",
      invalidQty: "Enter a whole number of 0 or more",
      defaultName: (stamp) => `Cash count ${stamp}`,
      printTitle: "Cash Counting Report",
      printDate: "Created",
      printTotal: "Grand total",
      langBtn: "JA",
      themeDark: "☾",
      themeLight: "☀",
      close: "Close",
      installAndroid: "Install this app to use it offline from your home screen.",
      installIos: "On iPhone, tap Share, then Add to Home Screen.",
      installAction: "Install",
      installDismiss: "Close",
      installed: "Ready to install"
    }
  };

  const state = {
    quantities: emptyQuantities(),
    records: [],
    settings: {
      lang: "ja",
      theme: "light",
      sound: true
    }
  };

  const els = {
    noteList: document.getElementById("noteList"),
    coinList: document.getElementById("coinList"),
    grandTotal: document.getElementById("grandTotal"),
    noteCountLabel: document.getElementById("noteCountLabel"),
    coinCountLabel: document.getElementById("coinCountLabel"),
    pieceCountLabel: document.getElementById("pieceCountLabel"),
    langBtn: document.getElementById("langBtn"),
    themeBtn: document.getElementById("themeBtn"),
    soundBtn: document.getElementById("soundBtn"),
    countBtn: document.getElementById("countBtn"),
    csvBtn: document.getElementById("csvBtn"),
    printBtn: document.getElementById("printBtn"),
    saveBtn: document.getElementById("saveBtn"),
    loadBtn: document.getElementById("loadBtn"),
    deleteBtn: document.getElementById("deleteBtn"),
    historyBtn: document.getElementById("historyBtn"),
    clearBtn: document.getElementById("clearBtn"),
    modalBackdrop: document.getElementById("modalBackdrop"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    modalFoot: document.getElementById("modalFoot"),
    modalClose: document.getElementById("modalClose"),
    toast: document.getElementById("toast"),
    printReport: document.getElementById("printReport"),
    installBanner: document.getElementById("installBanner"),
    installText: document.getElementById("installText"),
    installBtn: document.getElementById("installBtn"),
    installDismiss: document.getElementById("installDismiss")
  };

  let toastTimer = 0;
  let audioCtx = null;
  let deferredInstallPrompt = null;

  function t() {
    return I18N[state.settings.lang];
  }

  function emptyQuantities() {
    return Object.fromEntries(DENOMINATIONS.map((item) => [String(item.value), 0]));
  }

  function formatNumber(value) {
    return new Intl.NumberFormat(state.settings.lang === "ja" ? "ja-JP" : "en-US").format(value);
  }

  function formatYen(value) {
    return `¥${formatNumber(value)}`;
  }

  function nowStamp() {
    return new Intl.DateTimeFormat(state.settings.lang === "ja" ? "ja-JP" : "en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date());
  }

  function formatDate(iso) {
    return new Intl.DateTimeFormat(state.settings.lang === "ja" ? "ja-JP" : "en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(iso));
  }

  function sanitizeQuantity(raw) {
    const text = String(raw ?? "").trim().replace(/,/g, "");
    if (text === "" || text.startsWith("-")) return 0;
    const integerPart = text.split(".")[0].replace(/[^\d]/g, "");
    if (integerPart === "") return 0;
    const value = Number.parseInt(integerPart, 10);
    if (!Number.isFinite(value) || value < 0) return 0;
    return Math.min(value, MAX_QTY);
  }

  function calculate(quantities) {
    const rows = DENOMINATIONS.map((item) => {
      const qty = sanitizeQuantity(quantities[String(item.value)]);
      return {
        ...item,
        qty,
        subtotal: item.value * qty
      };
    });
    const notes = rows.filter((row) => row.type === "note");
    const coins = rows.filter((row) => row.type === "coin");
    const noteCount = notes.reduce((sum, row) => sum + row.qty, 0);
    const coinCount = coins.reduce((sum, row) => sum + row.qty, 0);
    const total = rows.reduce((sum, row) => sum + row.subtotal, 0);
    return {
      rows,
      notes,
      coins,
      noteCount,
      coinCount,
      pieceCount: noteCount + coinCount,
      total
    };
  }

  function persistWorking() {
    localStorage.setItem(STORAGE_WORKING, JSON.stringify({
      quantities: state.quantities,
      updatedAt: new Date().toISOString()
    }));
  }

  function persistRecords() {
    localStorage.setItem(STORAGE_RECORDS, JSON.stringify(state.records));
  }

  function persistSettings() {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.settings));
  }

  function loadStorage() {
    try {
      const working = JSON.parse(localStorage.getItem(STORAGE_WORKING) || "null");
      if (working && working.quantities) {
        DENOMINATIONS.forEach((item) => {
          state.quantities[String(item.value)] = sanitizeQuantity(working.quantities[String(item.value)]);
        });
      }
    } catch (error) {
      state.quantities = emptyQuantities();
    }

    try {
      const records = JSON.parse(localStorage.getItem(STORAGE_RECORDS) || "[]");
      state.records = Array.isArray(records) ? records : [];
    } catch (error) {
      state.records = [];
    }

    try {
      const settings = JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || "null");
      if (settings) {
        state.settings.lang = settings.lang === "en" ? "en" : "ja";
        state.settings.theme = settings.theme === "dark" ? "dark" : "light";
        state.settings.sound = settings.sound !== false;
      }
    } catch (error) {
      /* keep defaults */
    }
  }

  function feedback(kind) {
    if (!state.settings.sound) return;
    try {
      if (navigator.vibrate) {
        navigator.vibrate(kind === "warn" ? [20, 30, 20] : 12);
      }
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = kind === "warn" ? 220 : kind === "ok" ? 660 : 420;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch (error) {
      /* audio is optional */
    }
  }

  function showToast(message) {
    els.toast.hidden = false;
    els.toast.textContent = message;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 1800);
  }

  function applyLanguage() {
    const copy = t();
    document.documentElement.lang = state.settings.lang;
    document.title = copy.appTitle;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (typeof copy[key] === "string") node.textContent = copy[key];
    });
    els.langBtn.textContent = copy.langBtn;
    els.themeBtn.textContent = state.settings.theme === "dark" ? copy.themeLight : copy.themeDark;
    els.soundBtn.setAttribute("aria-pressed", String(state.settings.sound));
    els.modalClose.setAttribute("aria-label", copy.close);
    if (!els.installBanner.hidden) {
      els.installText.textContent = isIos() ? copy.installIos : copy.installAndroid;
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.settings.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", state.settings.theme === "dark" ? "#0d1424" : "#0b1f4b");
  }

  function renderRows() {
    const copy = t();
    const result = calculate(state.quantities);
    const noteHtml = result.notes.map((row) => rowMarkup(row, copy)).join("");
    const coinHtml = result.coins.map((row) => rowMarkup(row, copy)).join("");
    els.noteList.innerHTML = noteHtml;
    els.coinList.innerHTML = coinHtml;
    bindQuantityInputs();
    updateTotals(result);
  }

  function rowMarkup(row, copy) {
    const unit = row.type === "note" ? copy.unitNote : copy.unitCoin;
    return `
      <article class="denom-row" data-value="${row.value}">
        <div class="denom-art ${row.type}">
          <img src="${row.image}" alt="${formatYen(row.value)}">
        </div>
        <div class="denom-body">
          <div class="denom-head">
            <div class="denom-value">${formatYen(row.value)}</div>
            <div class="denom-subtotal" data-subtotal="${row.value}">${formatYen(row.subtotal)}</div>
          </div>
          <div class="qty-row">
            <button type="button" class="step-btn" data-step="-1" data-value="${row.value}" aria-label="-1">−</button>
            <input
              class="qty-input"
              data-qty="${row.value}"
              inputmode="numeric"
              pattern="[0-9]*"
              autocomplete="off"
              enterkeyhint="next"
              aria-label="${copy.qtyLabel(row.value)}"
              value="${formatNumber(row.qty)}"
            >
            <span class="unit">${unit}</span>
            <button type="button" class="step-btn" data-step="1" data-value="${row.value}" aria-label="+1">+</button>
          </div>
        </div>
      </article>
    `;
  }

  function updateTotals(result = calculate(state.quantities)) {
    const copy = t();
    els.grandTotal.textContent = formatYen(result.total);
    els.noteCountLabel.textContent = copy.notesCount(result.noteCount);
    els.coinCountLabel.textContent = copy.coinsCount(result.coinCount);
    els.pieceCountLabel.textContent = copy.piecesCount(result.pieceCount);
    result.rows.forEach((row) => {
      const subtotal = document.querySelector(`[data-subtotal="${row.value}"]`);
      if (subtotal) subtotal.textContent = formatYen(row.subtotal);
    });
  }

  function displayQuantity(qty, focused) {
    return focused ? String(qty) : formatNumber(qty);
  }

  function setQuantity(value, next, options = {}) {
    const key = String(value);
    const qty = sanitizeQuantity(next);
    state.quantities[key] = qty;
    const input = document.querySelector(`[data-qty="${value}"]`);
    if (input && document.activeElement !== input) input.value = displayQuantity(qty, false);
    if (input && options.syncInput) input.value = displayQuantity(qty, document.activeElement === input);
    updateTotals();
    persistWorking();
    if (options.feedback !== false) feedback("tap");
  }

  function bindQuantityInputs() {
    document.querySelectorAll(".qty-input").forEach((input) => {
      input.addEventListener("focus", () => {
        const value = Number(input.dataset.qty);
        input.value = String(state.quantities[String(value)] || 0);
        input.select();
      });
      input.addEventListener("input", () => {
        const integerPart = String(input.value).split(".")[0].replace(/[^\d]/g, "");
        if (input.value !== integerPart) input.value = integerPart;
        const value = Number(input.dataset.qty);
        setQuantity(value, integerPart === "" ? 0 : integerPart, { feedback: false });
      });
      input.addEventListener("blur", () => {
        const value = Number(input.dataset.qty);
        const qty = sanitizeQuantity(input.value);
        setQuantity(value, qty, { feedback: false });
        input.value = formatNumber(qty);
      });
      input.addEventListener("keydown", onQtyKeydown);
    });

    document.querySelectorAll(".step-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const value = Number(button.dataset.value);
        const step = Number(button.dataset.step);
        const current = state.quantities[String(value)] || 0;
        setQuantity(value, Math.max(0, current + step), { syncInput: true });
      });
    });
  }

  function onQtyKeydown(event) {
    const inputs = [...document.querySelectorAll(".qty-input")];
    const index = inputs.indexOf(event.currentTarget);
    const value = Number(event.currentTarget.dataset.qty);
    const current = state.quantities[String(value)] || 0;

    if (event.key === "." || event.key === "," || event.key === "-" || event.key === "e" || event.key === "E") {
      event.preventDefault();
      return;
    }

    if (event.key === "Enter" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = inputs[Math.min(inputs.length - 1, index + 1)];
      next.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (event.altKey || event.metaKey) {
        setQuantity(value, current + 1, { syncInput: true });
      } else {
        const prev = inputs[Math.max(0, index - 1)];
        prev.focus();
      }
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      setQuantity(value, current + 1, { syncInput: true });
    } else if (event.key === "_") {
      event.preventDefault();
      setQuantity(value, Math.max(0, current - 1), { syncInput: true });
    }
  }

  function closeModal() {
    els.modalBackdrop.hidden = true;
    els.modalBody.innerHTML = "";
    els.modalFoot.innerHTML = "";
  }

  function openModal({ title, body, buttons }) {
    els.modalTitle.textContent = title;
    els.modalBody.innerHTML = "";
    els.modalFoot.innerHTML = "";
    if (typeof body === "string") {
      els.modalBody.innerHTML = body;
    } else if (body) {
      els.modalBody.appendChild(body);
    }
    (buttons || []).forEach((button) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = `modal-btn ${button.kind || ""}`.trim();
      node.textContent = button.label;
      node.addEventListener("click", button.onClick);
      els.modalFoot.appendChild(node);
    });
    els.modalBackdrop.hidden = false;
    const focusable = els.modalBody.querySelector("input, button") || els.modalFoot.querySelector("button");
    if (focusable) focusable.focus();
  }

  function recordSummary(record) {
    return `${formatDate(record.savedAt)} · ${formatYen(record.total)}`;
  }

  function renderRecordList(mode) {
    const copy = t();
    if (!state.records.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = copy.emptyRecords;
      return empty;
    }
    const list = document.createElement("div");
    list.className = "record-list";
    state.records.forEach((record) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "record-item";
      item.innerHTML = `<strong>${escapeHtml(record.name)}</strong><span>${recordSummary(record)}</span>`;
      item.addEventListener("click", () => {
        if (mode === "load" || mode === "history") {
          loadRecord(record.id);
        } else if (mode === "delete") {
          confirmDelete(record);
        }
      });
      list.appendChild(item);
    });
    return list;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function openSaveModal() {
    const copy = t();
    const wrap = document.createElement("div");
    const label = document.createElement("label");
    label.className = "field-label";
    label.setAttribute("for", "recordName");
    label.textContent = copy.saveName;
    const input = document.createElement("input");
    input.id = "recordName";
    input.className = "text-input";
    input.maxLength = 40;
    input.placeholder = copy.saveNamePlaceholder;
    input.value = copy.defaultName(nowStamp());
    wrap.append(label, input);
    openModal({
      title: copy.saveTitle,
      body: wrap,
      buttons: [
        { label: copy.cancel, kind: "secondary", onClick: closeModal },
        {
          label: copy.saveConfirm,
          onClick: () => {
            const name = input.value.trim() || copy.defaultName(nowStamp());
            saveRecord(name);
          }
        }
      ]
    });
  }

  function saveRecord(name) {
    const result = calculate(state.quantities);
    const record = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      savedAt: new Date().toISOString(),
      quantities: { ...state.quantities },
      total: result.total,
      noteCount: result.noteCount,
      coinCount: result.coinCount
    };
    state.records.unshift(record);
    persistRecords();
    persistWorking();
    closeModal();
    feedback("ok");
    showToast(t().saved);
  }

  function openRecordModal(mode) {
    const copy = t();
    const titles = {
      load: copy.loadTitle,
      delete: copy.deleteTitle,
      history: copy.historyTitle
    };
    openModal({
      title: titles[mode],
      body: renderRecordList(mode),
      buttons: [{ label: copy.cancel, kind: "secondary", onClick: closeModal }]
    });
  }

  function loadRecord(id) {
    const record = state.records.find((item) => item.id === id);
    if (!record) return;
    DENOMINATIONS.forEach((item) => {
      state.quantities[String(item.value)] = sanitizeQuantity(record.quantities[String(item.value)]);
    });
    persistWorking();
    renderRows();
    closeModal();
    feedback("ok");
    showToast(t().loaded);
  }

  function confirmDelete(record) {
    const copy = t();
    const text = document.createElement("p");
    text.className = "confirm-text";
    text.textContent = copy.deleteConfirm(record.name);
    openModal({
      title: copy.deleteTitle,
      body: text,
      buttons: [
        { label: copy.cancel, kind: "secondary", onClick: () => openRecordModal("delete") },
        {
          label: copy.deleteOk,
          kind: "danger",
          onClick: () => {
            state.records = state.records.filter((item) => item.id !== record.id);
            persistRecords();
            closeModal();
            feedback("ok");
            showToast(copy.deleted);
          }
        }
      ]
    });
  }

  function confirmClear() {
    const copy = t();
    const text = document.createElement("p");
    text.className = "confirm-text";
    text.textContent = copy.clearConfirm;
    openModal({
      title: copy.clearTitle,
      body: text,
      buttons: [
        { label: copy.cancel, kind: "secondary", onClick: closeModal },
        {
          label: copy.clearOk,
          kind: "danger",
          onClick: () => {
            state.quantities = emptyQuantities();
            persistWorking();
            renderRows();
            closeModal();
            feedback("ok");
            showToast(copy.cleared);
          }
        }
      ]
    });
  }

  function openCountModal() {
    const copy = t();
    const result = calculate(state.quantities);
    const table = document.createElement("table");
    table.className = "count-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>${copy.countDenom}</th>
          <th>${copy.countQty}</th>
          <th>${copy.countSubtotal}</th>
        </tr>
      </thead>
      <tbody>
        ${result.rows.map((row) => `
          <tr>
            <td>${formatYen(row.value)}</td>
            <td>${formatNumber(row.qty)}</td>
            <td>${formatYen(row.subtotal)}</td>
          </tr>
        `).join("")}
        <tr>
          <td>${copy.countNotes}</td>
          <td>${formatNumber(result.noteCount)}</td>
          <td>${formatYen(result.notes.reduce((sum, row) => sum + row.subtotal, 0))}</td>
        </tr>
        <tr>
          <td>${copy.countCoins}</td>
          <td>${formatNumber(result.coinCount)}</td>
          <td>${formatYen(result.coins.reduce((sum, row) => sum + row.subtotal, 0))}</td>
        </tr>
        <tr>
          <td>${copy.countAll}</td>
          <td>${formatNumber(result.pieceCount)}</td>
          <td>${formatYen(result.total)}</td>
        </tr>
      </tbody>
    `;
    openModal({
      title: copy.countTitle,
      body: table,
      buttons: [{ label: copy.cancel, kind: "secondary", onClick: closeModal }]
    });
    feedback("tap");
  }

  function exportCsv() {
    const copy = t();
    const result = calculate(state.quantities);
    const header = state.settings.lang === "ja"
      ? ["金種", "枚数", "小計"]
      : ["Denomination", "Quantity", "Subtotal"];
    const lines = [
      header.join(","),
      ...result.rows.map((row) => [row.value, row.qty, row.subtotal].join(",")),
      [state.settings.lang === "ja" ? "紙幣枚数" : "Banknotes", result.noteCount, ""].join(","),
      [state.settings.lang === "ja" ? "硬貨枚数" : "Coins", result.coinCount, ""].join(","),
      [state.settings.lang === "ja" ? "合計" : "Total", result.pieceCount, result.total].join(",")
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    link.href = url;
    link.download = `kinshu-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    feedback("ok");
    showToast(copy.csvDone);
  }

  function buildPrintReport() {
    const copy = t();
    const result = calculate(state.quantities);
    els.printReport.innerHTML = `
      <h1>${copy.printTitle}</h1>
      <p>${copy.printDate}: ${nowStamp()}</p>
      <p>${copy.printTotal}: <strong>${formatYen(result.total)}</strong></p>
      <p>${copy.notesCount(result.noteCount)} / ${copy.coinsCount(result.coinCount)} / ${copy.piecesCount(result.pieceCount)}</p>
      <table>
        <thead>
          <tr>
            <th>${copy.countDenom}</th>
            <th class="num">${copy.countQty}</th>
            <th class="num">${copy.countSubtotal}</th>
          </tr>
        </thead>
        <tbody>
          ${result.rows.map((row) => `
            <tr>
              <td>${formatYen(row.value)}</td>
              <td class="num">${formatNumber(row.qty)}</td>
              <td class="num">${formatYen(row.subtotal)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  function printReport() {
    buildPrintReport();
    feedback("tap");
    window.print();
  }

  function bindChrome() {
    els.langBtn.addEventListener("click", () => {
      state.settings.lang = state.settings.lang === "ja" ? "en" : "ja";
      persistSettings();
      applyLanguage();
      renderRows();
      feedback("tap");
    });
    els.themeBtn.addEventListener("click", () => {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      persistSettings();
      applyTheme();
      applyLanguage();
      feedback("tap");
    });
    els.soundBtn.addEventListener("click", () => {
      state.settings.sound = !state.settings.sound;
      persistSettings();
      applyLanguage();
      if (state.settings.sound) feedback("ok");
    });
    els.countBtn.addEventListener("click", openCountModal);
    els.csvBtn.addEventListener("click", exportCsv);
    els.printBtn.addEventListener("click", printReport);
    els.saveBtn.addEventListener("click", openSaveModal);
    els.loadBtn.addEventListener("click", () => openRecordModal("load"));
    els.deleteBtn.addEventListener("click", () => openRecordModal("delete"));
    els.historyBtn.addEventListener("click", () => openRecordModal("history"));
    els.clearBtn.addEventListener("click", confirmClear);
    els.modalClose.addEventListener("click", closeModal);
    els.modalBackdrop.addEventListener("click", (event) => {
      if (event.target === els.modalBackdrop) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !els.modalBackdrop.hidden) closeModal();
    });
  }

  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }

  function isIos() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function hideInstallBanner() {
    els.installBanner.hidden = true;
    document.body.classList.remove("install-visible");
  }

  function showInstallBanner(mode) {
    if (isStandalone() || localStorage.getItem(STORAGE_INSTALL) === "dismissed") {
      hideInstallBanner();
      return;
    }
    const copy = t();
    els.installText.textContent = mode === "ios" ? copy.installIos : copy.installAndroid;
    els.installBtn.hidden = mode === "ios";
    els.installBanner.hidden = false;
    document.body.classList.add("install-visible");
  }

  function bindInstallPrompt() {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      showInstallBanner("android");
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      hideInstallBanner();
    });

    els.installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      hideInstallBanner();
    });

    els.installDismiss.addEventListener("click", () => {
      localStorage.setItem(STORAGE_INSTALL, "dismissed");
      hideInstallBanner();
    });

    if (isIos() && !isStandalone()) showInstallBanner("ios");
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./" }).catch(() => {
        /* service workers need http(s); calculator still works without install */
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register);
  }

  function init() {
    loadStorage();
    applyTheme();
    applyLanguage();
    renderRows();
    bindChrome();
    bindInstallPrompt();
    registerServiceWorker();
    window.KinshuCalculator = { calculate, sanitizeQuantity, DENOMINATIONS };
  }

  init();
})();
