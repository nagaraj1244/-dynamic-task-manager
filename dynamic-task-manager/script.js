const STORAGE_KEY = "taskflow_tasks_v1";
let tasks = loadFromLocalStorage();
let currentFilter = "all";
let currentCategory = "all";
let draggedTaskId = null;

const $ = (selector) => document.querySelector(selector);
const taskForm = $("#taskForm");
const taskInput = $("#taskInput");
const categoryInput = $("#categoryInput");
const dateInput = $("#dateInput");
const taskList = $("#taskList");
const searchInput = $("#searchInput");

function loadFromLocalStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Could not load saved tasks:", error);
    return [];
  }
}

function saveToLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function makeId() {
  return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function formatDate(dateString) {
  if (!dateString) return "No due date";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(undefined, {
    month: "short", day: "numeric", year: "numeric"
  });
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}

function addTask(title, category, dueDate) {
  tasks.unshift({
    id: makeId(),
    title: title.trim(),
    category,
    dueDate,
    completed: false,
    createdAt: new Date().toISOString()
  });
  saveToLocalStorage();
  render();
  showToast("Task added successfully");
}

function updateTask(id, newTitle) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  const title = prompt("Edit task:", task.title);
  if (title === null) return;
  if (!title.trim()) {
    showToast("Task title cannot be empty");
    return;
  }
  task.title = title.trim();
  saveToLocalStorage();
  render();
  showToast("Task updated");
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  tasks = tasks.filter(task => task.id !== id);
  saveToLocalStorage();
  render();
  showToast("Task deleted");
}

function toggleTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date().toISOString() : null;
  saveToLocalStorage();
  render();
  showToast(task.completed ? "Great work! Task completed" : "Task marked active");
}

function getVisibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  return tasks.filter(task => {
    const matchesStatus = currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed);
    const matchesCategory = currentCategory === "all" || task.category === currentCategory;
    return matchesStatus && matchesCategory && task.title.toLowerCase().includes(query);
  });
}

function createTaskElement(task) {
  const row = document.createElement("article");
  row.className = `task-item${task.completed ? " done" : ""}`;
  row.draggable = true;
  row.dataset.id = task.id;

  const check = document.createElement("button");
  check.className = `check${task.completed ? " checked" : ""}`;
  check.type = "button";
  check.setAttribute("aria-label", task.completed ? "Mark task active" : "Mark task complete");
  check.textContent = task.completed ? "✓" : "";
  check.addEventListener("click", () => toggleTask(task.id));

  const main = document.createElement("div");
  main.className = "task-main";
  const title = document.createElement("div");
  title.className = "task-title";
  title.textContent = task.title;
  const meta = document.createElement("div");
  meta.className = "task-meta";
  const badge = document.createElement("span");
  badge.className = `badge ${task.category}`;
  badge.textContent = task.category;
  const due = document.createElement("span");
  due.textContent = `◷ ${formatDate(task.dueDate)}`;
  if (isOverdue(task)) due.classList.add("overdue");
  meta.append(badge, due);
  main.append(title, meta);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  const edit = document.createElement("button");
  edit.className = "icon-btn";
  edit.type = "button";
  edit.title = "Edit task";
  edit.setAttribute("aria-label", "Edit task");
  edit.textContent = "✎";
  edit.addEventListener("click", () => updateTask(task.id));
  const remove = document.createElement("button");
  remove.className = "icon-btn";
  remove.type = "button";
  remove.title = "Delete task";
  remove.setAttribute("aria-label", "Delete task");
  remove.textContent = "×";
  remove.addEventListener("click", () => deleteTask(task.id));
  actions.append(edit, remove);
  row.append(check, main, actions);

  row.addEventListener("dragstart", () => {
    draggedTaskId = task.id;
    row.classList.add("dragging");
  });
  row.addEventListener("dragend", () => {
    draggedTaskId = null;
    row.classList.remove("dragging");
    document.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
  });
  row.addEventListener("dragover", event => {
    event.preventDefault();
    if (draggedTaskId !== task.id) row.classList.add("drag-over");
  });
  row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
  row.addEventListener("drop", event => {
    event.preventDefault();
    row.classList.remove("drag-over");
    reorderTasks(draggedTaskId, task.id);
  });
  return row;
}

function reorderTasks(sourceId, targetId) {
  if (!sourceId || sourceId === targetId) return;
  const sourceIndex = tasks.findIndex(task => task.id === sourceId);
  const targetIndex = tasks.findIndex(task => task.id === targetId);
  if (sourceIndex < 0 || targetIndex < 0) return;
  const [moved] = tasks.splice(sourceIndex, 1);
  tasks.splice(targetIndex, 0, moved);
  saveToLocalStorage();
  render();
}

function render() {
  const visibleTasks = getVisibleTasks();
  taskList.replaceChildren();
  visibleTasks.forEach(task => taskList.append(createTaskElement(task)));
  $("#emptyState").style.display = visibleTasks.length ? "none" : "block";
  $("#footerCount").textContent = `${visibleTasks.length} ${visibleTasks.length === 1 ? "task" : "tasks"} shown`;

  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;
  const progress = total ? Math.round((completed / total) * 100) : 0;
  $("#allCount").textContent = total;
  $("#activeCount").textContent = active;
  $("#completedCount").textContent = completed;
  $("#totalStat").textContent = total;
  $("#activeStat").textContent = active;
  $("#doneStat").textContent = completed;
  $("#progressStat").textContent = `${progress}%`;
  $("#progressBar").style.width = `${progress}%`;

  document.querySelectorAll("[data-filter]").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === currentFilter);
  });
  document.querySelectorAll(".category-chip").forEach(button => {
    button.classList.toggle("active", button.dataset.category === currentCategory);
  });
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  addTask(title, categoryInput.value, dateInput.value);
  taskForm.reset();
  categoryInput.value = "Work";
  taskInput.focus();
});

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

document.querySelectorAll(".category-chip").forEach(button => {
  button.addEventListener("click", () => {
    currentCategory = currentCategory === button.dataset.category ? "all" : button.dataset.category;
    render();
  });
});

searchInput.addEventListener("input", render);

$("#clearCompleted").addEventListener("click", () => {
  const completedCount = tasks.filter(task => task.completed).length;
  if (!completedCount) {
    showToast("No completed tasks to clear");
    return;
  }
  if (!confirm(`Delete all ${completedCount} completed tasks?`)) return;
  tasks = tasks.filter(task => !task.completed);
  saveToLocalStorage();
  render();
  showToast("Completed tasks cleared");
});

$("#todayLabel").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long", month: "long", day: "numeric"
}).toUpperCase();

render();
