import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

// Auto-attach token
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const requestUrl = error.config?.url || "";
    const isAuthEndpoint = requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");
    if (error.response?.status === 401 && typeof window !== "undefined" && !isAuthEndpoint) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authApi = {
  register: (data: any) => api.post("/auth/register", data),
  login: (data: any) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
  updateMe: (data: any) => api.put("/auth/me", data),
};

// Resume
export const resumeApi = {
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post("/resume/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getProfile: () => api.get("/resume/profile"),
};

// Skills
export const skillsApi = {
  analyzeGap: (data: { target_role: string; user_skills?: string[] }) =>
    api.post("/skills/gap-analysis", data),
  listAssessments: () => api.get("/skills/assessments"),
  getAssessment: (id: number) => api.get(`/skills/assessments/${id}`),
};

// Career
export const careerApi = {
  generatePath: (data: { target_role?: string; interests?: string[] }) =>
    api.post("/career/generate-path", data),
  listPlans: () => api.get("/career/plans"),
  getPlan: (id: number) => api.get(`/career/plans/${id}`),
};

// Learning
export const learningApi = {
  generatePath: (skill: string, level = "beginner") =>
    api.post(`/learning/generate?skill=${encodeURIComponent(skill)}&current_level=${level}`),
  listPaths: () => api.get("/learning/paths"),
  updateProgress: (id: number, progress: number) =>
    api.put(`/learning/paths/${id}/progress?progress=${progress}`),
};

// Interview
export const interviewApi = {
  startSession: (data: { target_role: string; interview_type: string; num_questions: number }) =>
    api.post("/interview/start", data),
  submitAnswer: (data: { session_id: number; question_id: number; answer: string }) =>
    api.post("/interview/answer", data),
  listSessions: () => api.get("/interview/sessions"),
  getSession: (id: number) => api.get(`/interview/sessions/${id}`),
};

// Market
export const marketApi = {
  getJobMarket: (role: string) => api.get(`/market/job-market/${encodeURIComponent(role)}`),
  mentorChat: (message: string, context = {}) =>
    api.post("/market/mentor/chat", { message, context }),
};
