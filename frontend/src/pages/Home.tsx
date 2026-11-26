import Spotlight from "../components/home/Spotlight";
import RecentlyAdded from "../components/home/RecentlyAdded";
import RecentlyViewdSection from "../components/home/RecentlyViewed";
import AllAnime from "../components/home/AllAnime";

export default function Home() {
  return (
    <>
      <Spotlight />
      <RecentlyAdded />
      <AllAnime />
      <RecentlyViewdSection />
    </>
  );
}
