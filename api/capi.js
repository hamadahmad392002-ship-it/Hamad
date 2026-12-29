import { sendEvent } from "../lib/meta.js";
const allowed = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout"];

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { name, eventId, url, custom, fbp, fbc } = req.body || {};
  if (!allowed.includes(name) || !eventId) return res.status(400).json({ error: "Invalid event" });
  res.status(200).json(await sendEvent(req, { name, eventId, url, custom, fbp, fbc }));
}
