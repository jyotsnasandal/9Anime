export const API_BASE_URL = "https://nineanime-backend.onrender.com";

export const API_ENDPOINTS = {
  home: {
    popular: "/api/home/popular",
    recentlyadded: "/api/home/recently-added",
  },

  search: {
    anime: "/api/search",
  },
} as const;
