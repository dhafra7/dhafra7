import "@/components/miniboard.css";
import { CAFE_LOGOS, seedCafes } from "@/lib/fanpass";
import HomeContent from "./HomeContent";
import "./home.css";

export const revalidate = 60;

// The partner cafes that have a logo, for the home page's proof band.
const cafes = seedCafes().filter((c) => CAFE_LOGOS[c.id]).map((c) => ({ id: c.id, name: c.name, logo: CAFE_LOGOS[c.id] }));

export default async function Home({ searchParams }: { searchParams: Promise<{ replay?: string }> }) {
  const { replay } = await searchParams;
  return <HomeContent cafes={cafes} replay={replay === "b" || replay === "c" ? replay : "a"} />;
}
