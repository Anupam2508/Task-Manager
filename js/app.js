
import {
    addTask,
    getTasks,
    updateTask,
    deleteTask,
    setTasks,
    editTask
} from "./tasks.js";

import {
    saveTasks,
    loadTasks
} from "./storage.js";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const searchInput = document.querySelector("#searchInput");
const statusFilter = document.querySelector("#statusFilter");
const totalTasks = document.querySelector("#totalTasks");
const pendingTasks = document.querySelector("#pendingTasks");
const completedTasks = document.querySelector("#completedTasks");
const priorityInput = document.querySelector("#priorityInput");
const dueDateInput = document.querySelector("#dueDateInput");
const sortFilter = document.querySelector("#sortFilter");
const editDialog = document.querySelector("#editDialog");
const editForm = document.querySelector("#editForm");
const editTitle = document.querySelector("#editTitle");
const editPriority = document.querySelector("#editPriority");
const editDueDate = document.querySelector("#editDueDate");
const cancelEdit = document.querySelector("#cancelEdit");

let editingTaskId = null;
// Load previously saved tasks
setTasks(loadTasks());

// Display tasks
function renderTasks() {
    taskList.innerHTML = "";

    const tasks = getTasks();

    totalTasks.textContent = tasks.length;

    pendingTasks.textContent = tasks.filter(
        task => task.status === "Pending"
        ).length;

    completedTasks.textContent = tasks.filter(
        task => task.status === "Completed"
        ).length;

    const searchText = searchInput.value.toLowerCase();
    const selectedStatus = statusFilter.value;

    let filteredTasks = tasks.filter(task => {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            task.status === selectedStatus;

        return matchesSearch && matchesStatus;


    });

    const priorityOrder = {
    High: 3,
    Medium: 2,
    Low: 1
  };

    if (sortFilter.value === "high-low") {
        filteredTasks.sort((a, b) =>
            (priorityOrder[b.priority] || 0) -
            (priorityOrder[a.priority] || 0)
        );
    }

    else if (sortFilter.value === "low-high") {
        filteredTasks.sort((a, b) =>
            (priorityOrder[a.priority] || 0) -
            (priorityOrder[b.priority] || 0)
        );
    }

    else if (sortFilter.value === "due-date") {
        filteredTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;

            return a.dueDate.localeCompare(b.dueDate);
        });
    }

    if (filteredTasks.length === 0) {
        const message = document.createElement("li");
        message.textContent = "No tasks found!";
        taskList.appendChild(message);
        return;
    }

    filteredTasks.forEach((task) => {
        const li = document.createElement("li");

        const title = document.createElement("span");

        title.innerHTML = `
            <strong>${task.title}</strong>
            <br>
            Status: ${task.status}
            <br>
            Priority: ${task.priority || "Not set"}
            <br>
            Due Date: ${formatDate(task.dueDate)}
        `;
        const priorityBadge = document.createElement("span");
        priorityBadge.textContent = task.priority || "Not set";
        priorityBadge.className =
            `priority-badge priority-${(task.priority || "none").toLowerCase()}`;

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        const deadlineBadge = document.createElement("span");
        const deadlineStatus = getTaskDeadlineStatus(task);
        deadlineBadge.textContent = deadlineStatus;
        deadlineBadge.className =
            `deadline-${deadlineStatus.toLowerCase().replaceAll(" ", "-")}`;


    editBtn.addEventListener("click", function() {

    editingTaskId = task.id;

    // Fill existing task details
    editTitle.value = task.title;
    editPriority.value = task.priority || "Medium";
    editDueDate.value = task.dueDate || "";

    // Open edit popup
    editDialog.showModal();
});
        // Complete button
        const completeBtn = document.createElement("button");
        completeBtn.textContent =
            task.status === "Pending" ? "Complete" : "Undo";
            completeBtn.className = "complete-btn";

        completeBtn.addEventListener("click", function() {
            updateTask(task.id);
            saveTasks(getTasks());
            renderTasks();
        });

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            const confirmDelete = confirm("Are you sure you want to delete this task?");
            if (!confirmDelete) return;
            deleteTask(task.id);
            saveTasks(getTasks());
            renderTasks();
        });

        li.appendChild(title);
        li.appendChild(editBtn);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);
        li.appendChild(priorityBadge);
        li.appendChild(deadlineBadge);

        taskList.appendChild(li);
    });
}
editForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newTitle = editTitle.value.trim();
    const newPriority = editPriority.value;
    const newDueDate = editDueDate.value;

    if (newTitle === "") {
        alert("Task title cannot be empty!");
        return;
    }

    if (newTitle.length > 100) {
        alert("Task title cannot exceed 100 characters!");
        return;
    }

    editTask(
        editingTaskId,
        newTitle,
        newPriority,
        newDueDate
    );

    saveTasks(getTasks());

    editDialog.close();

    editingTaskId = null;

    renderTasks();
});

cancelEdit.addEventListener("click", function() {

    editDialog.close();

    editingTaskId = null;

});

// Add task

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (title.length > 100) {
        alert("Task title cannot exceed 100 characters!");
        return;
    }
    const duplicateTask = getTasks().some(task =>
    task.title.toLowerCase() === title.toLowerCase() &&
    task.status === "Pending"
);

if (duplicateTask) {
    alert("This pending task already exists!");
    return;
}

    // Get priority and due date
    const priority = priorityInput.value;
    const dueDate = dueDateInput.value;

    // Add new task
    addTask(title, priority, dueDate);

    // Save tasks
    saveTasks(getTasks());

    // Display tasks
    renderTasks();

    // Clear inputs
    taskInput.value = "";
    priorityInput.value = "Medium";
    dueDateInput.value = "";
});

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    if (!dateString) return "No deadline";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function getTaskDeadlineStatus(task) {

    if (!task.dueDate) {
        return "No deadline";
    }

    if (task.status === "Completed") {
        return "Completed";
    }

    const today = getTodayDate();

    if (task.dueDate < today) {
        return "Overdue";
    }

    if (task.dueDate === today) {
        return "Due today";
    }

    return "On track";
}
searchInput.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);
sortFilter.addEventListener("change", renderTasks);

renderTasks();
