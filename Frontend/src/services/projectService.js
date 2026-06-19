import API from "./api";

// Create Project (Admin)
export const createProject = async (projectData) => {
  const response = await API.post("/projects", projectData);
  return response.data;
};

// Get Projects List (Admin)
export const getProjects = async (params = {}) => {
  const response = await API.get("/projects", { params });
  return response.data;
};

// Get Project Details (Admin / Student)
export const getProjectDetails = async (id) => {
  const response = await API.get(`/projects/${id}`);
  return response.data;
};

// Update Project (Admin)
export const updateProject = async (id, projectData) => {
  const response = await API.put(`/projects/${id}`, projectData);
  return response.data;
};

// Delete Project (Admin)
export const deleteProject = async (id) => {
  const response = await API.delete(`/projects/${id}`);
  return response.data;
};

// Assign Project (Admin)
export const assignProject = async (assignmentData) => {
  const response = await API.post("/projects/assign", assignmentData);
  return response.data;
};

// Get Project Assignments (Admin)
export const getProjectAssignments = async (params = {}) => {
  const response = await API.get("/projects/assignments", { params });
  return response.data;
};

// Delete Project Assignment (Admin)
export const deleteProjectAssignment = async (id) => {
  const response = await API.delete(`/projects/assignments/${id}`);
  return response.data;
};

// Get Admin Project Stats (Admin)
export const getAdminProjectStats = async () => {
  const response = await API.get("/projects/stats");
  return response.data;
};

// Submit Deliverable for Milestone (Student)
export const submitMilestone = async (projectId, formData) => {
  const response = await API.post(`/projects/submissions/${projectId}/submit`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// Get Submissions for Admin Review (Admin)
export const getProjectReviews = async () => {
  const response = await API.get("/projects/submissions/reviews");
  return response.data;
};

// Review Milestone Submission (Admin)
export const reviewMilestone = async (submissionId, reviewData) => {
  const response = await API.post(`/projects/submissions/${submissionId}/review`, reviewData);
  return response.data;
};

// Get Student Assigned Projects (Student)
export const getStudentProjects = async () => {
  const response = await API.get("/projects/submissions/student/my-projects");
  return response.data;
};

// Get Student Assigned Project Details (Student)
export const getStudentProjectDetails = async (id) => {
  const response = await API.get(`/projects/submissions/student/my-projects/${id}`);
  return response.data;
};

// Get Student Project Stats (Student)
export const getStudentProjectStats = async () => {
  const response = await API.get("/projects/submissions/student/stats");
  return response.data;
};
