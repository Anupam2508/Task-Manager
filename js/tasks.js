
let tasks = [];

export function setTasks(savedTasks) {
    tasks = savedTasks;
}

export function addTask(title, priority, dueDate) {

    const newTask = {
        id: Date.now() + Math.random(),
        title: title,
        status: "Pending",
        priority: priority,
        dueDate: dueDate
    };

    tasks.push(newTask);
}


export function getTasks() {
    return tasks;
}

// Update task status
export function updateTask(id) {
    const task = tasks.find(task => task.id === id);

    if (task) {
        task.status =
            task.status === "Pending"
                ? "Completed"
                : "Pending";
    }
}

// Delete task
export function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
}
//Edit task title
export function editTask(id, newTitle, newPriority, newDueDate) {
    const task = tasks.find(task => task.id === id);

    if (task) {
        task.title = newTitle;
        task.priority = newPriority;
        task.dueDate = newDueDate;
    }
}
