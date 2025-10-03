export const API_URL = "https://gabistam.github.io/Demo_API/data/projects.json";

const grid = document.getElementById("projectsGrid");
const chargement = document.getElementById("chargement");
const errorBox = document.getElementById("errorBox");
const retryBoutton = document.getElementById("retryBoutton");
const filtersGroup = document.getElementById("filtersGroup");
const year = document.getElementById("year");

if (year) year.textContent = new Date().getFullYear();

const modal = document.getElementById("projectModal");
const modalBody = document.getElementById("modalBody");
const modalTitleEl = document.getElementById("modalTitle");
const modalDescEl = document.getElementById("modalDesc");

let abortCtrl;
let STATE = {
    allProjects: [],
    technologies: [],
    activeTech: "ALL",
};

async function fetchProjects(projects) {
    try {
        const res = await fetch(API_URL, { projects, cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        if (!data || !Array.isArray(data.projects)) {
            throw new Error("Réponse API invalide.");
        }
        return data;
    } catch (err) {
        throw err;
    }
}

init();

function init() {
    bindGlobalEvents();
    loadData();
}

function bindGlobalEvents() {
    retryBoutton?.addEventListener("click", loadData);

    modal?.addEventListener("click", (e) => {
        const isOverlay = e.target?.dataset?.close === "overlay";
        const isButton = e.target?.dataset?.close === "button";
        if (isOverlay || isButton) closeModal();
    });

    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modal.hidden) closeModal();
    });
}

async function loadData() {
    abortCtrl?.abort();
    abortCtrl = new AbortController();

    show(chargement);
    hide(errorBox);

    try {
        const data = await fetchProjects(abortCtrl.projects);
        STATE.allProjects = data.projects;
        STATE.technologies = Array.isArray(data.technologies) ? data.technologies : [];
        renderFilters();
        renderProjects();
    } catch (err) {
        console.error("API error:", err);
        show(errorBox);
    } finally {
        hide(chargement);
    }
}


function renderFilters() {
    filtersGroup.innerHTML = "";
    const allBtn = makeChip("Tous", "ALL", STATE.activeTech === "ALL");
    filtersGroup.appendChild(allBtn);

    STATE.technologies.forEach((tech) => {
        const btn = makeChip(tech, tech, STATE.activeTech === tech);
        filtersGroup.appendChild(btn);
    });
}

function makeChip(label, value, pressed) {
    const btn = document.createElement("button");
    const baseChip = "inline-flex items-center px-3 py-1.5 rounded-full transition border text-emerald-200 bg-emerald-400/10 border-emerald-300/30 hover:bg-emerald-400/20";
    const activeChip = ["bg-emerald-500/20","border-emerald-400/50","text-emerald-200"];
    btn.className = baseChip;
    btn.type = "button";
    btn.textContent = label;
    btn.setAttribute("aria-pressed", String(!!pressed));
    btn.dataset.tech = value;
    if (pressed) btn.classList.add(...activeChip);

    btn.addEventListener("click", () => {
        STATE.activeTech = value;
        [...filtersGroup.querySelectorAll("button")].forEach((c) => {
            const isActive = c === btn;
            c.setAttribute("aria-pressed", String(isActive));
            c.className = baseChip;
            if (isActive) c.classList.add(...activeChip);
        });
        renderProjects();
    });

    return btn;
}

function renderProjects() {
    const items = filteredProjects();
    grid.innerHTML = "";

    if (items.length === 0) {
        grid.innerHTML = `<p role="status">Aucun projet pour ce filtre.</p>`;
        return;
    }

    const fragment = document.createDocumentFragment();

    items.forEach((p) => {
        const card = document.createElement("article");
        card.className = "bg-gradient-to-b from-card to-[#090d16] border border-white/10 rounded-xl overflow-hidden flex flex-col shadow-soft opacity-0 translate-y-2 animate-[fadeIn_.4s_ease_forwards]";
        card.setAttribute("aria-label", p.title);

        card.innerHTML = `
        <div class="aspect-[16/9] bg-[#0f1625] overflow-hidden">
          <img src="${escapeHtml(p.image || "")}" alt="Aperçu du projet ${escapeHtml(p.title)}" loading="lazy" />
        </div>
        <div class="p-4 flex flex-col gap-2">
          <h3 class="text-lg font-semibold">${escapeHtml(p.title)}</h3>
          <p class="text-white/70">${escapeHtml(p.client || "Client confidentiel")} • ${escapeHtml(p.category || "")}</p>
          <div class="flex flex-wrap gap-2 mt-1">
            ${(p.technologies || []).map(t => `<span class="text-xs px-2 py-1 rounded bg-emerald-400/10 text-emerald-200 border border-emerald-300/30">${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="mt-2">
            <button class="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/10 text-white hover:bg-white/15 transition shadow" type="button" data-open="${p.id}">Voir détails</button>
          </div>
        </div>
        `;

        fragment.appendChild(card);
    });

    grid.appendChild(fragment);

    grid.querySelectorAll("[data-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.open);
        const project = STATE.allProjects.find((p) => p.id === id);
        if (project) openModal(project);
      });
    });
  }

function filteredProjects() {
    if (STATE.activeTech === "ALL") return STATE.allProjects;
    return STATE.allProjects.filter((p) =>
        Array.isArray(p.technologies) && p.technologies.includes(STATE.activeTech)
    );
}


function openModal(project) {
    const {
      title, image, client, category, technologies = [],
      year, duration, description, features = [], url
    } = project;

    modalTitleEl.textContent = escapeHtml(title);
    modalDescEl.textContent = `${escapeHtml(client || "")} • ${escapeHtml(category || "")}`;

    modalBody.innerHTML = `
    <div class="modal__grid">
        <div>
            <div class="modal__media">
                <img src="${escapeHtml(image || "")}" alt="Capture du projet ${escapeHtml(title)}" />
            </div>
        </div>

        <div>
            <div class="kv"><b>Technologies</b>
                <div class="badges">
                    ${technologies.map(t => `<span class="badge">${escapeHtml(t)}</span>`).join("")}
                </div>
            </div>

            <div class="kv"><b>Informations</b>
                <span>Année : ${escapeHtml(String(year || "—"))}</span>
                <span>Durée : ${escapeHtml(duration || "—")}</span>
            </div>

            <div class="kv"><b>Description</b>
                <p>${escapeHtml(description || "—")}</p>
            </div>

            ${Array.isArray(features) && features.length ? `
            <div class="kv"><b>Fonctionnalités clés</b>
                <ul class="features">
                    ${features.map(f => `<li>${escapeHtml(f)}</li>`).join("")}
                </ul>
            </div>` : ""}

        </div>
    </div>

    `;

    modal.hidden = false;
    modal.querySelector(".modal__close").focus();
}

function closeModal() {
    modal.hidden = true;
}


function show(el){ el?.removeAttribute("hidden") }
function hide(el){ el?.setAttribute("hidden","") }

function escapeHtml(str=""){
    return String(str)
        .replaceAll("&","&amp;").replaceAll("<","&lt;")
        .replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
}