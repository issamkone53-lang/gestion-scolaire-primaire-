const teachers = [
  { id: "sophie", name: "Sophie Martin", level: "CP", initials: "SM", color: "#fce9e1", ink: "#b86f54" },
  { id: "thomas", name: "Thomas Bernard", level: "CP", initials: "TB", color: "#e6f0ff", ink: "#5684be" },
  { id: "claire", name: "Claire Dubois", level: "CE1", initials: "CD", color: "#f9e9f2", ink: "#b2688f" },
  { id: "lucas", name: "Lucas Petit", level: "CE1", initials: "LP", color: "#e7f4ed", ink: "#5c9b76" },
  { id: "emma", name: "Emma Robert", level: "CE2", initials: "ER", color: "#fff1dc", ink: "#b6833d" },
  { id: "hugo", name: "Hugo Richard", level: "CE2", initials: "HR", color: "#eeeaff", ink: "#7669ba" },
  { id: "lea", name: "Léa Moreau", level: "CE2-CM1", initials: "LM", color: "#e4f4f4", ink: "#4b8e8d" },
  { id: "antoine", name: "Antoine Simon", level: "CM1", initials: "AS", color: "#fce9e1", ink: "#b86f54" },
  { id: "julie", name: "Julie Laurent", level: "CM1", initials: "JL", color: "#e6f0ff", ink: "#5684be" },
  { id: "nicolas", name: "Nicolas Michel", level: "CM2", initials: "NM", color: "#f9e9f2", ink: "#b2688f" },
  { id: "camille", name: "Camille Lefebvre", level: "CM2", initials: "CL", color: "#e7f4ed", ink: "#5c9b76" },
  { id: "paul", name: "Paul Garcia", level: "CP-CE1", initials: "PG", color: "#fff1dc", ink: "#b6833d" },
];

const initialWorks = [
  { id: "w-1", title: "Séquence : les solides", category: "Préparation de cours", teacherId: "sophie", classroom: "CP", date: daysAgo(0), status: "À traiter", note: "Préparation de la séquence de géométrie." },
  { id: "w-2", title: "Évaluation de lecture", category: "Évaluation", teacherId: "claire", classroom: "CE1", date: daysAgo(0), status: "En cours", note: "Évaluation de fin de période." },
  { id: "w-3", title: "Sortie au musée — compte rendu", category: "Compte rendu", teacherId: "emma", classroom: "CE2", date: daysAgo(1), status: "Validé", note: "Compte rendu de la sortie au musée." },
  { id: "w-4", title: "Projet jardin pédagogique", category: "Projet de classe", teacherId: "antoine", classroom: "CM1", date: daysAgo(1), status: "À traiter", note: "Calendrier et organisation du jardin de classe." },
  { id: "w-5", title: "Dictée préparée — semaine 20", category: "Préparation de cours", teacherId: "thomas", classroom: "CP", date: daysAgo(2), status: "Validé", note: "Liste des mots et texte de dictée." },
  { id: "w-6", title: "Bilan de la période 4", category: "Compte rendu", teacherId: "nicolas", classroom: "CM2", date: daysAgo(3), status: "En cours", note: "Bilan des apprentissages en mathématiques." },
  { id: "w-7", title: "Fiche de calcul mental", category: "Autre document", teacherId: "lucas", classroom: "CE1", date: daysAgo(4), status: "À traiter", note: "Fiche hebdomadaire pour les élèves." },
  { id: "w-8", title: "Préparation : fractions simples", category: "Préparation de cours", teacherId: "hugo", classroom: "CE2", date: daysAgo(5), status: "Validé", note: "Séance de découverte des fractions." },
];

const storageKey = "ecolia-primary-school-v1";
let works = loadWorks();
let activeFilter = "Tous";
let toastTimeout;

function daysAgo(count) {
  const date = new Date();
  date.setDate(date.getDate() - count);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function loadWorks() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return initialWorks;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Les données locales sont invalides.");
    return parsed;
  } catch (error) {
    console.error("Impossible de charger les travaux enregistrés.", error);
    return initialWorks;
  }
}

function saveWorks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(works));
    return true;
  } catch (error) {
    console.error("Impossible d’enregistrer les travaux.", error);
    showToast("L’enregistrement a échoué. Vérifiez l’espace disponible.");
    return false;
  }
}

function getTeacher(id) {
  return teachers.find((teacher) => teacher.id === id) || teachers[0];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatDate(value) {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);
}

function statusClass(status) {
  return status === "À traiter" ? "status-pending" : status === "En cours" ? "status-progress" : "status-approved";
}

function statusMarkup(status) {
  return `<span class="status ${statusClass(status)}">${escapeHtml(status)}</span>`;
}

