import "@/components/miniboard.css";
import HomeContent from "./HomeContent";
import "./home.css";

export const revalidate = 60;

export default function Home() {
  return <HomeContent />;
}
