const STORAGE_KEY = "student_tasks_v1";

// Drawer & navigation elements
const menuBtn = document.getElementById("menu-btn");
const closeDrawerBtn = document.getElementById("close-drawer-btn");
const sideDrawer = document.getElementById("side-drawer");
const drawerBackdrop = document.getElementById("drawer-backdrop");
const navItems = document.querySelectorAll(".nav-item");
const todayPill = document.getElementById("today-pill");

// Summary elements
const summaryPending = document.getElementById("summary-pending");
const summaryCompleted = document.getElementById("summary-completed");
const navPendingCount = document.getElementById("nav-pending-count");
const navCompletedCount = document.getElementById("nav-completed-count");
const summaryButtons = document.querySelectorAll("[data-jump]");

// Views
const views = {
  create: document.getElementById("view-create"),
  pending: document.getElementById("view-pending"),
  completed: document.getElementById("view-completed"),
};

// Form elements
const formHeading = document.getElementById("form-heading");
const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("title-input");
const notesInput = document.getElementById("notes-input");
const categoryInput = document.getElementById("category-input");
const deadlineInput = document.getElementById("deadline-input");
const submitBtn = document.getElementById("submit-btn");
const cancelFormBtn = document.getElementById("cancel-form-btn");

// Lists
const pendingList = document.getElementById("pending-list");
const completedList = document.getElementById("completed-list");
const pendingEmpty = document.getElementById("pending-empty");
const completedEmpty = document.getElementById("completed-empty");

// Info modal elements
const infoBackdrop = document.getElementById("info-backdrop");
const infoModal = document.getElementById("info-modal");
const closeInfoBtn = document.getElementById("close-info-btn");
const infoTaskTitle = document.getElementById("info-task-title");
const infoTaskDeadline = document.getElementById("info-task-deadline");
const infoTaskStatus = document.getElementById("info-task-status");
const infoTaskCategory = document.getElementById("info-task-category");
const infoTaskNotes = document.getElementById("info-task-notes");
const infoTaskCreated = document.getElementById("info-task-created");
const infoTaskCompleted = document.getElementById("info-task-completed");
const infoEditBtn = document.getElementById("info-edit-btn");
const infoDeleteBtn = document.getElementById("info-delete-btn");

// App state
let tasks = loadTasks();
let activeView = "pending";
let editingId = null;
let selectedInfoId = null;

function loadTasks() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    let migrated = false;
    const normalized = raw.map((t) => {
      if (t.completed && !t.completedAt) {
        migrated = true;
        return { ...t, completedAt: new Date().toISOString() };
      }
      return t;
    });
    if (migrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(dateObj) {
  return dateObj.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCreatedOn(task) {
  if (task.createdAt) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(task.createdAt)) {
      const ts = Number(task.id);
      if (Number.isFinite(ts) && ts > 1e12) {
        return formatDateTime(new Date(ts));
      }
      return formatDate(task.createdAt);
    }
    const parsed = new Date(task.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return formatDateTime(parsed);
    }
  }

  const ts = Number(task.id);
  if (Number.isFinite(ts) && ts > 1e12) {
    return formatDateTime(new Date(ts));
  }
  return "—";
}

function formatCompletedOn(task) {
  if (!task.completed) return "Not completed yet";
  if (task.completedAt) {
    const parsed = new Date(task.completedAt);
    if (!Number.isNaN(parsed.getTime())) {
      return formatDateTime(parsed);
    }
  }
  return "—";
}

function getDeadlineBadge(task, today) {
  if (task.completed) {
    return { text: `Deadline: ${formatDate(task.deadline)}`, cls: "done" };
  }
  if (task.deadline < today) {
    return { text: `Overdue (${formatDate(task.deadline)})`, cls: "overdue" };
  }
  if (task.deadline === today) {
    return { text: `Due Today (${formatDate(task.deadline)})`, cls: "due-today" };
  }
  return { text: `Due: ${formatDate(task.deadline)}`, cls: "" };
}

// Side Drawer Controls
function openDrawer() {
  sideDrawer.classList.add("open");
  drawerBackdrop.classList.remove("hidden");
}

function closeDrawer() {
  sideDrawer.classList.remove("open");
  drawerBackdrop.classList.add("hidden");
}

menuBtn.addEventListener("click", openDrawer);
closeDrawerBtn.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);

// View Switching
function switchView(viewName) {
  activeView = viewName;
  Object.entries(views).forEach(([name, el]) => {
    el.classList.toggle("hidden", name !== viewName);
  });
  navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });
  summaryButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.jump === viewName);
  });
  closeDrawer();
}

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const viewName = item.dataset.view;
    if (viewName === "create" && !editingId) {
      resetForm();
    }
    switchView(viewName);
  });
});

summaryButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.jump));
});

// Create / Edit Form
function resetForm() {
  taskForm.reset();
  deadlineInput.value = getTodayString();
  editingId = null;
  formHeading.textContent = "Create Task";
  submitBtn.textContent = "Create Task";
}

