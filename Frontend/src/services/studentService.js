import API from "./api";

// Add Student
export const addStudent = async (studentData) => {
  const response = await API.post("/students", studentData);
  return response.data;
};

// Get Students (with support for search, pagination, and filters)
export const getStudents = async (params = {}) => {
  const response = await API.get("/students", { params });
  return response.data;
};

// Get Student By ID
export const getStudentById = async (id) => {
  const response = await API.get(`/students/${id}`);
  return response.data;
};

// Update Student
export const updateStudent = async (id, studentData) => {
  const response = await API.put(`/students/${id}`, studentData);
  return response.data;
};

// Delete Student
export const deleteStudent = async (id) => {
  const response = await API.delete(`/students/${id}`);
  return response.data;
};