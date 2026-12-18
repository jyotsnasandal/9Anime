export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const API_ENDPOINTS = {
  home: {
    popular: "/api/home/popular",
    recentlyadded: "/api/home/recently-added",
    random: "/api/home/random-anime",
    allanime: "/api/home/all-anime",
  },

  search: {
    anime: "/api/search",
  },
  detail: { detail: "/api/anime/" },

  episodes: {
    episode: "/api/episodes/",
  },
  genre: {
    genres: "/api/genres",
    genre: "/api/genre/",
  },
  studio: {
    studios: "/api/studio/",
  },
  recommendation:{
    recommendation:"/api/recommendations/"},
  community:{
    tags:"/api/community/tags",
    messages:"/api/community",
  }
} as const;
