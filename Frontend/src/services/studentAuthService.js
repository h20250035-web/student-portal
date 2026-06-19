import API from "./api";

/**
 * Student Login
 * Backend returns: { token, student: { id, name, rollNumber, email, role: "student", ... } }
 * 
 * We normalize this to: { token, user: { ..., role: "student" } }
 * 
 * User object structure:
 * {
 *   id: string,
 *   name: string,
 *   email: string,
 *   mobile: string,
 *   rollNumber: string,
 *   semester: number,
 *   role: "student"
 * }
 */
export const studentLogin = async (loginData) => {
  const response = await API.post("/student-auth/login", loginData);
  
  // Normalize backend response: backend returns "student" key, we normalize to "user"
  if (response.data.student) {
    response.data.user = {
      ...response.data.student,
      role: "student",
    };
    delete response.data.student;
  }

  // Persist token and user in localStorage for client auth
  try {
    if (typeof window !== 'undefined' && response.data.token && response.data.user) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
  } catch {}
  
  return response.data;
};

/**
 * Get Student Profile (Protected)
 */
export const getStudentProfile = async () => {
  const response = await API.get("/student-auth/profile");
  return response.data;
};

/**
 * Update Student Profile (Protected)
 */
export const studentUpdateProfile = async (profileData) => {
  const response = await API.put("/student-auth/profile", profileData);
  return response.data;
};

/**
 * Change Student Password (Protected)
 */
export const studentChangePassword = async (passwordData) => {
  const response = await API.put("/student-auth/change-password", passwordData);
  return response.data;
};

/**
 * Student Registration
 * Sends registration data and returns token + student (normalized to user)
 */
export const studentRegister = async (registerData) => {
  const response = await API.post("/student-auth/register", registerData);
  // no-op: response normalized below
  if (response.data.student) {
    response.data.user = { ...response.data.student, role: "student" };
    delete response.data.student;
  }
  return response.data;
};