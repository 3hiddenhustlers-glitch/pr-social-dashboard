const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const API_BASE = (process.env.PR_SOCIAL_API_BASE || "https://api.pr.social/api/v1").replace(/\/+$/, "");
const TOKEN = process.env.PR_SOCIAL_API_TOKEN || "";
const PUBLIC_DIR = __dirname;

const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"application/javascript; charset=utf-8", ".json":"application/json; charset=utf-8" };

function send(res, status, body, type="application/json; charset=utf-8") {
  res.writeHead(status, {"Content-Type": type, "Cache-Control":"no-store"});
  res.end(Buffer.isBuffer(body) ? body : (typeof body === "string" ? body : JSON.stringify(body)));
}
async function apiGet(endpoint, needsToken=true) {
  const url = new URL(API_BASE + endpoint);
  if (needsToken) {
    if (!TOKEN) throw new Error("API token missing. Add PR_SOCIAL_API_TOKEN to your .env file.");
    url.searchParams.set("api_token", TOKEN);
  }
  const r = await fetch(url, { headers: { "Accept":"application/json" } });
  const raw = await r.text();
  let data; try { data = JSON.parse(raw); } catch { data = { raw }; }
  if (!r.ok || data?.error) throw new Error(data.error || `PR.SOCIAL returned HTTP ${r.status}`);
  return data;
}
async function apiPost(endpoint, payload) {
  if (!TOKEN) throw new Error("API token missing. Add PR_SOCIAL_API_TOKEN to your .env file.");
  const url = new URL(API_BASE + endpoint);
  url.searchParams.set("api_token", TOKEN);
  const r = await fetch(url, {
    method:"POST",
    headers:{"Accept":"application/json","Content-Type":"application/json"},
    body:JSON.stringify(payload || {})
  });
  const raw = await r.text();
  let data; try { data = JSON.parse(raw); } catch { data = { raw }; }
  if (!r.ok || data?.error) throw new Error(data.error || `PR.SOCIAL returned HTTP ${r.status}`);
  return data;
}
const routes = {
  "/api/health": async () => apiGet("/health", false),
  "/api/services": async () => apiGet("/services"),
  "/api/accounts": async () => apiGet("/accounts"),
  "/api/account-limits": async () => apiGet("/accounts/limits")
};
const server = http.createServer(async (req,res) => {
  const pathname = new URL(req.url, `http://${req.headers.host}`).pathname;
  if (req.method === "GET" && routes[pathname]) {
    try { send(res, 200, await routes[pathname]()); }
    catch(e) { send(res, 502, {error:e.message}); }
    return;
  }
  if (req.method === "POST" && pathname === "/api/accounts/add") {
    let body=""; req.on("data", c => body += c);
    req.on("end", async () => {
      try { const payload = JSON.parse(body || "{}"); send(res, 200, await apiPost("/accounts/add", payload)); }
      catch(e) { send(res, 400, {error:e.message}); }
    });
    return;
  }
  if (req.method === "GET") {
    const safe = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const file = path.resolve(PUBLIC_DIR, safe);
    if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res,404,{error:"Not found"});
    fs.readFile(file,(err,data)=> err ? send(res,404,"Not found","text/plain") : send(res,200,data,mime[path.extname(file)] || "application/octet-stream"));
    return;
  }
  send(res,404,{error:"Not found"});
});
server.listen(PORT, () => console.log(`PR.SOCIAL dashboard running at http://localhost:${PORT}`));
