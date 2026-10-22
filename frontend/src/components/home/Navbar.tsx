import { useEffect, useState } from "react";
import {
  Menu,
  X,
  Search,
  Newspaper,
  UsersRound,
  Shuffle,
  LogIn,
} from "lucide-react";
import DiscordIcon from "./Discord";
import TelegramIcon from "./Telegram";
import RedditIcon from "./Reddit";
import "./Navbar.css";


import { SearchAnime } from "../../services/homeservice";
import type { Anime } from "../../types/anime";
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnimeList([]);
      setLoading(false);
      setError("");
      return;
    }
    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await SearchAnime(q);
        if (!cancelled) {
          setAnimeList(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load spotlight",
          );
          setAnimeList([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <>
      <nav className="navbar">
        <button
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <img src="/logo.png" alt="9Anime" className="logo" />

        <form className="search-field" onSubmit={(e) => e.preventDefault()}>
          <input
            type="search"
            placeholder="Search anime..."
            value={query}
            aria-expanded={query.trim().length >= 2}
            aria-controls="anime-search-results"
            onChange={(e) => setQuery(e.target.value)}
          />
          {query.trim().length >= 2 && (
            <div
              className="search-results"
              id="anime-search-results"
              role="region"
              aria-label="Anime search results"
            >
              <div className="search-results-heading">
                <span>Search results</span>
                {!loading && !error && animeList.length > 0 && (
                  <span className="search-results-count">{animeList.length}</span>
                )}
              </div>

              {loading && <p className="search-results-message">Searching...</p>}

              {!loading && error && (
                <p className="search-results-message">{error}</p>
              )}

              {!loading && !error && animeList.length === 0 && (
                <p className="search-results-message">No anime found.</p>
              )}

              {!loading &&
                animeList.map((anime) => (
                  <a
                    key={anime.id}
                    className="search-result"
                    href={`/anime/${anime.slug}`}
                  >
                    <img src={anime.poster} alt="" />
                    <span className="search-result-details">
                      <span className="search-result-title">{anime.title}</span>
                      {anime.status && (
                        <span className="search-result-meta">{anime.status}</span>
                      )}
                    </span>
                  </a>
                ))}
            </div>
          )}
          <button type="submit" aria-label="Search">
            <Search size={20} />
          </button>
        </form>
        <div className="action-redirects">
          <DiscordIcon />
          <TelegramIcon />
          <RedditIcon />
        </div>
        <div className="navbar-actions">
          <div className="navbar-links">
            <a href="/news" aria-label="News" title="News">
              <Newspaper size={20} />
            </a>
            <a href="/community" aria-label="Community" title="Community">
              <UsersRound size={20} />
            </a>
            <a
              href="/random"
              className="random-nav-btn"
              aria-label="Random anime"
              title="Random anime"
            >
              <Shuffle size={20} />
            </a>
          </div>
          <a href="/login" className="login-btn">
            <LogIn size={20} />
            <span>Login</span>
          </a>
        </div>
      </nav>

      <div
        className={`overlay ${menuOpen ? "show" : ""}`}
        onClick={() => setMenuOpen(false)}
      />

      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <h3>Menu</h3>
        <a href="/">Home</a>
        <a href="/popular">Popular Anime</a>
        <a href="/seasonal">Seasonal</a>
        <a href="/watchlist">Watchlist</a>
      </aside>
    </>
  );
}
