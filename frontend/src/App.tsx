import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import Home from "./pages/Home";
import AnimeDetail from "./pages/AnimeDetail";
import EpisodePage from "./pages/EpisodePage";
import WatchPage from "./pages/WatchPage";
import GenrePage from "./pages/GenrePage";
import StudioAnimePage from "./pages/StudioAnimePage";
import { useEffect } from "react";
import { getAnonymousUser } from "./services/anonymousUser";

function App() {
  useEffect(() => {
    const user = getAnonymousUser();
    console.log("User ", user);
  }, []);
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/anime/:slug" element={<AnimeDetail />} />
          <Route path="/anime/:slug/episodes" element={<EpisodePage />} />
          <Route
            path="/anime/:slug/episodes/:episodeId"
            element={<WatchPage />}
          />
          <Route path="/genre/:genre" element={<GenrePage />} />
          <Route path="/studio/:studio" element={<StudioAnimePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
