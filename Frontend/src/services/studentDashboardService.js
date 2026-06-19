import API from "./api";

export const getStudentAssignments = async (studentId) => {
  const response = await API.get(`/assignments/student/${studentId}`);
  return response.data;
};

export const getStudentDashboard = async () => {
  const response = await API.get("/student-dashboard/overview");
  return response.data;
};

export const getAssignmentDetails = async (assignmentId) => {
  const response = await API.get(`/assignments/${assignmentId}`);
  return response.data;
};