const API_BASE_URL =
    "http://localhost:4566/restapis/d6ee4ce363/dev/_user_request_/api";

// Send requests to the backend
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("weddingToken");

    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

// Login
async function loginUser(email, password) {
    const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });

    if (response.token) {
        localStorage.setItem("weddingToken", response.token);
    } else if (response.body) {
        const body = typeof response.body === "string"
            ? JSON.parse(response.body)
            : response.body;

        if (body.token) {
            localStorage.setItem("weddingToken", body.token);
            return body;
        }
    }

    return response;
}

// Logout
function logoutUser() {
    localStorage.removeItem("weddingToken");
}

// Get all tasks
function getTasks(weddingId) {
    return apiRequest(`/tasks?weddingId=${encodeURIComponent(weddingId)}`);
}

// Search tasks
function searchTasks(weddingId, searchTerm) {
    return apiRequest(
        `/tasks?weddingId=${encodeURIComponent(weddingId)}&search=${encodeURIComponent(searchTerm)}`
    );
}

// Get overdue tasks
function getOverdueTasks(weddingId) {
    return apiRequest(`/tasks/overdue?weddingId=${encodeURIComponent(weddingId)}`);
}

// Get timeline
function getTimeline(weddingId) {
    return apiRequest(`/tasks/timeline?weddingId=${encodeURIComponent(weddingId)}`);
}

// Create a task
function createTask(task) {
    return apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(task)
    });
}

// Update a task
function updateTask(taskId, task) {
    return apiRequest(`/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify(task)
    });
}

// Delete a task
function deleteTask(taskId) {
    return apiRequest(`/tasks/${taskId}`, {
        method: "DELETE"
    });
}

// Generate default checklist
function generateChecklist(weddingId) {
    return apiRequest("/tasks/generate-checklist", {
        method: "POST",
        body: JSON.stringify({ wedding_id: Number(weddingId) })
    });
}


