/**
 * Cloudflare Worker 反向代理：在自定义域名前加 CDN，改善国内访问。
 * 部署：cd cloudflare && npx wrangler deploy
 * 然后在 Cloudflare 控制台为 Worker 绑定你的域名（如 map.example.com）
 */
export default {
  async fetch(request, env) {
    const origin = env.ORIGIN || "https://ai-architect-map-beryl.vercel.app";
    const originUrl = new URL(origin);
    const incoming = new URL(request.url);

    const target = new URL(incoming.pathname + incoming.search, originUrl.origin);
    const headers = new Headers(request.headers);
    headers.set("Host", originUrl.host);
    headers.set("X-Forwarded-Host", incoming.host);
    headers.set("X-Forwarded-Proto", incoming.protocol.replace(":", ""));
    headers.set("X-Real-IP", request.headers.get("CF-Connecting-IP") || "");

    const init = {
      method: request.method,
      headers,
      redirect: "manual",
    };

    if (request.method !== "GET" && request.method !== "HEAD") {
      init.body = request.body;
    }

    const response = await fetch(target.toString(), init);
    const outHeaders = new Headers(response.headers);

    // 静态资源在 Cloudflare 边缘长期缓存
    if (incoming.pathname.startsWith("/_next/static/")) {
      outHeaders.set("Cache-Control", "public, max-age=31536000, immutable");
    }

    outHeaders.set("Access-Control-Allow-Origin", "*");

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: outHeaders,
    });
  },
};
