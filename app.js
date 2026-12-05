const STORAGE_KEY = "kanban-board-cards-v1";

const COLUMNS = [
  { id: "todo", title: "To Do" },
  { id: "doing", title: "In Progress" },
  { id: "done", title: "Done" },
];

const DEFAULT_CARDS = [
  { id: "c1", title: "Design landing page", desc: "Create wireframes and pick a color palette.", priority: "high", due: "2026-12-10", column: "todo" },
  { id: "c2", title: "Write project README", desc: "Document setup, usage and contribution guide.", priority: "medium", due: "2026-12-08", column: "todo" },
  { id: "c3", title: "Plan sprint backlog", desc: "Rank features for the next two weeks.", priority: "low", due: "", column: "todo" },
  { id: "c4", title: "Build login form", desc: "Email + password fields with validation.", priority: "high", due: "2026-12-07", column: "doing" },
  { id: "c5", title: "Set up CI pipeline", desc: "Run tests on every pull request.", priority: "medium", due: "2026-12-12", column: "doing" },
  { id: "c6", title: "Choose project name", desc: "Short, memorable, no trademark conflicts.", priority: "low", due: "", column: "done" },
];

let cards = loadCards();
let editingId = null;
let draggedId = null;
let searchQuery = "";

const searchInput = document.getElementById("searchInput");
const addCardBtn = document.getElementById("addCardBtn");
const cardForm = document.getElementById("cardForm");
const formTitle = document.getElementById("formTitle");
const cardTitle = document.getElementById("cardTitle");
const cardDesc = document.getElementById("cardDesc");
const cardPriority = document.getElementById("cardPriority");
const cardDue = document.getElementById("cardDue");
const cardColumn = document.getElementById("cardColumn");
const saveCardBtn = document.getElementById("saveCardBtn");
const cancelCardBtn = document.getElementById("cancelCardBtn");

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // corrupted data, fall back to defaults
  }
  return DEFAULT_CARDS.slice();
}

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDue(due) {
  if (!due) return "";
  const d = new Date(due + "T00:00:00");
  return "Due " + d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(card) {
  if (!card.due || card.column === "done") return false;
  return new Date(card.due + "T23:59:59") < new Date();
}

function matchesSearch(card) {
  if (!searchQuery) return true;
  const hay = (card.title + " " + card.desc).toLowerCase();
  return hay.includes(searchQuery);
}

function render() {
  COLUMNS.forEach(function (col) {
    const container = document.getElementById("cards-" + col.id);
    const list = cards.filter(function (c) { return c.column === col.id; });
    document.getElementById("count-" + col.id).textContent = String(list.length);
    container.innerHTML = "";
    const visible = list.filter(matchesSearch);
    if (visible.length === 0) {
      container.innerHTML = '<p class="empty-note">' +
        (list.length === 0 ? "No cards yet. Drag one here or add a new card." : "No cards match your search.") +
        "</p>";
      return;
    }
    visible.forEach(function (card) {
      const el = document.createElement("div");
      el.className = "card" + (card.column === "done" ? " done-card" : "");
      el.draggable = true;
      el.dataset.id = card.id;
      el.innerHTML =
        "<h3>" + escapeHtml(card.title) + "</h3>" +
        (card.desc ? "<p>" + escapeHtml(card.desc) + "</p>" : "") +
        '<div class="card-meta">' +
        '<span class="tag tag-' + card.priority + '">' + card.priority + "</span>" +
        (card.due ? "<span>" + formatDue(card.due) + (isOverdue(card) ? " (overdue)" : "") + "</span>" : "") +
        "</div>" +
        '<div class="card-actions">' +
        '<button type="button" data-action="edit">Edit</button>' +
        '<button type="button" data-action="delete" class="delete">Delete</button>' +
        "</div>";
      el.addEventListener("dragstart", function () {
        draggedId = card.id;
        el.classList.add("dragging");
      });
      el.addEventListener("dragend", function () {
        draggedId = null;
        el.classList.remove("dragging");
      });
      el.querySelector('[data-action="edit"]').addEventListener("click", function () { openForm(card); });
      el.querySelector('[data-action="delete"]').addEventListener("click", function () {
        if (window.confirm('Delete "' + card.title + '"?')) {
          cards = cards.filter(function (c) { return c.id !== card.id; });
          saveCards();
          render();
        }
      });
      container.appendChild(el);
    });
  });
}

function openForm(card) {
  editingId = card ? card.id : null;
  formTitle.textContent = card ? "Edit Card" : "New Card";
  cardTitle.value = card ? card.title : "";
  cardDesc.value = card ? card.desc : "";
  cardPriority.value = card ? card.priority : "medium";
  cardDue.value = card ? card.due : "";
  cardColumn.value = card ? card.column : "todo";
  cardForm.classList.remove("hidden");
  cardTitle.focus();
}

function closeForm() {
  cardForm.classList.add("hidden");
  editingId = null;
}

function saveCard() {
  const title = cardTitle.value.trim();
  if (!title) {
    window.alert("Please enter a title.");
    cardTitle.focus();
    return;
  }
  const data = {
    title: title,
    desc: cardDesc.value.trim(),
    priority: cardPriority.value,
    due: cardDue.value,
    column: cardColumn.value,
  };
  if (editingId) {
    cards = cards.map(function (c) {
      return c.id === editingId ? Object.assign({}, c, data) : c;
    });
  } else {
    cards.push(Object.assign({ id: "c" + Date.now() }, data));
  }
  saveCards();
  closeForm();
  render();
}

addCardBtn.addEventListener("click", function () { openForm(null); });
cancelCardBtn.addEventListener("click", closeForm);
saveCardBtn.addEventListener("click", saveCard);
cardForm.addEventListener("click", function (e) {
  if (e.target === cardForm) closeForm();
});
searchInput.addEventListener("input", function () {
  searchQuery = searchInput.value.trim().toLowerCase();
  render();
});

document.querySelectorAll(".cards").forEach(function (container) {
  container.addEventListener("dragover", function (e) {
    e.preventDefault();
    container.classList.add("drag-over");
  });
  container.addEventListener("dragleave", function () {
    container.classList.remove("drag-over");
  });
  container.addEventListener("drop", function (e) {
    e.preventDefault();
    container.classList.remove("drag-over");
    if (!draggedId) return;
    const targetColumn = container.id.replace("cards-", "");
    cards = cards.map(function (c) {
      return c.id === draggedId ? Object.assign({}, c, { column: targetColumn }) : c;
    });
    saveCards();
    render();
  });
});

render();
