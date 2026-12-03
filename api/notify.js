// Admin ke Firebase token diye jachai kore, tarpor OneSignal diye sobaike push pathay.
// Shudhu ONESIGNAL_API_KEY Vercel er Environment Variables e thakbe, ei file e na.
const SITE = "https://freelancer-world.vercel.app";
const ADMIN_EMAIL = "mmbnb2022@gmail.com";
module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
    const { ONESIGNAL_API_KEY } = process.env;
    if (!ONESIGNAL_API_KEY)
      return res.status(500).json({ error: "Vercel e ONESIGNAL_API_KEY nei" });

    // Firebase er public apiKey site er firebase-config.js theke newa hoy
    const config = await (await fetch(SITE + "/firebase-config.js")).text();
    const FIREBASE_API_KEY = config.match(/AIza[0-9A-Za-z_-]{35}/)?.[0];
    if (!FIREBASE_API_KEY)
      return res.status(500).json({ error: "firebase-config.js e apiKey paoa jayni" });

    const idToken = (req.headers.authorization || "").replace("Bearer ", "");
    const check = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: SITE + "/" },
      body: JSON.stringify({ idToken })
    });
    const user = (await check.json()).users?.[0];
    if (user?.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase())
      return res.status(401).json({ error: "Not admin" });

    const text = String(req.body?.text || "").trim();
    if (!text) return res.status(400).json({ error: "Empty notice" });

    const push = await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Key " + ONESIGNAL_API_KEY },
      body: JSON.stringify({
        app_id: "d68a980c-786e-4c83-8812-43dc60fbb758",
        target_channel: "push",
        included_segments: ["Total Subscriptions"],
        headings: { en: "Freelancer World" },
        contents: { en: text },
        url: SITE
      })
    });
    const out = await push.json();
    if (!push.ok || out.errors) return res.status(502).json({ error: JSON.stringify(out.errors || out) });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
