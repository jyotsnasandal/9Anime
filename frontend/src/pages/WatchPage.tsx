import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { getSource } from "../services/detailservice";
import EpisodePage from "./EpisodePage";

export default function WatchPage() {
  const { episodeId } = useParams<{ episodeId: string }>();
  const parsedEpisodeId = Number(episodeId);
  const isValidEpisodeId =
    Number.isSafeInteger(parsedEpisodeId) && parsedEpisodeId > 0;
  const [selectedLanguage, setSelectedLanguage] = useState<"sub" | "dub">(
    "sub",
  );

  const {
    data: sourceResponse,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["episode-sources", parsedEpisodeId],
    queryFn: () => getSource(parsedEpisodeId),
    enabled: isValidEpisodeId,
  });

  const sources = sourceResponse?.data ?? [];
  const languages = Array.from(
    new Set(
      sources
        .filter((source) => source.sub_url || source.dub_url)
        .map((source) => source.language_type),
    ),
  );
  const activeLanguage = languages.includes(selectedLanguage)
    ? selectedLanguage
    : languages[0];
  const selectedSource =
    sources.find(
        (source) =>
          source.language_type === activeLanguage &&
          (activeLanguage === "sub" ? source.sub_url : source.dub_url),
    ) ?? sources.find((source) => source.sub_url || source.dub_url);
  const embedUrl =
    selectedSource?.[
        selectedSource.language_type === "sub" ? "sub_url" : "dub_url"
    ] ?? null;

  return (
    <EpisodePage
      player={
        <div className="watch-player">
          {languages.length > 1 && (
            <div className="watch-player-languages" aria-label="Audio language">
              {languages.map((language) => (
                <button
                  key={language}
                  type="button"
                  className={
                    activeLanguage === language ? "is-active" : undefined
                  }
                  onClick={() => setSelectedLanguage(language)}
                  aria-pressed={selectedLanguage === language}
                >
                  {language.toUpperCase()}
                </button>
              ))}
            </div>
          )}
          {!isValidEpisodeId ? (
            <p className="watch-player-state" role="alert">
              Invalid episode URL.
            </p>
          ) : isPending ? (
            <p className="watch-player-state">Loading player...</p>
          ) : isError ? (
            <p className="watch-player-state" role="alert">
              Failed to load the episode player.
            </p>
          ) : embedUrl ? (
            <iframe
              key={embedUrl}
              className="watch-player-frame"
              src={embedUrl}
              title="Anime episode player"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="no-referrer"
            />
          ) : languages.length > 0 ? (
            <p className="watch-player-state">
              No playable stream is available for the selected language.
            </p>
          ) : (
            <p className="watch-player-state">
              No stream is available for this episode.
            </p>
          )}
        </div>
      }
    />
  );
}
