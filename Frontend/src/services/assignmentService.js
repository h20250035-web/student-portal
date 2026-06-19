import API from "./api";

// Assign Task
export const assignTask = async (assignmentData) => {
  const response = await API.post("/assignments", assignmentData);
  return response.data;
};

// Get Assignments (with support for search, pagination, and filters)
export const getAssignments = async (params = {}) => {
  const response = await API.get("/assignments", { params });
  return response.data;
};

export const getAssignmentDetails = async (assignmentId) => {
  const response = await API.get(`/assignments/${assignmentId}`);
  return response.data;
};

export const submitAssignment = async (assignmentId, formData) => {
  const response = await API.post(`/assignments/${assignmentId}/submit`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const resubmitAssignment = async (assignmentId, formData) => {
  const response = await API.post(`/assignments/${assignmentId}/resubmit`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// Update Assignment Status
export const updateAssignmentStatus = async (id, statusOrPayload) => {
  const payload = typeof statusOrPayload === "string" ? { status: statusOrPayload } : statusOrPayload;
  const response = await API.put(`/assignments/${id}/status`, payload);
  return response.data;
};

// Delete Assignment
export const deleteAssignment = async (id) => {
  const response = await API.delete(`/assignments/${id}`);
  return response.data;
};