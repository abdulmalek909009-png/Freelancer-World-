// Admin ke Firebase token diye jachai kore, tarpor OneSignal diye sobaike push pathay.
// Secret gulo Vercel er Environment Variables e thakbe, ei file e na.
module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
    const { ONESIGNAL_API_KEY, FIREBASE_API_KEY, ADMIN_EMAIL } = process.env;
    if (!ONESIGNAL_API_KEY || !FIREBASE_API_KEY || !ADMIN_EMAIL)
      return res.status(500).json({ error: "Vercel environment variable missing" });

    const idToken = (req.headers.authorization || "").replace("Bearer ", "");
    const check = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
        url: "https://freelancer-world.vercel.app"
      })
    });
    const out = await push.json();
    if (!push.ok || out.errors) return res.status(502).json({ error: JSON.stringify(out.errors || out) });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
