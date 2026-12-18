/* =========================================================
   Ateliê Norte · Checkout demonstrativo com integração BodyCode
   Sem bibliotecas. Nenhum dado é enviado a servidores,
   exceto o código informado, enviado à API do BodyCode.
   ========================================================= */

const BODYCODE_ENDPOINT = "https://bodycode-api-latest.onrender.com/api/shared-measurements";
const REQUEST_TIMEOUT_MS = 60000; // a API gratuita pode levar um tempo para "acordar"

// Campos do formulário que recebem valores da API (chave = propriedade da API)
const MEASURE_KEYS = ["bust", "chest", "waist", "hip", "thigh", "shoeSize"];

// Produtos ilustrativos do pedido
const ORDER_ITEMS = [
  { name: "Camisa de linho Lisboa", meta: "Off-white · Tam. M · Qtd. 1", price: 389.9, color: "#e6e2d8", icon: "shirt" },
  { name: "Calça alfaiataria Reta", meta: "Grafite · Tam. 40 · Qtd. 1", price: 459.0, color: "#cfcfcc", icon: "pants" },
  { name: "Blazer estruturado Norte", meta: "Preto · Tam. M · Qtd. 1", price: 729.0, color: "#bdbdba", icon: "shirt" },
];

const ICONS = {
  shirt: "M8 4 3 8l3 4 2-1v9h8v-9l2 1 3-4-5-4a4 4 0 0 1-8 0Z",
  pants: "M7 3h10l1 18h-4l-2-10-2 10H6L7 3Z",
};

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/* ---------- Resumo do pedido ---------- */
function renderOrder() {
  const list = document.getElementById("items");
  let subtotal = 0;

  ORDER_ITEMS.forEach((item) => {
    subtotal += item.price;

    const li = document.createElement("li");
    li.className = "item";

    const thumb = document.createElement("div");
    thumb.className = "thumb";
    thumb.style.background = item.color;
    thumb.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[item.icon]}"/></svg>`;

    const info = document.createElement("div");
    const name = document.createElement("p");
    name.className = "item-name";
    name.textContent = item.name;
    const meta = document.createElement("p");
    meta.className = "item-meta";
    meta.textContent = item.meta;
    info.append(name, meta);

    const price = document.createElement("span");
    price.className = "item-price";
    price.textContent = brl.format(item.price);

    li.append(thumb, info, price);
    list.appendChild(li);
  });

  document.getElementById("subtotal").textContent = brl.format(subtotal);
  document.getElementById("total").textContent = brl.format(subtotal); // frete grátis
}

/* ---------- Elementos da integração ---------- */
const codeInput = document.getElementById("bc-code");
const importBtn = document.getElementById("bc-btn");
const btnLabel = importBtn.querySelector(".btn-label");
const statusBox = document.getElementById("bc-status");
const updatedBox = document.getElementById("bc-updated");

function setLoading(isLoading) {
  importBtn.disabled = isLoading;
  importBtn.classList.toggle("loading", isLoading);
  btnLabel.textContent = isLoading ? "Consultando BodyCode…" : "Importar medidas";
  codeInput.readOnly = isLoading;
}

function showStatus(type, message) {
  statusBox.className = `status ${type}`;
  statusBox.textContent = message;
  statusBox.hidden = false;
}

function clearStatus() {
  statusBox.hidden = true;
  updatedBox.hidden = true;
}

/* ---------- Preenchimento dos campos ---------- */
function fieldWrapper(key) {
  return document.querySelector(`.field[data-key="${key}"]`);
}

function fillMeasurements(values) {
  MEASURE_KEYS.forEach((key) => {
    const input = document.getElementById(key);
    const wrapper = fieldWrapper(key);
    const raw = values[key];
    const num = typeof raw === "number" ? raw : Number(raw);

    // Ausente, nulo ou inválido: mantém o campo vazio
    if (raw === null || raw === undefined || raw === "" || !Number.isFinite(num)) {
      input.value = "";
      wrapper.classList.remove("imported");
      return;
    }
    input.value = num;
    wrapper.classList.add("imported");
  });
}

// Ao editar manualmente, remove o destaque de importação
MEASURE_KEYS.forEach((key) => {
  document.getElementById(key).addEventListener("input", () => {
    fieldWrapper(key).classList.remove("imported");
  });
});

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" });
}

/* ---------- Requisição real ao BodyCode ---------- */
async function importMeasurements() {
  const code = codeInput.value.trim();

  if (!code) {
    showStatus("error", "Informe o código de compartilhamento do BodyCode.");
    updatedBox.hidden = true;
    codeInput.focus();
    return;
  }

  clearStatus();
  setLoading(true);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(BODYCODE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
      signal: controller.signal,
    });

    if (!response.ok) {
      showStatus("error", httpErrorMessage(response.status));
      return;
    }

    const data = await response.json();
    if (!data || typeof data.values !== "object" || data.values === null) {
      showStatus("error", "O BodyCode retornou uma resposta inesperada. Tente novamente.");
      return;
    }

    fillMeasurements(data.values);
    showStatus("success", "Suas medidas foram importadas com sucesso através do BodyCode.");

    const formatted = data.updatedAt ? formatDate(data.updatedAt) : null;
    if (formatted) {
      updatedBox.textContent = `Última atualização das medidas: ${formatted}`;
      updatedBox.hidden = false;
    }
  } catch (err) {
    // Falha de rede, CORS, timeout ou JSON inválido
    showStatus("error", "Não foi possível estabelecer comunicação com o BodyCode. Verifique sua conexão e tente novamente.");
  } finally {
    clearTimeout(timer);
    setLoading(false);
  }
}

function httpErrorMessage(status) {
  switch (status) {
    case 400: return "O código informado possui formato inválido. Confira e tente novamente.";
    case 404: return "Este código não existe, foi revogado ou não possui medidas disponíveis.";
    case 429: return "O limite de consultas foi atingido. Aguarde alguns instantes e tente de novo.";
    case 500: return "Ocorreu uma falha no serviço do BodyCode. Tente novamente mais tarde.";
    default:  return `Não foi possível importar as medidas (erro ${status}).`;
  }
}

/* ---------- Eventos ---------- */
importBtn.addEventListener("click", importMeasurements);
codeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); importMeasurements(); }
});

// Finalização apenas ilustrativa
document.getElementById("finish-btn").addEventListener("click", () => {
  document.getElementById("finish-msg").hidden = false;
});

renderOrder();