function iconMarkup(kind) {
  const icons = {
    file: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.8h7l3 3v11H5z"/><path d="M12 2.8v3h3M7.5 10h5M7.5 13h5"/></svg>',
    people: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="7" cy="7" r="3"/><path d="M2.5 16v-1a4.5 4.5 0 0 1 9 0v1zM13 4.5a3 3 0 0 1 0 5.8M14 12a4 4 0 0 1 3.5 4"/></svg>',
    pending: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 1.5"/></svg>',
    check: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5 8 14l8-8"/></svg>',
  };
  return icons[kind];
}

function teacherAvatar(teacher, className = "mini-avatar") {
  return `<span class="${className}" style="background:${teacher.color};color:${teacher.ink}">${escapeHtml(teacher.initials)}</span>`;
}

function getPendingCount() {
  return works.filter((work) => work.status === "À traiter").length;
}

function renderStats() {
  const pending = getPendingCount();
  const approved = works.filter((work) => work.status === "Validé").length;
  const cards = [
    { label: "Enseignants", value: teachers.length, foot: "Une équipe au complet", kind: "people", color: "purple" },
    { label: "Travaux reçus", value: works.length, foot: "Transmis par l’équipe", kind: "file", color: "orange" },
    { label: "À traiter", value: pending, foot: pending ? "À examiner prochainement" : "Tout est à jour", kind: "pending", color: "blue" },
    { label: "Travaux validés", value: approved, foot: "Bravo pour le suivi !", kind: "check", color: "green" },
  ];
  document.querySelector("#dashboard-stats").innerHTML = cards.map((card) => `
    <article class="stat-card">
      <div class="stat-topline">${card.label}<span class="stat-icon ${card.color}">${iconMarkup(card.kind)}</span></div>
      <div class="stat-value">${card.value}</div><div class="stat-foot">${card.foot}</div>
    </article>`).join("");
}

function renderRecent() {
  const list = [...works].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const container = document.querySelector("#recent-list");
  if (!list.length) {
    container.innerHTML = '<div class="empty-state"><span>✦</span><strong>Pas encore de travail</strong><p>Les travaux ajoutés apparaîtront ici.</p></div>';
    return;
  }
  container.innerHTML = list.map((work) => {
    const teacher = getTeacher(work.teacherId);
    return `<article class="recent-item"><span class="file-icon">${iconMarkup("file")}</span><div class="recent-copy"><strong>${escapeHtml(work.title)}</strong><small>${escapeHtml(teacher.name)} · ${escapeHtml(work.classroom)} · ${formatDate(work.date)}</small></div>${statusMarkup(work.status)}</article>`;
  }).join("");
}

function renderTeacherSummary() {
  const summary = teachers.slice(0, 4);
  document.querySelector("#teacher-summary").innerHTML = summary.map((teacher) => {
    const count = works.filter((work) => work.teacherId === teacher.id).length;
    return `<div class="teacher-summary-row">${teacherAvatar(teacher)}<div class="teacher-row-info"><strong>${escapeHtml(teacher.name)}</strong><small>${escapeHtml(teacher.level)}</small></div><span class="teacher-work-count">${count} ${count === 1 ? "travail" : "travaux"}</span></div>`;
  }).join("");
}

function renderWorkTable() {
  const query = document.querySelector("#work-search").value.trim().toLocaleLowerCase("fr");
  const filtered = [...works].filter((work) => {
    const teacher = getTeacher(work.teacherId);
    const matchesStatus = activeFilter === "Tous" || work.status === activeFilter;
    const matchesQuery = `${work.title} ${teacher.name} ${work.classroom} ${work.category}`.toLocaleLowerCase("fr").includes(query);
    return matchesStatus && matchesQuery;
  }).sort((a, b) => b.date.localeCompare(a.date));
  const body = document.querySelector("#work-table-body");
  body.innerHTML = filtered.map((work) => {
    const teacher = getTeacher(work.teacherId);
    const action = work.status === "À traiter"
      ? `<button class="row-action" data-action="progress" data-id="${escapeHtml(work.id)}">Examiner</button>`
      : work.status === "En cours"
        ? `<button class="row-action" data-action="approve" data-id="${escapeHtml(work.id)}">Valider</button>`
        : '<button class="row-action" disabled>Terminé</button>';
    return `<tr>
      <td><div class="work-title-cell"><span class="file-icon">${iconMarkup("file")}</span><div><strong>${escapeHtml(work.title)}</strong><small>${escapeHtml(work.category)}</small></div></div></td>
      <td><div class="work-teacher">${teacherAvatar(teacher)}<span>${escapeHtml(teacher.name)}</span></div></td>
      <td>${escapeHtml(work.classroom)}</td><td>${formatDate(work.date)}</td><td>${statusMarkup(work.status)}</td><td>${action}</td>
    </tr>`;
  }).join("");
  document.querySelector("#empty-state").classList.toggle("hidden", filtered.length > 0);
  document.querySelector(".work-table-wrap").classList.toggle("hidden", filtered.length === 0);
  document.querySelector("#table-count").textContent = `${filtered.length} ${filtered.length > 1 ? "travaux affichés" : "travail affiché"}`;
  document.querySelector("#count-all").textContent = works.length;
  document.querySelector("#count-pending").textContent = getPendingCount();
}

