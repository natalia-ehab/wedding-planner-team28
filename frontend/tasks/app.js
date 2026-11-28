const loginSection = document.getElementById("loginSection");
const taskSection = document.getElementById("taskSection");
const loginForm = document.getElementById("loginForm");
const taskForm = document.getElementById("taskForm");

const loginMessage = document.getElementById("loginMessage");
const message = document.getElementById("message");
const tasksTableBody = document.getElementById("tasksTableBody");

let editingTaskId = null;
let currentTasks = [];

// Display feedback messages
function showMessage(element, text, type = "") {
    element.textContent = text;
    element.className = type;
}

// Escape values before inserting them into HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Show the Task Management page
function showTaskPage() {
    loginSection.classList.add("hidden");
    taskSection.classList.remove("hidden");
}

// Show the login page
function showLoginPage() {
    taskSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
}

// Login
loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        showMessage(loginMessage, "Logging in...");

        await loginUser(email, password);

        loginForm.reset();
        showTaskPage();
        showMessage(loginMessage, "");
    } catch (error) {
        showMessage(loginMessage, error.message, "error");
    }
});

// Logout
document.getElementById("logoutButton").addEventListener("click", () => {
    logoutUser();
    currentTasks = [];
    tasksTableBody.innerHTML = "";
    document.getElementById("timeline").innerHTML = "";
    document.getElementById("weddingId").value = "";
    resetTaskForm();
    showLoginPage();
});

// Get wedding ID
function getWeddingId() {
    const weddingId = Number(document.getElementById("weddingId").value);

    if (!Number.isInteger(weddingId) || weddingId <= 0) {
        throw new Error("Please enter a valid Wedding ID.");
    }

    return weddingId;
}

// Load all tasks
async function loadTasks() {
    try {
        const weddingId = getWeddingId();

        showMessage(message, "Loading tasks...");

        const tasks = await getTasks(weddingId);

        currentTasks = Array.isArray(tasks) ? tasks : [];
        displayTasks(currentTasks);

        showMessage(message, `${currentTasks.length} task(s) loaded.`, "success");
    } catch (error) {
        showMessage(message, error.message, "error");
    }
}

// Display tasks in the table
function displayTasks(tasks) {
    tasksTableBody.innerHTML = "";

    if (!tasks.length) {
        tasksTableBody.innerHTML =
            '<tr><td colspan="6">No tasks found.</td></tr>';
        return;
    }

    tasks.forEach(task => {
        const row = document.createElement("tr");

        const statusClass = task.task_status === "completed"
            ? "status-completed"
            : task.task_status === "in progress"
                ? "status-in-progress"
                : "status-not-started";

        const dueDate = task.task_due_date
            ? String(task.task_due_date).slice(0, 10)
            : "";

        row.innerHTML = `
            <td>${escapeHTML(task.task_title)}</td>
            <td>${escapeHTML(task.task_category || "-")}</td>
            <td>${escapeHTML(task.task_priority || "-")}</td>
            <td>${escapeHTML(dueDate)}</td>
            <td class="${statusClass}">
                ${escapeHTML(task.task_status)}
            </td>
            <td>
                <button type="button" class="edit-button">Edit</button>
                <button type="button" class="delete-button">Delete</button>
            </td>
        `;

        row.querySelector(".edit-button").addEventListener("click", () => {
            editTask(task);
        });

        row.querySelector(".delete-button").addEventListener("click", () => {
            removeTask(task.task_id);
        });

        tasksTableBody.appendChild(row);
    });
}

// Load Tasks button
document.getElementById("loadTasksButton")
    .addEventListener("click", loadTasks);

// Create or update a task
taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        const weddingId = getWeddingId();

        const task = {
            wedding_id: weddingId,
            task_title: document.getElementById("taskTitle").value.trim(),
            task_description: document.getElementById("taskDescription").value.trim(),
            task_category: document.getElementById("taskCategory").value.trim(),
            task_priority: document.getElementById("taskPriority").value,
            task_due_date: document.getElementById("taskDueDate").value,
            task_assigned_to:
                document.getElementById("taskAssignedTo").value
                    ? Number(document.getElementById("taskAssignedTo").value)
                    : null
        };

        if (!task.task_title || !task.task_due_date) {
            throw new Error("Task title and due date are required.");
        }

        if (editingTaskId !== null) {
            const existingTask = currentTasks.find(
                item => Number(item.task_id) === Number(editingTaskId)
            );

            if (!existingTask) {
                throw new Error("Task not found. Please reload the tasks.");
            }

            task.task_status = existingTask.task_status;

            await updateTask(editingTaskId, task);

            showMessage(message, "Task updated successfully.", "success");
        } else {
            await createTask(task);

            showMessage(message, "Task created successfully.", "success");
        }

        resetTaskForm();
        await loadTasks();

    } catch (error) {
        showMessage(message, error.message, "error");
    }
});

