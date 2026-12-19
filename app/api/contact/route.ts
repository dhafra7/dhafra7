import { NextResponse } from "next/server";
import { ok, readJson, wrap } from "@/lib/api";
import { getStore, newId } from "@/lib/store";
import { digitsText } from "@/lib/text";
import { CONTACT_TOPICS, type ContactMessage } from "@/lib/types";

export const dynamic = "force-dynamic";

const reject = (error: string) => NextResponse.json({ error }, { status: 400 });

// Public contact form. Messages are kept on reset and read in the organiser's season book.
export const POST = wrap(async (req) => {
  const b = await readJson<{ name: string; contact: string; topic: string; topicOther: string; message: string; website: string }>(req);
  if (!b) return reject("Invalid JSON");
  if (b.website) return reject("Message not accepted"); // honeypot
  const name = String(b.name ?? "").trim().slice(0, 100);
  if (name.length < 2) return reject("Tell us your name");
  const contact = digitsText(b.contact, 200);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const phone = contact.replace(/\D/g, "").length >= 9;
  if (!email && !phone) return reject("Give an email or phone number so we can reply");
  if (!CONTACT_TOPICS.includes(b.topic)) return reject("Choose what your message is about");
  const other = String(b.topicOther ?? "").trim().slice(0, 80);
  if (b.topic === "Other" && !other) return reject("Tell us what your message is about");
  const message = String(b.message ?? "").trim().slice(0, 2000);
  if (message.length < 10) return reject("Write a little more so we can help");
  const m: ContactMessage = { id: newId("MSG"), name, contact, topic: b.topic === "Other" ? `Other: ${other}` : b.topic, message, sentAt: new Date().toISOString() };
  await getStore().put("message", m);
  return ok({ id: m.id }, 201);
});
