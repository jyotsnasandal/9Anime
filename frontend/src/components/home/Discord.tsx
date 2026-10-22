import { siDiscord } from "simple-icons";

export default function DiscordIcon() {
  return (
    <a
      href="https://discord.gg/HYjpmEz8"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Join our Discord server"
      className="discord-icon"
    >
      <svg
        role="img"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="currentColor"
      >
        <path d={siDiscord.path} />
      </svg>
    </a>
  );
}
