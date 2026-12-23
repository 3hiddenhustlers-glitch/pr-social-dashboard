function send(res, status, body, type="application/json; charset=utf-8") {
  res.writeHead(status, {"Content-Type": type, "Cache-Control":"no-store"});
  if (Buffer.isBuffer(body)) return res.end(body);
  if (type.startsWith("application/json")) {
    return res.end(JSON.stringify(body));
  }
  res.end(String(body));
}
