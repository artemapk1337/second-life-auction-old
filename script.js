// Оно тебе надо — ставки и обратный отсчёт

const BIDS_KEY = "ono-bids";

function readBids() {
  try {
    const value = JSON.parse(localStorage.getItem(BIDS_KEY) ?? "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function writeBids(bids) {
  try {
    localStorage.setItem(BIDS_KEY, JSON.stringify(bids));
  } catch {
    /* приватный режим — просто не сохраняем */
  }
}

const bids = readBids();

document.querySelectorAll(".lot").forEach((lot) => {
  const id = lot.dataset.lot;
  const basePrice = Number(lot.dataset.price) || 0;
  const priceOutput = lot.querySelector("[data-price-output]");
  const button = lot.querySelector(".bid");
  const status = lot.querySelector("[data-status]");
  const saved = Number(bids[id]) || basePrice;
  let price = saved;

  const format = (value) =>
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) + " ₽";

  function render() {
    priceOutput.textContent = format(price);
    if (bids[id]) {
      button.disabled = true;
      button.textContent = "Вы лидируете";
      status.hidden = false;
      status.textContent = "Ваша ставка принята. Следим за торгами.";
    }
  }

  button.addEventListener("click", () => {
    price += 100;
    bids[id] = price;
    writeBids(bids);
    render();
  });

  render();
});

// Отсчёт до закрытия торгов

const countdowns = document.querySelectorAll("[data-countdown]");

function plural(value, forms) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

function nextSunday() {
  const now = new Date();
  const date = new Date(now);
  date.setHours(20, 0, 0, 0);
  const days = (7 - date.getDay()) % 7;
  date.setDate(date.getDate() + days);
  if (date <= now) date.setDate(date.getDate() + 7);
  return date.getTime();
}

function tick() {
  const now = Date.now();

  countdowns.forEach((node) => {
    const end = nextSunday();
    const left = end - now;

    if (left <= 0) {
      node.textContent = "торги закрыты";
      return;
    }

    const days = Math.floor(left / 86_400_000);
    const hours = Math.floor((left % 86_400_000) / 3_600_000);
    const minutes = Math.floor((left % 3_600_000) / 60_000);

    if (days > 0) {
      node.textContent = `до закрытия ${days} ${plural(days, ["день", "дня", "дней"])}`;
    } else if (hours > 0) {
      node.textContent = `до закрытия ${hours} ч ${minutes} мин`;
    } else {
      node.textContent = `до закрытия ${minutes} мин`;
    }
  });
}

tick();
setInterval(tick, 60_000);
