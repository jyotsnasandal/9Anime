import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { getEpisodes } from "../services/detailservice";

export default function EpisodePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const limit = 50;
  const offset = 0;
  function handleEpisodeClick(episodeId: number) {
    navigate(`/anime/${slug}/episodes/${episodeId}`);
  }

  const {
    data: episodes,
    isPending: episodesLoading,
    error: episodesError,
  } = useQuery({
    queryKey: ["episodes", slug, limit, offset],
    queryFn: async () => {
      const response = await getEpisodes(slug!, limit, offset);
      return response.data;
    },
    enabled: Boolean(slug),
  });

  if (episodesLoading) return <p>Loading episodes...</p>;
  if (episodesError) return <p>Failed to load episodes.</p>;

  return (
    <div>
      {episodes?.map((episode) => (
        <button key={episode.id} onClick={() => handleEpisodeClick(episode.id)}>
          Episode {episode.episode_number}: {episode.title}
        </button>
      ))}
    </div>
  );
}