function renderTeachers() {
  document.querySelector("#teacher-grid").innerHTML = teachers.map((teacher) => {
    const teacherWorks = works.filter((work) => work.teacherId === teacher.id);
    const waiting = teacherWorks.filter((work) => work.status === "À traiter").length;
    return `<article class="teacher-card"><div class="teacher-card-top">${teacherAvatar(teacher, "teacher-avatar")}<div class="teacher-card-name"><strong>${escapeHtml(teacher.name)}</strong><small>Enseignant · ${escapeHtml(teacher.level)}</small></div><span class="teacher-card-badge"><span class="online-dot"></span>Actif</span></div><div class="teacher-card-bottom"><span>Travaux transmis</span><strong>${teacherWorks.length}</strong><span>${waiting ? `${waiting} à traiter` : "À jour"}</span></div></article>`;
  }).join("");
}

function render() {
  renderStats();
  renderRecent();
  renderTeacherSummary();
  renderWorkTable();
  renderTeachers();
  document.querySelector("#nav-pending").textContent = getPendingCount();
}

function showPage(name) {
  const titles = { dashboard: "Vue d’ensemble", travaux: "Travaux reçus", enseignants: "Enseignants" };
  document.querySelectorAll(".page-view").forEach((view) => view.classList.toggle("active", view.id === `page-${name}`));
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.page === name));
  document.querySelector("#breadcrumb-current").textContent = titles[name];
  document.querySelector("#sidebar").classList.remove("open");
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function openModal() {
  const modal = document.querySelector("#work-modal");
  modal.classList.remove("hidden");
  modal.querySelector('[name="date"]').value = daysAgo(0);
  modal.querySelector('[name="title"]').focus();
}

function closeModal() {
  document.querySelector("#work-modal").classList.add("hidden");
}

document.querySelectorAll("[data-page]").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.page)));
document.querySelectorAll("[data-page-link]").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.pageLink)));
document.querySelectorAll("[data-open-modal]").forEach((button) => button.addEventListener("click", openModal));
document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
document.querySelector("#work-modal").addEventListener("click", (event) => {
  if (event.target.id === "work-modal") closeModal();
});
document.querySelector("#mobile-menu").addEventListener("click", () => document.querySelector("#sidebar").classList.toggle("open"));
document.querySelector("#work-search").addEventListener("input", renderWorkTable);
document.querySelectorAll(".filter-tab").forEach((tab) => tab.addEventListener("click", () => {
  activeFilter = tab.dataset.filter;
  document.querySelectorAll(".filter-tab").forEach((item) => item.classList.toggle("active", item === tab));
  renderWorkTable();
}));

document.querySelector("#work-table-body").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const work = works.find((item) => item.id === button.dataset.id);
  if (!work) return;
  const previousStatus = work.status;
  if (button.dataset.action === "progress") work.status = "En cours";
  if (button.dataset.action === "approve") work.status = "Validé";
  if (!saveWorks()) {
    work.status = previousStatus;
    return;
  }
  render();
  showToast(work.status === "Validé" ? "Travail validé avec succès." : "Travail passé en cours d’examen.");
});

document.querySelector("#work-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const work = {
    id: `w-${Date.now()}`,
    title: formData.get("title").trim(),
    category: formData.get("category"),
    teacherId: formData.get("teacher"),
    classroom: formData.get("classroom"),
    date: formData.get("date"),
    status: "À traiter",
    note: formData.get("note").trim(),
  };
  if (!work.title || !work.teacherId || !work.date) return;
  works.unshift(work);
  if (!saveWorks()) {
    works.shift();
    return;
  }
  event.currentTarget.reset();
  closeModal();
  render();
  showPage("travaux");
  showToast("Travail ajouté à la liste des travaux reçus.");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    showPage("travaux");
    document.querySelector("#work-search").focus();
  }
});

document.querySelector("#teacher-select").innerHTML = teachers.map((teacher) => `<option value="${teacher.id}">${escapeHtml(teacher.name)} — ${escapeHtml(teacher.level)}</option>`).join("");
const today = new Date();
document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(today);
document.querySelector("#welcome-date").textContent = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(today).toLocaleUpperCase("fr");
render();
