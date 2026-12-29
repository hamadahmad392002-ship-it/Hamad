import { products } from "../lib/products.js";
import { sendEvent } from "../lib/meta.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { items, customer, eventId, url, fbp, fbc } = req.body || {};

  if (!customer?.name || !customer?.phone || !customer?.address)
    return res.status(400).json({ error: "Naam, phone aur address likhein" });

  const lines = (Array.isArray(items) ? items : []).map(i => {
    const p = products.find(x => x.id === i.id);
    const qty = Number(i.qty);
    return p && Number.isInteger(qty) && qty > 0 && qty <= 20 ? { ...p, qty } : null;
  });
  if (!lines.length || lines.includes(null)) return res.status(400).json({ error: "Cart sahi nahi" });

  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const orderId = "CG-" + Date.now();
  const custom = {
    currency: "PKR", value: total, order_id: orderId, content_type: "product",
    content_ids: lines.map(l => l.id)
  };
  // Practice: database nahi hai, order Vercel Logs mein dikhega (personal data log nahi hota)
  console.log("ORDER", orderId, total);
  const capi = await sendEvent(req, { name: "Purchase", eventId, url, custom, user: customer, fbp, fbc });
  res.status(200).json({ orderId, custom, capi });
}
