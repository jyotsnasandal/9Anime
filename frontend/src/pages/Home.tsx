import Spotlight from "../components/home/Spotlight";
import RecentlyAdded from "../components/home/RecentlyAdded";
import RecentlyViewdSection from "../components/home/RecentlyViewed";

export default function Home() {
  return (
    <>
      <Spotlight />
      <RecentlyAdded />
      <RecentlyViewdSection />
    </>
  );
}
