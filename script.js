const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const searchInput = document.getElementById("searchInput");
const totalTasks = document.getElementById("totalTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");
const taskCounter = document.getElementById("taskCounter");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.querySelector(".theme-icon");

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];
let currentFilter = "all";
let searchTerm = "";

function saveTasks() {
  localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

function saveTheme(theme) {
  localStorage.setItem("taskflow_theme", theme);
}

function loadTheme() {
  const savedTheme = localStorage.getItem("taskflow_theme");
  if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeIcon.textContent = "☀️";
  } else {
    document.body.classList.remove("light-theme");
    themeIcon.textContent = "🌙";
  }
}

function formatDate(dateString) {
  if (!dateString) return "No due date";
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function createTaskObject(title, priority, dueDate) {
  return {
    id: Date.now().toString(),
    title: title.trim(),
    priority,
    dueDate,
    completed: false,
    createdAt: new Date().toISOString()
  };
}

function addTask(title, priority, dueDate) {
  const newTask = createTaskObject(title, priority, dueDate);
  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

function updateTask(taskId, updatedTitle) {
  tasks = tasks.map(task =>
    task.id === taskId
      ? { ...task, title: updatedTitle.trim() }
      : task
  );
  saveTasks();
  renderTasks();
}

function toggleTask(taskId) {
  tasks = tasks.map(task =>
    task.id === taskId
      ? { ...task, completed: !task.completed }
      : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter(task => task.id !== taskId);
  saveTasks();
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
}

function getFilteredTasks() {
  let filtered = [...tasks];

  if (currentFilter === "active") {
    filtered = filtered.filter(task => !task.completed);
  } else if (currentFilter === "completed") {
    filtered = filtered.filter(task => task.completed);
  }

  if (searchTerm.trim() !== "") {
    filtered = filtered.filter(task =>
      task.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  return filtered;
}

function updateSummary() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;

  totalTasks.textContent = total;
  activeTasks.textContent = active;
  completedTasks.textContent = completed;

  if (total === 0) {
    taskCounter.textContent = "You have 0 tasks in your list.";
  } else if (active === 0) {
    taskCounter.textContent = `All ${total} task(s) are completed. Great job!`;
  } else {
    taskCounter.textContent = `You have ${active} active task(s) out of ${total} total.`;
  }
}

function getPriorityClass(priority) {
  if (priority === "High") return "priority-high";
  if (priority === "Medium") return "priority-medium";
  return "priority-low";
}

function createTaskHTML(task) {
  const priorityClass = getPriorityClass(task.priority);
  const statusText = task.completed ? "Completed" : "Active";

  return `
    <li class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
      <div class="task-check">
        <input
          type="checkbox"
          class="task-checkbox"
          ${task.completed ? "checked" : ""}
          aria-label="Mark task as completed"
        />
      </div>

      <div class="task-content">
        <div class="task-top">
          <h3 class="task-title">${task.title}</h3>
          <span class="priority-badge ${priorityClass}">${task.priority} Priority</span>
        </div>

        <div class="task-details">
          <span class="task-date">📅 ${formatDate(task.dueDate)}</span>
          <span class="task-status">${statusText}</span>
        </div>

        <div class="task-actions">
          <button class="action-btn edit-btn" type="button">Edit</button>
          <button class="action-btn delete-btn" type="button">Delete</button>
        </div>
      </div>
    </li>
  `;
}

function renderTasks() {
  const filteredTasks = getFilteredTasks();

  if (filteredTasks.length === 0) {
    taskList.innerHTML = "";
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
    taskList.innerHTML = filteredTasks.map(createTaskHTML).join("");
  }

  updateSummary();
}

function setActiveFilterButton(filter) {
  filterButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });
}

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = taskInput.value.trim();
  const priority = taskPriority.value;
  const dueDate = taskDueDate.value;

  if (!title) return;

  addTask(title, priority, dueDate);

  taskForm.reset();
  taskPriority.value = "Medium";
});

filterButtons.forEach(button => {
  button.addEventListener("click", function () {
    currentFilter = this.dataset.filter;
    setActiveFilterButton(currentFilter);
    renderTasks();
  });
});

searchInput.addEventListener("input", function () {
  searchTerm = this.value;
  renderTasks();
});

clearCompletedBtn.addEventListener("click", function () {
  const hasCompletedTasks = tasks.some(task => task.completed);

  if (!hasCompletedTasks) {
    alert("There are no completed tasks to clear.");
    return;
  }

  const confirmClear = confirm("Are you sure you want to clear all completed tasks?");
  if (confirmClear) {
    clearCompletedTasks();
  }
});

taskList.addEventListener("click", function (event) {
  const taskItem = event.target.closest(".task-item");
  if (!taskItem) return;

  const taskId = taskItem.dataset.id;

  if (event.target.classList.contains("delete-btn")) {
    const confirmDelete = confirm("Do you want to delete this task?");
    if (confirmDelete) {
      deleteTask(taskId);
    }
  }

  if (event.target.classList.contains("edit-btn")) {
    const currentTask = tasks.find(task => task.id === taskId);
    if (!currentTask) return;

    const updatedTitle = prompt("Edit your task:", currentTask.title);

    if (updatedTitle === null) return;

    if (updatedTitle.trim() === "") {
      alert("Task title cannot be empty.");
      return;
    }

    updateTask(taskId, updatedTitle);
  }
});

taskList.addEventListener("change", function (event) {
  if (event.target.classList.contains("task-checkbox")) {
    const taskItem = event.target.closest(".task-item");
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;
    toggleTask(taskId);
  }
});

themeToggle.addEventListener("click", function () {
  document.body.classList.toggle("light-theme");
  const isLight = document.body.classList.contains("light-theme");

  themeIcon.textContent = isLight ? "☀️" : "🌙";
  saveTheme(isLight ? "light" : "dark");
});

loadTheme();
setActiveFilterButton(currentFilter);
renderTasks();