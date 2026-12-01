import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("./restaurant-api.js", import.meta.url), "utf8");

function createAPI(fetch) {
  const window = { restaurantConfig: { url: "https://mock.invalid", publishableKey: "sb_publishable_fake" } };
  runInNewContext(source, {
    window, fetch, AbortController, clearTimeout,
    setTimeout: (callback, delay) => setTimeout(callback, delay === 15000 ? 20 : delay),
  });
  return window.restaurantAPI;
}

test("aborts when response headers arrive but the body stalls", async () => {
  let signal;
  const api = createAPI(async (_url, options) => {
    signal = options.signal;
    return new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode("{"));
        signal.addEventListener("abort", () => controller.error(new Error("aborted")));
      },
    }));
  });

  await expect(api.customer("restaurant_create_order", {})).rejects.toThrow("aborted");
  expect(signal.aborted).toBe(true);
});

test("clears the timeout after the response body is read", async () => {
  let signal;
  const api = createAPI(async (_url, options) => {
    signal = options.signal;
    return new Response('{"ok":true}');
  });

  expect(await api.customer("restaurant_create_order", {})).toEqual({ ok: true });
  await new Promise(resolve => setTimeout(resolve, 40));
  expect(signal.aborted).toBe(false);
});

test("updates a password with the recovery access token", async () => {
  let requestUrl;
  let requestOptions;
  const api = createAPI(async (url, options) => {
    requestUrl = url;
    requestOptions = options;
    return new Response('{"id":"user-id"}');
  });

  await api.updatePassword("recovery-access-token", "new-password");

  expect(requestUrl).toBe("https://mock.invalid/auth/v1/user");
  expect(requestOptions.method).toBe("PUT");
  expect(requestOptions.headers.Authorization).toBe("Bearer recovery-access-token");
  expect(JSON.parse(requestOptions.body)).toEqual({ password: "new-password" });
});
