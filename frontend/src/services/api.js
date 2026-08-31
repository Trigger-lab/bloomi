const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ─── Token Helpers ────────────────────────────────────────────────────────────
const getAccessToken = () => localStorage.getItem('access_token');
const getRefreshToken = () => localStorage.getItem('refresh_token');
const setTokens = (access, refresh) => {
  localStorage.setItem('access_token', access);
  if (refresh) localStorage.setItem('refresh_token', refresh);
};
const clearTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

// ─── Base Fetch with Auth ─────────────────────────────────────────────────────
const authFetch = async (url, options = {}) => {
  const token = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  let res = await fetch(`${BASE_URL}${url}`, { ...options, headers });

  // Auto-refresh on 401
  if (res.status === 401) {
    const refreshed = await refreshToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${getAccessToken()}`;
      res = await fetch(`${BASE_URL}${url}`, { ...options, headers });
    } else {
      clearTokens();
      window.location.href = '/login';
      throw new Error('Session expired');
    }
  }

  return res;
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const register = async (data) => {
  const res = await fetch(`${BASE_URL}/accounts/api/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const login = async (email, password) => {
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok && data.access) {
      setTokens(data.access, data.refresh);
      if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
    }
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { detail: 'Cannot reach the server. Make sure the backend is running.' } };
  }
};

export const logout = async () => {
  const refresh = getRefreshToken();
  try {
    await authFetch('/accounts/api/logout/', {
      method: 'POST',
      body: JSON.stringify({ refresh }),
    });
  } catch (_) { /* ignore */ }
  clearTokens();
};

export const refreshToken = async () => {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE_URL}/accounts/api/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (res.ok) {
      const data = await res.json();
      setTokens(data.access, data.refresh);
      return true;
    }
  } catch (_) { /* ignore */ }
  return false;
};

export const getCurrentUser = () => {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
};

