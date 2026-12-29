const $ = s => document.querySelector(s);
const cart = {};
let products = [];

const uid = () => crypto.randomUUID();
const cookie = n => document.cookie.match("(?:^|; )" + n + "=([^;]*)")?.[1];
const fbclid = new URLSearchParams(location.search).get("fbclid");
const landingFbc = fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined;
const ids = () => ({ fbp: cookie("_fbp"), fbc: cookie("_fbc") || landingFbc, url: location.href });
const post = (path, body) => fetch(path, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body), keepalive: true
});

function loadPixel(id) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
  s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq("init", id);
}

// Har event dono jagah: browser (Pixel) + server (CAPI), same eventId
function track(name, custom = {}) {
  const eventId = uid();
  window.fbq?.("track", name, custom, { eventID: eventId });
  post("/api/capi", { name, eventId, custom, ...ids() }).catch(() => {});
}

const data = (list, value) => ({ content_ids: list, content_type: "product", currency: "PKR", value });
const lines = () => products.filter(p => cart[p.id]);
const total = () => lines().reduce((s, p) => s + p.price * cart[p.id], 0);

function render() {
  $("#cart").innerHTML = lines().map(p => `<li>${p.name} × ${cart[p.id]}</li>`).join("") || "<li>Cart khali hai</li>";
  $("#total").textContent = "Total: Rs " + total();
  $("#checkout").disabled = !lines().length;
}

async function start() {
  const config = await (await fetch("/api/config")).json();
  products = config.products;
  if (config.pixelId) loadPixel(config.pixelId);
  $("#products").innerHTML = products.map(p => `<article><div class="icon">${p.icon}</div>
    <h3>${p.name}</h3><p>Rs ${p.price}</p>
    <button data-view="${p.id}">Details dekhein</button>
    <button data-add="${p.id}">Cart mein daalein</button></article>`).join("");
  render();
  track("PageView");
}

$("#products").onclick = e => {
  const { view, add } = e.target.dataset;
  const p = products.find(x => x.id === (view || add));
  if (!p) return;
  if (add) { cart[p.id] = Math.min((cart[p.id] || 0) + 1, 20); render(); }
  else $("#msg").textContent = `${p.name}: Rs ${p.price}, cash on delivery.`;
  track(add ? "AddToCart" : "ViewContent", data([p.id], p.price));
};

$("#checkout").onclick = () => {
  $("#form").hidden = false;
  track("InitiateCheckout", data(lines().map(p => p.id), total()));
};

$("#form").onsubmit = async e => {
  e.preventDefault();
  const button = e.target.querySelector("button");
  button.disabled = true;
  const eventId = uid();
  try {
    const res = await post("/api/order", {
      eventId, ...ids(),
      customer: Object.fromEntries(new FormData(e.target)),
      items: lines().map(p => ({ id: p.id, qty: cart[p.id] }))
    });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error);
    window.fbq?.("track", "Purchase", out.custom, { eventID: eventId });
    Object.keys(cart).forEach(k => delete cart[k]);
    e.target.reset(); e.target.hidden = true; render();
    $("#msg").textContent = "Order ho gaya: " + out.orderId;
  } catch (err) {
    $("#msg").textContent = err.message || "Order nahi gaya, dobara koshish karein";
  }
  button.disabled = false;
};

start().catch(() => $("#products").textContent = "Products load nahi hue, page refresh karein.");
