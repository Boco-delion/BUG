const STORAGE_KEY = "kite-analysis-v1";
const chartFrame = document.querySelector("#chart-frame");
const symbolInput = document.querySelector("#symbol-input");
const symbolForm = document.querySelector("#symbol-form");
const instrumentTitle = document.querySelector("#instrument-title");
const externalChart = document.querySelector("#external-chart");
const saveIndicator = document.querySelector("#save-indicator");
const watchButtons = [...document.querySelectorAll(".watch-item")];
const timeframeButtons = [...document.querySelectorAll(".timeframes button")];
const savedFields = ["bias", "direction", "levels", "entry", "stop", "target", "balance", "risk-percent", "notes"];
const defaultState = {
  symbol: "OANDA:XAUUSD",
  name: "Gold / U.S. Dollar",
  interval: "60",
  checks: {},
};

function readState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { ...defaultState };
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new TypeError("Saved analysis must be an object");
    }
    return {
      ...defaultState,
      ...parsed,
      symbol: typeof parsed.symbol === "string" && parsed.symbol.trim() ? parsed.symbol : defaultState.symbol,
      name: typeof parsed.name === "string" ? parsed.name : defaultState.name,
      interval: typeof parsed.interval === "string" ? parsed.interval : defaultState.interval,
      checks: parsed.checks && typeof parsed.checks === "object" && !Array.isArray(parsed.checks) ? parsed.checks : {},
    };
  } catch (error) {
    saveIndicator.textContent = "Saved workspace could not be read";
    saveIndicator.classList.add("error");
    return { ...defaultState };
  }
}

let state = readState();

function chartUrl(symbol, interval) {
  const params = new URLSearchParams({
    symbol,
    interval,
    timezone: "Etc/UTC",
    theme: "dark",
    style: "1",
    locale: "en",
    toolbar_bg: "#111722",
    enable_publishing: "false",
    hide_side_toolbar: "false",
    allow_symbol_change: "true",
    save_image: "false",
    calendar: "false",
    details: "true",
    withdateranges: "true",
  });
  return `https://s.tradingview.com/widgetembed/?${params.toString()}`;
}

function refreshChart() {
  chartFrame.src = chartUrl(state.symbol, state.interval);
  externalChart.href = `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(state.symbol)}`;
}

function selectSymbol(symbol, name = symbol) {
  state.symbol = symbol.trim().toUpperCase();
  state.name = name;
  symbolInput.value = state.symbol;
  instrumentTitle.innerHTML = `${escapeHtml(state.name)} <span class="symbol-tag">${escapeHtml(state.symbol)}</span>`;
  watchButtons.forEach((button) => {
    const selected = button.dataset.symbol === state.symbol;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  refreshChart();
  saveState();
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function updateRisk() {
  const entry = Number(document.querySelector("#entry").value);
  const stop = Number(document.querySelector("#stop").value);
  const target = Number(document.querySelector("#target").value);
  const balance = Number(document.querySelector("#balance").value);
  const riskPercent = Number(document.querySelector("#risk-percent").value);
  const direction = document.querySelector("#direction").value;
  const riskDistance = Math.abs(entry - stop);
  const targetDistance = direction === "long" ? target - entry : entry - target;
  const stopIsValid = direction === "long" ? stop < entry : stop > entry;
  const targetIsValid = targetDistance > 0;
  const riskAmount = balance * (riskPercent / 100);
  const validRisk = balance > 0 && riskPercent > 0 && riskPercent <= 100
    && Number.isFinite(riskAmount) && riskAmount > 0 && Number.isFinite(riskDistance) && riskDistance > 0;

  document.querySelector("#risk-amount").textContent = validRisk ? riskAmount.toFixed(2) : "—";
  document.querySelector("#position-size").textContent = validRisk && stopIsValid
    ? (riskAmount / riskDistance).toFixed(4)
    : "—";
  document.querySelector("#reward-risk").textContent = stopIsValid && targetIsValid && riskDistance > 0
    ? `${(targetDistance / riskDistance).toFixed(2)}R`
    : "—";
}

function saveState() {
  for (const id of savedFields) {
    const field = document.getElementById(id);
    state[id] = field.value;
  }
  state.checks = Object.fromEntries(
    [...document.querySelectorAll("[data-check]")].map((input) => [input.dataset.check, input.checked]),
  );

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saveIndicator.textContent = "Saved locally";
    saveIndicator.classList.remove("error");
  } catch (error) {
    saveIndicator.textContent = "Could not save locally";
    saveIndicator.classList.add("error");
  }
}

function loadSavedFields() {
  for (const id of savedFields) {
    const field = document.getElementById(id);
    if (state[id] !== undefined) field.value = state[id];
  }
  for (const input of document.querySelectorAll("[data-check]")) {
    input.checked = Boolean(state.checks?.[input.dataset.check]);
  }
  updateRisk();
}

watchButtons.forEach((button) => {
  button.addEventListener("click", () => selectSymbol(button.dataset.symbol, button.dataset.name));
});

timeframeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.interval = button.dataset.interval;
    timeframeButtons.forEach((timeframe) => {
      timeframe.setAttribute("aria-pressed", String(timeframe === button));
    });
    refreshChart();
    saveState();
  });
});

symbolForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const symbol = symbolInput.value.trim();
  if (!symbol) {
    symbolInput.focus();
    return;
  }
  selectSymbol(symbol);
});

for (const id of savedFields) {
  document.getElementById(id).addEventListener("input", () => {
    updateRisk();
    saveState();
  });
  document.getElementById(id).addEventListener("change", () => {
    updateRisk();
    saveState();
  });
}

document.querySelectorAll("[data-check]").forEach((input) => {
  input.addEventListener("change", saveState);
});

loadSavedFields();
timeframeButtons.forEach((button) => {
  button.setAttribute("aria-pressed", String(button.dataset.interval === state.interval));
});
selectSymbol(state.symbol, state.name);
