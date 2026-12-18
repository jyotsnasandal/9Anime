import "./thread_card.css";
import { X } from "lucide-react";
import type { communitytags } from "../../types/community";

interface ThreadCardProps {
  tags: communitytags[];
  onClose: () => void;
}

export default function ThreadCard({ tags, onClose }: ThreadCardProps) {
  return (
    <div className="thread-card">
      <div className="operation-row">
        <button
          className="cancel-button"
          type="button"
          onClick={onClose}
          aria-label="Close thread card"
        >
<X size={20} strokeWidth={3} />        </button>
      </div>
      <div className="thread-tags">
        {tags.map((tag) => (
          <span className="thread-tag" key={tag.id}>
            {tag.name}
          </span>
        ))}
      </div>
    </div>
  );
}