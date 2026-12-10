import Spotlight from "../components/home/Spotlight";
import RecentlyAdded from "../components/home/RecentlyAdded";
import RecentlyViewdSection from "../components/home/RecentlyViewed";
import AllAnime from "../components/home/AllAnime";
import "./Home.css";

export default function Home() {
  return (
    <div className="home-page">
      <Spotlight />
      <RecentlyAdded />
      <AllAnime />
      <RecentlyViewdSection />
    </div>
  );
}
