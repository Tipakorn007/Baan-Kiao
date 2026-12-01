import { join } from "node:path";

const port = Number(process.env.PORT ?? 3000);

Bun.serve({
  port,
  async fetch(request) {
    const url = new URL(request.url);
    const files: Record<string, string> = {
      "/": "index.html",
      "/styles.css": "styles.css",
      "/app.js": "app.js",
      "/supabase-config.js": "supabase-config.js",
      "/restaurant-api.js": "restaurant-api.js",
      "/staff.html": "staff.html",
      "/staff.js": "staff.js",
    };
    const image = /^\/images\/([a-z0-9-]+\.(?:jpg|png))$/.exec(url.pathname);
    const path = files[url.pathname] ?? (image?.[1] ? join("images", image[1]) : undefined);
    if (!path) return new Response("Not found", { status: 404 });
    const file = Bun.file(path);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });
    return new Response(file, {
      headers: { "Content-Type": path.endsWith(".html") ? "text/html; charset=utf-8" : path.endsWith(".css") ? "text/css; charset=utf-8" : path.endsWith(".jpg") ? "image/jpeg" : path.endsWith(".png") ? "image/png" : "text/javascript; charset=utf-8" },
    });
  },
});

console.log(`Restaurant demo running at http://localhost:${port}`);
