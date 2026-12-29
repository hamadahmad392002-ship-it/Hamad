import crypto from "node:crypto";

const hash = v => v ? crypto.createHash("sha256").update(v).digest("hex") : undefined;
const clean = v => String(v || "").trim().toLowerCase();

// 03001234567 -> 923001234567
function phone(v) {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "92" + d.slice(1);
  return d;
}

export async function sendEvent(req, { name, eventId, url, custom, user = {}, fbp, fbc }) {
  const { META_PIXEL_ID: id, META_ACCESS_TOKEN: token, META_TEST_EVENT_CODE: test } = process.env;
  const version = process.env.META_API_VERSION || "v26.0";
  if (!id || !token) return { sent: false, reason: "env variables missing" };

  const [first, ...rest] = clean(user.name).split(/\s+/);
  const event = {
    event_name: name,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId, // Pixel wali same ID = deduplication
    action_source: "website",
    event_source_url: url,
    user_data: {
      client_ip_address: String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || undefined,
      client_user_agent: req.headers["user-agent"],
      fbp, fbc,
      em: hash(clean(user.email)),
      ph: hash(phone(user.phone)),
      fn: hash(first),
      ln: hash(rest.join(""))
    },
    custom_data: custom
  };

  try {
    const r = await fetch(`https://graph.facebook.com/${version}/${id}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [event], access_token: token, test_event_code: test || undefined }),
      signal: AbortSignal.timeout(5000)
    });
    const body = await r.json();
    if (!r.ok) console.error("CAPI error", body.error);
    return { sent: r.ok, response: body };
  } catch (e) {
    console.error("CAPI failed", e.message);
    return { sent: false, reason: e.message };
  }
}
