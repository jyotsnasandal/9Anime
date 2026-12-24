import Spotlight from "../components/home/Spotlight";
import RecentlyAdded from "../components/home/RecentlyAdded";
import RecentlyViewdSection from "../components/home/RecentlyViewed";
import AllAnime from "../components/home/AllAnime";
import "./Home.css";
import { TrendingNow } from "../components/home/TrendingNow";

export default function Home() {
  return (
    <div className="home-page">
      <Spotlight />
      <TrendingNow/>
      <RecentlyAdded />
      <AllAnime />
      <RecentlyViewdSection />
    </div>
  );
}
