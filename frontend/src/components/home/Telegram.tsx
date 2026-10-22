import { siTelegram } from "simple-icons";

export default function TelegramIcon() {
  return (
    <a
      href="https://t.me/+hazGkUf51UJjOTZl"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Visit our Telegram"
      className="telegram-icon"
    >
      <svg
        role="img"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="currentColor"
      >
        <path d={siTelegram.path} />
      </svg>
    </a>
  );
}
