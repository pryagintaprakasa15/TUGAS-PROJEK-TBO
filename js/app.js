const PRODUCTS = [
  { id: "K01", name: "Arabika Gayo", origin: "Aceh", price: 85000 },
  { id: "K02", name: "Toraja Sapan", origin: "Sulawesi", price: 92000 },
  { id: "K03", name: "Flores Bajawa", origin: "NTT", price: 88000 }
];

const dfa = new OrderDFA();
let cart = [];

const elCatalog = document.getElementById("catalog-grid");
const elCartItems = document.getElementById("cart-items-label");
const elCartTotal = document.getElementById("cart-total-label");
const elGuideText = document.getElementById("guide-text");
const elStatusBanner = document.getElementById("status-banner");
const elStatusTitle = document.getElementById("status-title");
const elStatusDesc = document.getElementById("status-desc");
const elStatePill = document.getElementById("current-state-pill");
const elTapeDisplay = document.getElementById("tape-display");
const elStringVerdict = document.getElementById("string-verdict");
const elTransitionTbody = document.getElementById("transition-tbody");

function formatRupiah(num) {
  return "Rp " + num.toLocaleString("id-ID");
}

function renderCatalog() {
  elCatalog.innerHTML = PRODUCTS.map(
    (p) => `
    <div class="product-card">
      <div>
        <div class="product-tag">${p.origin}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price">${formatRupiah(p.price)}</div>
      </div>
      <button type="button" class="btn-add" data-product-id="${p.id}">+ Tambah (a)</button>
    </div>
  `
  ).join("");

  elCatalog.querySelectorAll(".btn-add").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prod = PRODUCTS.find((item) => item.id === btn.dataset.productId);
      if (prod && (dfa.currentState === "q0" || dfa.currentState === "q1")) {
        cart.push(prod);
      }
      handleInput("a");
    });
  });
}

function renderTransitionTable() {
  const rows = DFA_DEFINITION.states.map((st) => {
    const isCurrentRow = dfa.currentState === st;
    const cells = DFA_DEFINITION.alphabet
      .map((sym) => {
        const target = DFA_DEFINITION.transitions[st][sym];
        const isLastCell =
          dfa.lastTransition &&
          dfa.lastTransition.from === st &&
          dfa.lastTransition.symbol === sym;
        return `<td class="${isLastCell ? "cell-highlight" : ""}">${target}</td>`;
      })
      .join("");

    const label = st === "q5" ? "q5 (F)" : st === "q0" ? "-> q0" : st;
    return `<tr class="${isCurrentRow ? "row-active" : ""}"><td><strong>${label}</strong></td>${cells}</tr>`;
  });

  elTransitionTbody.innerHTML = rows.join("");
}

function updateDiagram() {
  document.querySelectorAll(".state-node").forEach((node) => {
    node.classList.remove("active");
  });
  const activeNode = document.getElementById(`node-${dfa.currentState}`);
  if (activeNode) activeNode.classList.add("active");

  document.querySelectorAll(".edge").forEach((edge) => {
    edge.classList.remove("active-edge");
    edge.setAttribute("marker-end", "url(#arrow)");
  });

  if (dfa.lastTransition) {
    const edgeId = `edge-${dfa.lastTransition.from}-${dfa.lastTransition.to}`;
    const activeEdge = document.getElementById(edgeId);
    if (activeEdge) {
      activeEdge.classList.add("active-edge");
      activeEdge.setAttribute("marker-end", "url(#arrow-active)");
    }
  }
}

function updateUI() {
  const state = dfa.currentState;
  const meta = DFA_DEFINITION.stateMeta[state];

  // Update Keranjang
  if (cart.length === 0) {
    elCartItems.textContent = "Kosong (0 item)";
    elCartTotal.textContent = "Rp 0";
  } else {
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    elCartItems.textContent = `${cart.length} bungkus kopi`;
    elCartTotal.textContent = formatRupiah(total);
  }

  // Update Panduan & Status
  elGuideText.textContent = meta.nextHint;
  elStatusTitle.textContent = meta.title;
  elStatusDesc.textContent =
    state === "q_err" && dfa.errorReason ? `${dfa.errorReason} ${meta.desc}` : meta.desc;

  if (state === "q5") {
    elStatusBanner.dataset.type = "accepted";
  } else if (state === "q_err") {
    elStatusBanner.dataset.type = "rejected";
  } else if (state === "q0") {
    elStatusBanner.dataset.type = "neutral";
  } else {
    elStatusBanner.dataset.type = "active";
  }

  // Highlight tombol aksi yang direkomendasikan
  document.querySelectorAll(".action-btn").forEach((btn) => {
    btn.classList.toggle("recommended", btn.dataset.symbol === meta.recommendedSymbol);
  });

  // Update Pill State & Input Tape
  elStatePill.textContent = `State Aktif: ${state}`;
  elTapeDisplay.textContent =
    dfa.inputHistory.length === 0 ? "ε (Belum ada input)" : dfa.inputHistory.join(" -> ");

  if (state === "q5") {
    elStringVerdict.textContent = "ACCEPTED";
    elStringVerdict.className = "verdict-badge accepted";
  } else if (state === "q_err") {
    elStringVerdict.textContent = "REJECTED";
    elStringVerdict.className = "verdict-badge rejected";
  } else {
    elStringVerdict.textContent = "PROSES";
    elStringVerdict.className = "verdict-badge";
  }

  updateDiagram();
  renderTransitionTable();
}

function handleInput(symbol) {
  dfa.step(symbol);
  updateUI();
}

document.querySelectorAll(".action-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    handleInput(btn.dataset.symbol);
  });
});

document.getElementById("btn-reset").addEventListener("click", () => {
  dfa.reset();
  cart = [];
  updateUI();
});

renderCatalog();
updateUI();
