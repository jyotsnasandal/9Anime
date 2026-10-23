import { siReddit } from "simple-icons";

export default function RedditIcon() {
  return (
    <a
      href="https://www.reddit.com/r/9Animee/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Visit our Reddit community"
      className="reddit-icon"
    >
      <svg
        role="img"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="currentColor"
      >
        <path d={siReddit.path} />
      </svg>
    </a>
  );
}
