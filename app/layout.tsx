import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Seven: Al Dhafra Championship",
  description:
    "Seven emirate teams, one season, staged inside Al Dhafra's festivals. Championship engine and youth crew academy (Milestone 3 working core, disclosed simulation).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <Link href="/" className="brand">The Seven</Link>
          <Link href="/table">Season table</Link>
          <Link href="/register">Register a team</Link>
          <Link href="/judge">Judge</Link>
          <Link href="/crew">Youth crew</Link>
          <Link href="/feedback">Tester feedback</Link>
          <Link href="/organiser">Organiser</Link>
        </nav>
        {children}
        <div className="footer">
          The Seven: Al Dhafra Championship. Milestone 3 working core for the Tatweer Hackathon, Community track. Round 1 is a disclosed simulation.
        </div>
      </body>
    </html>
  );
}