export const changePassword = async (data) => {
  const res = await authFetch('/accounts/api/users/change-password/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getProfile = async () => {
  const res = await authFetch('/accounts/api/users/profile/');
  return res.json();
};

export const updateProfile = async (data) => {
  const res = await authFetch('/accounts/api/users/profile/', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return res.json();
};

// ─── Courses ──────────────────────────────────────────────────────────────────
export const getCourses = async () => {
  const res = await fetch(`${BASE_URL}/course/courses/`);
  return res.json();
};

export const getCourse = async (id) => {
  const res = await fetch(`${BASE_URL}/course/courses/${id}/`);
  return res.json();
};

export const createCourse = async (data) => {
  const res = await authFetch('/course/courses/add/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.json();
};

export const rateCourse = async (data) => {
  const res = await authFetch('/course/course-rating/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getExperts = async () => {
  const res = await fetch(`${BASE_URL}/course/experts/`);
  return res.json();
};

// ─── Enrollment ───────────────────────────────────────────────────────────────
export const enrollInCourse = async (courseId) => {
  const res = await authFetch('/enrollment/enrollments/create/', {
    method: 'POST',
    body: JSON.stringify({ course: courseId }),
  });
  return { ok: res.ok, data: await res.json() };
};

export const getEnrollments = async () => {
  const res = await authFetch('/enrollment/enrollments/');
  return res.json();
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const getNotifications = async () => {
  const res = await authFetch('/notification/notifications/');
  return res.json();
};

export const markNotificationRead = async (id) => {
  const res = await authFetch(`/notification/notifications/read/${id}/`, {
    method: 'POST',
  });
  return res.json();
};

// ─── Chat ─────────────────────────────────────────────────────────────────────
export const getRoomMessages = async (roomId) => {
  const res = await authFetch(`/chat_room/room/${roomId}/messages/`);
  return res.json();
};

export const sendMessage = async (roomId, message) => {
  const res = await authFetch(`/chat_room/room/${roomId}/send/`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
  return res.json();
};

// ─── Users (Admin) ────────────────────────────────────────────────────────────
export const getUsers = async () => {
  const res = await authFetch('/accounts/api/users/');
  return res.json();
};

export const toggleUserActive = async (id) => {
  const res = await authFetch(`/accounts/api/users/${id}/toggle-active/`, {
    method: 'POST',
  });
  return res.json();
};

export const updateUser = async (id, formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/accounts/api/users/${id}/`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

export const getAdminStats = async () => {
  const res = await authFetch('/accounts/api/admin/stats/');
  return res.json();
};

// ─── Admin Course Management ──────────────────────────────────────────────────
export const getAdminCourses = async () => {
  const res = await authFetch('/course/admin/courses/');
  return res.json();
};

export const updateCourse = async (id, data) => {
  const res = await authFetch(`/course/courses/${id}/update/`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
};

export const updateCourseAdmin = async (id, formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/course/courses/${id}/update/`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

export const toggleCourseActive = async (id) => {
  const res = await authFetch(`/course/courses/${id}/toggle/`, {
    method: 'POST',
  });
  return res.json();
};

export const createCourseAdmin = async (formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/course/courses/add/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

// ─── Admin Enrollment Management ─────────────────────────────────────────────
export const getAdminEnrollments = async () => {
  const res = await authFetch('/enrollment/admin/enrollments/');
  return res.json();
};

// ─── Instructors ──────────────────────────────────────────────────────────────
export const getInstructors = async () => {
  const res = await fetch(`${BASE_URL}/course/instructors/`);
  return res.json();
};

export const getAdminInstructors = async () => {
  const res = await authFetch('/course/admin/instructors/');
  return res.json();
};

export const createInstructor = async (formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/course/instructors/add/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

export const updateInstructor = async (id, formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/course/instructors/${id}/update/`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

export const toggleInstructorActive = async (id) => {
  const res = await authFetch(`/course/instructors/${id}/toggle/`, { method: 'POST' });
  return res.json();
};

// ─── Course Detail & Ratings ──────────────────────────────────────────────────
export const getCourseDetail = async (id) => {
  const res = await fetch(`${BASE_URL}/course/courses/${id}/`);
  return res.json();
};

export const getCourseRatings = async (courseId) => {
  const res = await fetch(`${BASE_URL}/course/courses/${courseId}/ratings/`);
  return res.json();
};

// ─── Roles ────────────────────────────────────────────────────────────────────
export const getRoles = async () => {
  const res = await authFetch('/role/api/roles/');
  return res.json();
};

export const createRole = async (data) => {
  const res = await authFetch('/role/api/roles/', { method: 'POST', body: JSON.stringify(data) });
  return { ok: res.ok, data: await res.json() };
};

export const updateRole = async (id, data) => {
  const res = await authFetch(`/role/api/roles/${id}/`, { method: 'PATCH', body: JSON.stringify(data) });
  return { ok: res.ok, data: await res.json() };
};

export const deleteRole = async (id) => {
  const res = await authFetch(`/role/api/roles/${id}/`, { method: 'DELETE' });
  return { ok: res.ok, data: res.status === 204 ? {} : await res.json() };
};

export const getDjangoPermissions = async (search = '') => {
  const q   = search ? `?search=${encodeURIComponent(search)}` : '';
  const res = await authFetch(`/role/api/permissions/${q}`);
  return res.json();
};

export const addRolePermission = async (roleId, permissionId) => {
  const res = await authFetch(`/role/api/roles/${roleId}/permissions/add/`, {
    method: 'POST', body: JSON.stringify({ permission_id: permissionId }),
  });
  return { ok: res.ok, data: await res.json() };
};

export const removeRolePermission = async (roleId, permId) => {
  const res = await authFetch(`/role/api/roles/${roleId}/permissions/${permId}/remove/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

export const assignUserRole = async (userId, roleId) => {
  const res = await authFetch(`/accounts/api/users/${userId}/assign-role/`, {
    method: 'POST', body: JSON.stringify({ role_id: roleId }),
  });
  return { ok: res.ok, data: await res.json() };
};

// ─── Instructor Self-Profile ──────────────────────────────────────────────────
export const getMyInstructorProfile = async () => {
  const res = await authFetch('/accounts/api/my-instructor-profile/');
  return res.json();
};

export const updateMyInstructorProfile = async (formData) => {
  const token = localStorage.getItem('access_token');
  const res   = await fetch(`${BASE_URL}/accounts/api/my-instructor-profile/`, {
    method:  'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body:    formData,
  });
  return { ok: res.ok, data: await res.json() };
};

export const addProfession = async (name) => {
  const res = await authFetch('/accounts/api/profession/add/', { method: 'POST', body: JSON.stringify({ name }) });
  return { ok: res.ok, data: await res.json() };
};

export const addQualification = async (data) => {
  const token = localStorage.getItem('access_token');
  const fd    = new FormData();
  Object.entries(data).forEach(([k, v]) => { if (v) fd.append(k, v); });
  const res = await fetch(`${BASE_URL}/accounts/api/qualification/add/`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd,
  });
  return { ok: res.ok, data: await res.json() };
};

export const deleteQualification = async (id) => {
  const res = await authFetch(`/accounts/api/qualification/${id}/delete/`, { method: 'DELETE' });
  return { ok: res.ok };
};

export const getPublicInstructorProfile = async (userId) => {
  const res = await fetch(`${BASE_URL}/accounts/api/instructor/${userId}/profile/`);
  return res.json();
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const getDashboard = async () => {
  const res = await authFetch('/accounts/api/dashboard/');
  return res.json();
};

export const completeEnrollment = async (id) => {
  const res = await authFetch(`/enrollment/enrollments/${id}/complete/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

// ─── Chat (new API) ───────────────────────────────────────────────────────────
export const getMyRooms = async () => {
  const res = await authFetch('/chat_room/api/rooms/');
  return res.json();
};

export const createChatRoom = async (data) => {
  const res = await authFetch('/chat_room/api/rooms/create/', { method: 'POST', body: JSON.stringify(data) });
  return { ok: res.ok, data: await res.json() };
};

export const fetchRoomMessages = async (roomId, since = null) => {
  const q = since ? `?since=${encodeURIComponent(since)}` : '';
  const res = await authFetch(`/chat_room/api/rooms/${roomId}/messages/${q}`);
  return res.json();
};

export const postRoomMessage = async (roomId, message) => {
  const res = await authFetch(`/chat_room/api/rooms/${roomId}/messages/`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
  return { ok: res.ok, data: await res.json() };
};

export const getRoomMembers = async (roomId) => {
  const res = await authFetch(`/chat_room/api/rooms/${roomId}/members/`);
  return res.json();
};

export const addRoomMember = async (roomId, userId) => {
  const res = await authFetch(`/chat_room/api/rooms/${roomId}/members/`, {
    method: 'POST',
    body: JSON.stringify({ user_id: userId }),
  });
  return { ok: res.ok, data: await res.json() };
};

export const removeRoomMember = async (roomId, userId) => {
  const res = await authFetch(`/chat_room/api/rooms/${roomId}/members/${userId}/remove/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

export const searchChatUsers = async (q, excludeRoom = null) => {
  const params = new URLSearchParams({ q });
  if (excludeRoom) params.set('exclude_room', String(excludeRoom));
  const res = await authFetch(`/chat_room/api/users/search/?${params}`);
  return res.json();
};

export const getUnreadCounts = async () => {
  const res = await authFetch('/chat_room/api/unread/');
  return res.json();
};

// ─── Analytics ────────────────────────────────────────────────────────────────
export const getAnalytics = async () => {
  const res = await authFetch('/accounts/api/analytics/');
  return res.json();
};

// ─── Course Submission Workflow (Facilitator) ─────────────────────────────────
export const submitCourse = async (formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/course/courses/submit/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

export const getMyCourses = async () => {
  const res = await authFetch('/course/courses/my/');
  return res.json();
};

export const editMyCourse = async (id, formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/course/courses/${id}/facilitator-edit/`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

// ─── Course Approval Workflow (Admin) ─────────────────────────────────────────
export const getAdminCourseSubmissions = async (statusFilter = '') => {
  const q = statusFilter ? `?status=${statusFilter}` : '';
  const res = await authFetch(`/course/admin/courses/${q}`);
  return res.json();
};

export const approveCourse = async (id) => {
  const res = await authFetch(`/course/admin/courses/${id}/approve/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

export const rejectCourse = async (id, reason = '') => {
  const res = await authFetch(`/course/admin/courses/${id}/reject/`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return { ok: res.ok, data: await res.json() };
};

// ─── Facilitator Student Management ──────────────────────────────────────────
export const getFacilitatorStudents = async () => {
  const res = await authFetch('/enrollment/facilitator/students/');
  return res.json();
};

export const facilitatorMarkStudentComplete = async (enrollmentId) => {
  const res = await authFetch(`/enrollment/facilitator/enrollments/${enrollmentId}/complete/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

export const facilitatorRemoveStudent = async (enrollmentId) => {
  const res = await authFetch(`/enrollment/facilitator/enrollments/${enrollmentId}/remove/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

// ─── Chat Attachments ─────────────────────────────────────────────────────────
export const postRoomAttachment = async (roomId, formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/chat_room/api/rooms/${roomId}/messages/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

// ─── Live Classroom Sessions (Zoom-like) ──────────────────────────────────────
export const getLiveSessions = async (courseId = null) => {
  const q = courseId ? `?course_id=${courseId}` : '';
  const res = await authFetch(`/chat_room/api/live/${q}`);
  return res.json();
};

export const createLiveSession = async (data) => {
  const res = await authFetch('/chat_room/api/live/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
};

export const endLiveSession = async (meetingId) => {
  const res = await authFetch(`/chat_room/api/live/${meetingId}/end/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

// ─── Admin Verification & User Management ─────────────────────────────────────
export const getPendingVerifications = async () => {
  const res = await authFetch('/accounts/api/admin/pending-verifications/');
  return res.json();
};

export const verifyUser = async (userId) => {
  const res = await authFetch(`/accounts/api/admin/users/${userId}/verify/`, { method: 'POST' });
  return { ok: res.ok, data: await res.json() };
};

export const rejectUser = async (userId, reason = '') => {
  const res = await authFetch(`/accounts/api/admin/users/${userId}/reject/`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return { ok: res.ok, data: await res.json() };
};

export const adminCreateUser = async (data) => {
  const res = await authFetch('/accounts/api/admin/users/create/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
};

export const adminDeleteUser = async (userId) => {
  const res = await authFetch(`/accounts/api/admin/users/${userId}/delete/`, { method: 'DELETE' });
  return { ok: res.ok, data: await res.json() };
};

// ─── Course Knowledge Base for AI Tutor Auto-Training ─────────────────────────
export const getCourseKnowledge = async (courseId = null) => {
  const q = courseId ? `?course_id=${courseId}` : '';
  const res = await authFetch(`/course/knowledge/${q}`);
  return res.json();
};

export const uploadCourseKnowledge = async (formData) => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${BASE_URL}/course/knowledge/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return { ok: res.ok, data: await res.json() };
};

export const deleteCourseKnowledge = async (id) => {
  const res = await authFetch(`/course/knowledge/${id}/`, { method: 'DELETE' });
  return { ok: res.ok, data: await res.json() };
};

export const askCourseAI = async (courseId, question) => {
  const res = await fetch(`${BASE_URL}/course/ai/ask/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ course_id: courseId, question }),
  });
  return res.json();
};

