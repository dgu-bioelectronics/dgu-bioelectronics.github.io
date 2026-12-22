// Cloudflare Worker: "Log in with GitHub" for the lab site's edit mode.
// It holds the GitHub App's client secret, which a static site cannot keep hidden.
// Settings > Variables: CLIENT_ID, CLIENT_SECRET (secret), ALLOWED (site addresses, comma-separated,
// e.g. "http://localhost:8000,https://dgu-bioelectronics.github.io"). Setup steps: tools/SETUP.md
export default {
  async fetch(req, env) {
    const url = new URL(req.url), q = url.searchParams;
    const allowed = u => { try { return env.ALLOWED.split(",").map(s => s.trim()).includes(new URL(u).origin); } catch { return false; } };

    if (url.pathname === "/login") {
      const back = q.get("return");
      if (!allowed(back)) return new Response("This site is not allowed.", { status: 403 });
      const gh = new URL("https://github.com/login/oauth/authorize");
      gh.searchParams.set("client_id", env.CLIENT_ID);
      gh.searchParams.set("redirect_uri", url.origin + "/callback");
      gh.searchParams.set("state", q.get("nonce") + " " + back);
      return Response.redirect(gh.href, 302);
    }

    if (url.pathname === "/callback") {
      const [nonce, back] = (q.get("state") || "").split(" ");
      if (!allowed(back)) return new Response("This site is not allowed.", { status: 403 });
      const res = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: env.CLIENT_ID, client_secret: env.CLIENT_SECRET, code: q.get("code") }),
      });
      const { access_token, error } = await res.json();
      const hash = access_token ? `token=${access_token}` : `error=${encodeURIComponent(error || "login failed")}`;
      return Response.redirect(`${back}#${hash}&nonce=${encodeURIComponent(nonce)}`, 302);
    }

    return new Response("Not found", { status: 404 });
  },
};
