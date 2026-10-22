import { useState } from "react";
import "./Navbar.css";
import { Menu, X, Search } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <nav className="navbar">
        <button
          className="menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Toggle menu"
        >
          <Menu size={24} />
        </button>
        <img className="logo" src="/logo.png"></img>
        <div className="nav-actions">
          <button>
            <Search size={24} />
          </button>
        </div>
      </nav>

      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <button onClick={() => setMenuOpen(false)}>
          <X size={24} />
        </button>
        <h3>Menu</h3>
        <a href="/">Home</a>
        <a href="/popular">Popular Anime</a>
        <a href="/seasonal">Seasonal</a>
        <a href="/watchlist">Watchlist</a>
      </aside>
    </>
  );
}
