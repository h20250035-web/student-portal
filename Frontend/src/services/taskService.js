import API from "./api";

// Add Task
export const addTask = async (taskData) => {
  const response = await API.post("/tasks", taskData);
  return response.data;
};

// Get Tasks (with support for search, pagination, and filters)
export const getTasks = async (params = {}) => {
  const response = await API.get("/tasks", { params });
  return response.data;
};

// Get Task By ID
export const getTaskById = async (id) => {
  const response = await API.get(`/tasks/${id}`);
  return response.data;
};

// Update Task
export const updateTask = async (id, taskData) => {
  const response = await API.put(`/tasks/${id}`, taskData);
  return response.data;
};

// Delete Task
export const deleteTask = async (id) => {
  const response = await API.delete(`/tasks/${id}`);
  return response.data;
};