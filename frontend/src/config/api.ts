export const API_BASE_URL = "http://127.0.0.1:3000";

export const API_ENDPOINTS = {
  home: {
    popular: "/api/home/popular",
    recentlyadded: "/api/home/recently-added",
  },

  search: {
    anime: "/api/search",
  },
} as const;