// Fill the form for editing
function editTask(task) {
    editingTaskId = task.task_id;

    document.getElementById("taskTitle").value = task.task_title || "";
    document.getElementById("taskDescription").value = task.task_description || "";
    document.getElementById("taskCategory").value = task.task_category || "";
    document.getElementById("taskPriority").value = task.task_priority || "";
    document.getElementById("taskDueDate").value =
        task.task_due_date ? String(task.task_due_date).slice(0, 10) : "";
    document.getElementById("taskAssignedTo").value =
        task.task_assigned_to || "";

    document.getElementById("formTitle").textContent = "Edit Task";
    document.getElementById("saveTaskButton").textContent = "Update Task";
    document.getElementById("cancelEditButton").classList.remove("hidden");

    showMessage(message, "Editing task #" + task.task_id);
    taskForm.scrollIntoView({ behavior: "smooth" });
}

// Reset the task form
function resetTaskForm() {
    taskForm.reset();
    editingTaskId = null;

    document.getElementById("formTitle").textContent = "Add New Task";
    document.getElementById("saveTaskButton").textContent = "Add Task";
    document.getElementById("cancelEditButton").classList.add("hidden");
}

// Cancel editing
document.getElementById("cancelEditButton")
    .addEventListener("click", resetTaskForm);

// Delete a task
async function removeTask(taskId) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        await deleteTask(taskId);

        showMessage(message, "Task deleted successfully.", "success");
        await loadTasks();
    } catch (error) {
        showMessage(message, error.message, "error");
    }
}

// Search tasks
document.getElementById("searchButton").addEventListener("click", async () => {
    try {
        const weddingId = getWeddingId();
        const searchTerm = document.getElementById("searchInput").value.trim();

        if (!searchTerm) {
            await loadTasks();
            return;
        }

        const results = await searchTasks(weddingId, searchTerm);

        displayTasks(Array.isArray(results) ? results : []);
        showMessage(message, `${results.length} matching task(s).`, "success");
    } catch (error) {
        showMessage(message, error.message, "error");
    }
});

// Show all tasks
document.getElementById("showAllButton")
    .addEventListener("click", async () => {
        document.getElementById("searchInput").value = "";
        await loadTasks();
    });

// Show overdue tasks
document.getElementById("overdueButton").addEventListener("click", async () => {
    try {
        const weddingId = getWeddingId();
        const results = await getOverdueTasks(weddingId);

        displayTasks(Array.isArray(results) ? results : []);
        showMessage(message, `${results.length} overdue task(s).`, "warning");
    } catch (error) {
        showMessage(message, error.message, "error");
    }
});

// Show wedding timeline
document.getElementById("timelineButton").addEventListener("click", async () => {
    const timeline = document.getElementById("timeline");

    try {
        const weddingId = getWeddingId();
        const results = await getTimeline(weddingId);

        timeline.innerHTML = "";

        if (!results.length) {
            timeline.textContent = "No tasks available for the timeline.";
            return;
        }

        results.forEach(task => {
            const item = document.createElement("div");
            item.className = "timeline-item";

            const title = document.createElement("strong");
            title.textContent = task.task_title;

            const details = document.createElement("p");
            details.textContent =
                `${String(task.task_due_date).slice(0, 10)} | ${task.task_status}`;

            item.appendChild(title);
            item.appendChild(details);
            timeline.appendChild(item);
        });

    } catch (error) {
        timeline.textContent = error.message;
    }
});

// Generate default checklist
document.getElementById("generateChecklistButton")
    .addEventListener("click", async () => {
        try {
            const weddingId = getWeddingId();

            const result = await generateChecklist(weddingId);

            showMessage(
                message,
                result.message || "Checklist generated successfully.",
                "success"
            );

            await loadTasks();
        } catch (error) {
            showMessage(message, error.message, "error");
        }
    });

// Restore login state if a token already exists
if (localStorage.getItem("weddingToken")) {
    showTaskPage();
} else {
    showLoginPage();
}