function startEdit(task) {
  if (!task || task.completed) return;
  closeInfoModal();
  editingId = task.id;
  titleInput.value = task.title || "";
  notesInput.value = task.notes || "";
  categoryInput.value = task.category || task.subject || "";
  deadlineInput.value = task.deadline || getTodayString();

  formHeading.textContent = "Edit Task";
  submitBtn.textContent = "Save Changes";
  switchView("create");
  titleInput.focus();
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const notes = notesInput.value.trim();
  const category = categoryInput.value.trim();
  const deadline = deadlineInput.value;

  if (!title || !deadline) return;

  let goToView = "pending";

  if (editingId) {
    const existing = tasks.find((t) => t.id === editingId);
    if (existing && existing.completed) {
      goToView = "completed";
    }
    tasks = tasks.map((t) =>
      t.id === editingId ? { ...t, title, notes, category, deadline } : t
    );
  } else {
    tasks.push({
      id: Date.now().toString(),
      title,
      notes,
      category,
      deadline,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    });
  }

  saveTasks();
  resetForm();
  render();
  switchView(goToView);
});

cancelFormBtn.addEventListener("click", () => {
  resetForm();
  switchView("pending");
});

// Task Actions
function toggleTask(id) {
  tasks = tasks.map((t) => {
    if (t.id !== id) return t;
    const nextCompleted = !t.completed;
    return {
      ...t,
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : null,
    };
  });
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  if (editingId === id) resetForm();
  closeInfoModal();
  saveTasks();
  render();
}

// View Task Info Modal
function openInfoModal(task) {
  selectedInfoId = task.id;
  const today = getTodayString();
  const statusText = task.completed
    ? "Completed"
    : task.deadline < today
      ? "Pending (Overdue)"
      : task.deadline === today
        ? "Pending (Due Today)"
        : "Pending";

  infoTaskTitle.textContent = task.title;
  infoTaskDeadline.textContent = formatDate(task.deadline);
  infoTaskStatus.textContent = statusText;
  infoTaskCategory.textContent = task.category || task.subject || "None";
  infoTaskNotes.textContent = task.notes || "No additional details.";
  infoTaskCreated.textContent = formatCreatedOn(task);
  infoTaskCompleted.textContent = formatCompletedOn(task);

  infoEditBtn.classList.toggle("hidden", task.completed);
  infoBackdrop.classList.remove("hidden");
  infoModal.classList.remove("hidden");
}

function closeInfoModal() {
  selectedInfoId = null;
  infoBackdrop.classList.add("hidden");
  infoModal.classList.add("hidden");
}

closeInfoBtn.addEventListener("click", closeInfoModal);
infoBackdrop.addEventListener("click", closeInfoModal);

infoEditBtn.addEventListener("click", () => {
  const task = tasks.find((t) => t.id === selectedInfoId);
  if (task) startEdit(task);
});

infoDeleteBtn.addEventListener("click", () => {
  if (selectedInfoId) deleteTask(selectedInfoId);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeDrawer();
    closeInfoModal();
  }
});

// Render Lists
function buildTaskCard(task, today) {
  const badge = getDeadlineBadge(task, today);

  const li = document.createElement("li");
  li.className = `task-item${task.completed ? " completed" : ""}${
    badge.cls === "overdue" ? " overdue" : ""
  }${badge.cls === "due-today" ? " due-today" : ""}`;

  const top = document.createElement("div");
  top.className = "task-top";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark ${task.title} complete`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const main = document.createElement("div");
  main.className = "task-main";

  const titleEl = document.createElement("div");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;

  const meta = document.createElement("div");
  meta.className = "task-meta";

  const deadlinePill = document.createElement("span");
  deadlinePill.className = `pill${badge.cls ? " " + badge.cls : ""}`;
  deadlinePill.textContent = badge.text;
  meta.appendChild(deadlinePill);

  if (task.completed && task.completedAt) {
    const completedPill = document.createElement("span");
    completedPill.className = "pill done";
    completedPill.textContent = `Completed: ${formatDateTime(new Date(task.completedAt))}`;
    meta.appendChild(completedPill);
  }

  if (task.category || task.subject) {
    const catPill = document.createElement("span");
    catPill.className = "pill";
    catPill.textContent = task.category || task.subject;
    meta.appendChild(catPill);
  }

  main.append(titleEl, meta);
  top.append(checkbox, main);

  const buttons = document.createElement("div");
  buttons.className = "task-buttons";

  const infoBtn = document.createElement("button");
  infoBtn.type = "button";
  infoBtn.className = "action-btn info";
  infoBtn.textContent = "View Task Info";
  infoBtn.addEventListener("click", () => openInfoModal(task));

  buttons.appendChild(infoBtn);

  if (!task.completed) {
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn";
    editBtn.textContent = "Edit Task";
    editBtn.addEventListener("click", () => startEdit(task));
    buttons.appendChild(editBtn);
  }

  li.append(top, buttons);
  return li;
}

function render() {
  const today = getTodayString();

  const pendingTasks = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const completedTasks = tasks
    .filter((t) => t.completed)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  // Update summary & side menu counts
  summaryPending.textContent = pendingTasks.length;
  summaryCompleted.textContent = completedTasks.length;
  navPendingCount.textContent = pendingTasks.length;
  navCompletedCount.textContent = completedTasks.length;

  pendingList.innerHTML = "";
  pendingEmpty.classList.toggle("hidden", pendingTasks.length > 0);
  pendingTasks.forEach((task) => {
    pendingList.appendChild(buildTaskCard(task, today));
  });

  completedList.innerHTML = "";
  completedEmpty.classList.toggle("hidden", completedTasks.length > 0);
  completedTasks.forEach((task) => {
    completedList.appendChild(buildTaskCard(task, today));
  });
}

// Initial setup
todayPill.textContent = new Date().toLocaleDateString(undefined, {
  month: "short",
  day: "numeric",
});
resetForm();
render();
switchView("pending");

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Service worker registration failed:", err);
    });
  });
}
