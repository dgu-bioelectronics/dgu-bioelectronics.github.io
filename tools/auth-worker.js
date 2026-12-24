// Cloudflare Worker: "Log in with GitHub" for the lab site's edit mode.
// It holds the GitHub App's client secret, which a static site cannot keep hidden.
// Settings > Variables: CLIENT_ID, CLIENT_SECRET (secret), ALLOWED (site addresses, comma-separated,
// e.g. "http://localhost:8000,https://dgu-bioelectronics.github.io"). Setup steps: tools/SETUP.md
// It also answers /stats with the visitor numbers, only to people who can write to REPO.
// That needs ACCOUNT_ID and STATS_TOKEN (secret, "Account Analytics: Read" only).
const REPO = "dgu-bioelectronics/dgu-bioelectronics.github.io";
const GROUP = "rumPageloadEventsAdaptiveGroups";  // Cloudflare Web Analytics page views
const STATS = `query ($account: string!, $since: Date!, $hosts: [string!]) { viewer { accounts(filter: { accountTag: $account }) {
  days: ${GROUP}(limit: 31, filter: { date_geq: $since, requestHost_in: $hosts }, orderBy: [date_ASC]) { count sum { visits } dimensions { name: date } }
  pages: ${GROUP}(limit: 8, filter: { date_geq: $since, requestHost_in: $hosts }, orderBy: [count_DESC]) { count sum { visits } dimensions { name: requestPath } }
  referrers: ${GROUP}(limit: 10, filter: { date_geq: $since, requestHost_in: $hosts }, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { name: refererHost } }
  countries: ${GROUP}(limit: 8, filter: { date_geq: $since, requestHost_in: $hosts }, orderBy: [sum_visits_DESC]) { count sum { visits } dimensions { name: countryName } }
} } }`;

async function stats(req, env, origin) {
  const cors = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Authorization", "Cache-Control": "no-store", Vary: "Origin" };
  const reply = (body, status = 200) => Response.json(body, { status, headers: cors });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "GET") return reply({ error: "method" }, 405);

  // The gate: GitHub itself must say that this login can write to the repository
  const auth = req.headers.get("Authorization") || "";
  if (!/^Bearer \S+$/.test(auth)) return reply({ error: "login" }, 401);
  const repo = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Authorization: auth, Accept: "application/vnd.github+json", "User-Agent": "lab-login" } });
  if (repo.status === 401) return reply({ error: "login" }, 401);
  if (!repo.ok || (await repo.json()).permissions?.push !== true) return reply({ error: "not an editor" }, 403);

  if (!env.ACCOUNT_ID || !env.STATS_TOKEN) return reply({ error: "setup" }, 503);
  const hosts = env.ALLOWED.split(",").flatMap(s => { try { return new URL(s.trim()).hostname; } catch { return []; } });
  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.STATS_TOKEN.trim()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: STATS, variables: {
      account: env.ACCOUNT_ID.trim(),
      since: new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10),
      hosts,
    } }),
  });
  const { data, errors } = await res.json().catch(() => ({}));
  const found = data?.viewer?.accounts?.[0];
  // Only editors get this far, so they may see Cloudflare's own reason
  if (errors?.length || !found) return reply({ error: "cloudflare", detail: `${res.status} ${errors?.map(e => e.message).join(" / ") || "no account"}` }, 502);
  found.referrers = found.referrers.filter(r => !hosts.includes(r.dimensions.name));  // clicks inside the site
  return reply(Object.fromEntries(Object.entries(found).map(([k, rows]) =>
    [k, rows.map(r => ({ name: r.dimensions.name, visits: r.sum.visits, views: r.count }))])));
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), q = url.searchParams;
    const allowed = u => { try { return env.ALLOWED.split(",").map(s => s.trim()).includes(new URL(u).origin); } catch { return false; } };

    if (url.pathname === "/stats") {
      const origin = req.headers.get("Origin");
      return allowed(origin) ? stats(req, env, origin) : new Response("This site is not allowed.", { status: 403 });
    }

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
