import { useState } from "react";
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

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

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
          <input type="search" placeholder="Search anime..." />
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
