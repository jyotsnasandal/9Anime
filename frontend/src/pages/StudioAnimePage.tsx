import { useParams } from "react-router-dom";
import { getStudioAnime } from "../services/studioservice";
import { useQuery } from "@tanstack/react-query";
import AnimeCard from "../components/shared/AnimeCard";

import "./StudioAnimePage.css";

export default function StudioAnimePage() {

    const { studio } = useParams<{ studio: string }>();

const{data:studiodata,isLoading,error} =
    useQuery({
        queryKey: ["studio", studio],
        queryFn: () => getStudioAnime(studio!),
        enabled: !!studio,
    })
      if (isLoading)
    return <p className="anime-loading">Loading anime collection...</p>;
  if (error) return <p className="anime-error">Error loading anime data.</p>;
  return (
   <>
   <h3 className="studio-name">Studio : {studio}</h3>
    <div className="anime-grid">
    {studiodata?.data.map((item)=>(
        <AnimeCard key={item.id} {...item} />
    ))}
    </div>
   </>
  );
}