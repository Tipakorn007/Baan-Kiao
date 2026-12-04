import { join } from "node:path";

const port = Number(process.env.PORT ?? 3000);

Bun.serve({
  port,
  async fetch(request) {
    const url = new URL(request.url);
    const files: Record<string, string> = {
      "/": "index.html",
      "/404.html": "404.html",
      "/favicon.png": "favicon.png",
      "/styles.css": "styles.css",
      "/app.js": "app.js",
      "/supabase-config.js": "supabase-config.js",
      "/restaurant-api.js": "restaurant-api.js",
      "/order-status.js": "order-status.js",
      "/admin": "staff.html",
      "/staff.html": "staff.html",
      "/staff.js": "staff.js",
    };
    const image = /^\/images\/([a-z0-9-]+\.(?:jpg|png))$/.exec(url.pathname);
    const path = files[url.pathname] ?? (image?.[1] ? join("images", image[1]) : undefined);
    const notFound = () => new Response(Bun.file("404.html"), {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
    if (!path) return notFound();
    const file = Bun.file(path);
    if (!(await file.exists())) return notFound();
    return new Response(file, {
      headers: { "Content-Type": path.endsWith(".html") ? "text/html; charset=utf-8" : path.endsWith(".css") ? "text/css; charset=utf-8" : path.endsWith(".jpg") ? "image/jpeg" : path.endsWith(".png") ? "image/png" : "text/javascript; charset=utf-8" },
    });
  },
});

console.log(`Restaurant demo running at http://localhost:${port}`);
