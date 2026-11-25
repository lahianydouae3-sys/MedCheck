// MedCheck — logique commune (thème, symptômes, résultats, contact)
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage indisponible */ }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }
};

const symptomById = id => SYMPTOMS.find(s => s.id === id);
const savedIds = () => store.get(STORAGE_KEY, []).filter(symptomById);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- Thème ---------- */
const themeToggle = $("#theme-toggle");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const savedTheme = store.get("medcheckTheme", prefersDark ? "dark" : "light");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "☀️ Light mode" : "🌙 Dark mode";
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  }
}
applyTheme(savedTheme);
themeToggle?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  store.set("medcheckTheme", next);
  applyTheme(next);
});

/* ---------- Lien actif ---------- */
const currentPage = location.pathname.split("/").pop() || "index.html";
$$("header nav a").forEach(a => {
  if (a.getAttribute("href") === currentPage) a.setAttribute("aria-current", "page");
});

/* ---------- Alerte d'urgence ---------- */
function emergencyAlert() {
  const box = el("div", "alert");
  box.setAttribute("role", "alert");
  box.append(
    el("strong", "", "This may be an emergency."),
    el("span", "", " Chest pain or difficulty breathing needs immediate attention. Call your local emergency number (141 in Morocco) or go to the nearest emergency room.")
  );
  return box;
}

/* ---------- Page Symptômes ---------- */
const optionsBox = $("#symptom-options");
if (optionsBox) {
  const counter = $("#symptom-count");
  const search = $("#symptom-search");
  const message = $("#form-message");
  const alertSlot = $("#alert-slot");
  const selected = new Set(savedIds());

  SYMPTOMS.forEach(s => {
    const label = el("label", "symptom-option");
    label.dataset.name = s.name.toLowerCase();
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "symptoms";
    input.value = s.id;
    input.checked = selected.has(s.id);
    label.append(input, el("span", "", s.name));
    optionsBox.appendChild(label);
  });

  const boxes = $$("input[name='symptoms']", optionsBox);

  function refresh() {
    const chosen = boxes.filter(b => b.checked).map(b => b.value);
    counter.textContent = `Selected symptoms: ${chosen.length}`;
    message.textContent = "";
    alertSlot.replaceChildren();
    if (chosen.some(id => symptomById(id).urgent)) alertSlot.appendChild(emergencyAlert());
    return chosen;
  }
  boxes.forEach(b => b.addEventListener("change", refresh));
  refresh();

  search.addEventListener("input", () => {
    const q = search.value.toLowerCase().trim();
    let visible = 0;
    $$(".symptom-option", optionsBox).forEach(l => {
      const show = l.dataset.name.includes(q);
      l.hidden = !show;
      if (show) visible++;
    });
    $("#no-match").hidden = visible > 0;
  });

  $("#continue-btn").addEventListener("click", () => {
    const chosen = refresh();
    if (chosen.length === 0) {
      message.textContent = "Select at least one symptom to continue.";
      return;
    }
    store.set(STORAGE_KEY, chosen);
    location.href = "results.html";
  });

  $("#reset-btn").addEventListener("click", () => {
    boxes.forEach(b => (b.checked = false));
    store.remove(STORAGE_KEY);
    refresh();
  });
}

/* ---------- Page Résultats ---------- */
const resultsRoot = $("#results-root");
if (resultsRoot) {
  const clearBtn = $("#clear-results");

  function renderResults() {
    resultsRoot.replaceChildren();
    const ids = savedIds();

    if (ids.length === 0) {
      const empty = el("div", "empty");
      empty.append(el("p", "", "No symptoms selected yet."),
        Object.assign(el("a", "btn", "Choose symptoms"), { href: "symptoms.html" }));
      resultsRoot.appendChild(empty);
      clearBtn.hidden = true;
      return;
    }
    clearBtn.hidden = false;

    if (ids.some(id => symptomById(id).urgent)) resultsRoot.appendChild(emergencyAlert());

    // Symptômes choisis
    resultsRoot.appendChild(el("h2", "", "Your symptoms"));
    const list = el("ul", "symptom-list");
    ids.forEach(id => {
      const s = symptomById(id);
      const li = el("li", s.urgent ? "urgent" : "");
      li.append(el("strong", "", s.name), el("span", "", s.info));
      list.appendChild(li);
    });
    resultsRoot.appendChild(list);

    // Affections courantes correspondantes
    const matches = CONDITIONS
      .map(c => {
        const hits = c.symptoms.filter(id => ids.includes(id)).length;
        return { ...c, hits, score: Math.round((hits / c.symptoms.length) * 100) };
      })
      .filter(c => c.hits >= 2)
      .sort((a, b) => b.score - a.score);

    resultsRoot.appendChild(el("h2", "", "Common conditions with similar symptoms"));
    if (matches.length === 0) {
      resultsRoot.appendChild(el("p", "muted",
        "Your selection does not clearly match a common condition. Select more symptoms or ask a healthcare professional."));
    } else {
      matches.forEach(c => {
        const card = el("article", "condition");
        const head = el("div", "condition-head");
        head.append(el("h3", "", c.name), el("span", "score", `${c.score}% match`));
        const bar = el("div", "bar");
        const fill = el("div", "bar-fill");
        fill.style.width = `${c.score}%`;
        bar.appendChild(fill);
        card.append(head, bar, el("p", "muted", c.advice));
        resultsRoot.appendChild(card);
      });
    }
  }
  renderResults();

  clearBtn.addEventListener("click", () => {
    store.remove(STORAGE_KEY);
    renderResults();
  });
}

/* ---------- Formulaire de contact ---------- */
const contactForm = $("#contact-form");
if (contactForm) {
  const feedback = $("#contact-feedback");
  const submitBtn = contactForm.querySelector("button[type='submit']");

  contactForm.addEventListener("submit", async e => {
    e.preventDefault();
    feedback.hidden = false;
    feedback.textContent = "Sending...";
    submitBtn.disabled = true;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
      });
      if (res.ok) {
        feedback.textContent = "Thank you! Your message has been sent.";
        contactForm.reset();
      } else {
        feedback.textContent = "Something went wrong. Please check your info and try again.";
      }
    } catch {
      feedback.textContent = "Network error. Please try again later.";
    } finally {
      submitBtn.disabled = false;
    }
  });
}