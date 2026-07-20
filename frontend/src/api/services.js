import apiClient from "./client";

// --- Auth ---
export const registerUser = (payload) => apiClient.post("/api/auth/register", payload);
export const loginUser = (payload) => apiClient.post("/api/auth/login", payload);
export const getCurrentUser = () => apiClient.get("/api/auth/me");

// --- Startups ---
export const uploadPitchDeck = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append("file", file);
  return apiClient.post("/api/startups/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress,
  });
};

export const analyzeStartup = (startupId) => apiClient.post(`/api/startups/${startupId}/analyze`);
export const listStartups = (search) =>
  apiClient.get("/api/startups/", { params: search ? { search } : {} });
export const getStartup = (startupId) => apiClient.get(`/api/startups/${startupId}`);
export const getAnalysis = (startupId) => apiClient.get(`/api/startups/${startupId}/analysis`);
export const getDashboardStats = () => apiClient.get("/api/startups/dashboard/stats");

// --- Reports ---
export const downloadReportUrl = (startupId) =>
  `${apiClient.defaults.baseURL}/api/reports/${startupId}/download`;

// --- Chat ---
export const sendChatMessage = (startupId, message) =>
  apiClient.post(`/api/chat/${startupId}`, { message });
export const getChatHistory = (startupId) => apiClient.get(`/api/chat/${startupId}/history`);

// --- Decision Chat ---
export const sendDecisionMessage = (message) => apiClient.post("/api/decision-chat", { message });
export const getDecisionChatHistory = () => apiClient.get("/api/decision-chat/history");
export const clearDecisionChatHistory = () => apiClient.delete("/api/decision-chat/history");
