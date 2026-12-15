import CrewTabs from "./CrewTabs";
import "./crew.css";

export default function CrewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CrewTabs />
      {children}
    </>
  );
}
