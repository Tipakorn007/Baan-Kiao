import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("./order-status.js", import.meta.url), "utf8");
const window = {};
runInNewContext(source, { window });

test("paid orders are displayed as complete regardless of their previous status", () => {
  expect(window.restaurantOrderStatus({ paidAt: "2026-12-01T10:00:00Z", status: "serving" })).toEqual({
    label: "เสร็จสิ้น",
    key: "paid",
    complete: true,
  });
  expect(window.restaurantOrderStatus({ paidAt: "2026-12-01T10:00:00Z", status: "cooking" })).toMatchObject({
    label: "เสร็จสิ้น",
    complete: true,
  });
});

test("unpaid orders keep their workflow status", () => {
  expect(window.restaurantOrderStatus({ paidAt: null, status: "serving" })).toEqual({
    label: "กำลังนำมาเสิร์ฟ",
    key: "serving",
    complete: false,
  });
});
