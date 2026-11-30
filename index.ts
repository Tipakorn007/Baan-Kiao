const port = Number(process.env.PORT ?? 3000);

Bun.serve({
  port,
  async fetch(request) {
    const url = new URL(request.url);
    const files: Record<string, string> = {
      "/": "index.html",
      "/styles.css": "styles.css",
      "/app.js": "app.js",
    };
    const path = files[url.pathname];
    if (!path) return new Response("Not found", { status: 404 });
    const file = Bun.file(path);
    return new Response(file, {
      headers: { "Content-Type": path.endsWith(".html") ? "text/html; charset=utf-8" : path.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8" },
    });
  },
});

console.log(`Restaurant demo running at http://localhost:${port}`);
