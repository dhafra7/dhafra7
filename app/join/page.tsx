import type { Metadata } from "next";
import JoinForm from "./JoinForm";

export const metadata: Metadata = {
  title: "Join your emirate's team",
  description: "Apply to represent your emirate in Dhafra7, a championship staged inside Al Dhafra's festivals.",
};

export default function JoinPage() {
  return <JoinForm />;
}
