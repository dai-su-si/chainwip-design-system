// 一覧の検索欄（FilterField）を、3種類（文字・選択・年月）× 7つの状態で撮り、MANAGED_LIST.md の「検索欄の状態ごとの見え方」の表どおりかを確かめる。
// npm run example:audit から呼ぶ。単独でも動く（node example/audit-filters.mjs。先に npm run example で 5120 を起動しておく）。
// 画像: .data/ui-audit/filters/<種類>-<番号>_<状態>.png と、狭い幅の「ほかの絞り込み」の中（more-filters-390.png）
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { watchConsole } from "./audit-console.mjs";

const base = "http://localhost:5120/managed-books";
const FIELD_WIDTH = 220;
const OPTIONS_MAX_WIDTH = 440;
const APPLY_DELAY = 500;
const STATES = ["empty", "focus", "typing", "value", "hover", "open", "disabled"];
const STATE_NAMES = { empty: "空", focus: "フォーカス", typing: "入力中", value: "値あり", hover: "マウスを乗せたとき", open: "候補を開いたとき", disabled: "無効" };

/** 欄の見え方を読む。右端のアイコン・消すボタン・候補の一覧の幅と、候補が切れていないか */
function inspect(field) {
  return field.evaluate((root) => {
    const visible = (element) => {
      if (!element) return false;
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      return style.visibility !== "hidden" && Number(style.opacity) > 0.5 && box.width > 0 && box.height > 0;
    };
    const rect = (element) => {
      const box = element?.getBoundingClientRect();
      return box ? { left: box.left, right: box.right, top: box.top, bottom: box.bottom } : null;
    };
    const suffix = root.querySelector(".ant-select-suffix, .ant-picker-suffix");
    const clear = root.querySelector(".ant-select-clear, .ant-picker-clear, .ant-input-clear-icon");
    const popups = [...document.querySelectorAll(".ant-select-dropdown, .ant-picker-dropdown")].filter((popup) =>
      !popup.className.includes("hidden") && popup.getBoundingClientRect().height > 0);
    const popup = popups[0];
    const options = popup ? [...popup.querySelectorAll(".ant-select-item-option-content")] : [];
    const input = root.querySelector("input");
    return {
      width: root.getBoundingClientRect().width,
      icon: suffix ? [...suffix.querySelectorAll(".anticon")].filter(visible).map((icon) => icon.className.match(/anticon-([\w-]+)/)?.[1]).join(",") : "",
      iconRect: visible(suffix) ? rect(suffix.querySelector(".anticon")) : null,
      clear: visible(clear),
      clearRect: visible(clear) ? rect(clear) : null,
      popup: popup ? (popup.className.includes("ant-picker") ? "calendar" : "options") : "",
      popupWidth: popup ? popup.getBoundingClientRect().width : 0,
      clippedOptions: options.filter((option) => option.scrollWidth > option.clientWidth + 1).map((option) => option.textContent),
      wrappedOptions: options.filter((option) => option.getBoundingClientRect().height > parseFloat(getComputedStyle(option).lineHeight) * 1.5).length,
      placeholderEllipsis: input ? getComputedStyle(input).textOverflow : "",
    };
  });
}

/** 表のとおりかを確かめる。kind は text・select・month */
function check(kind, state, seen, report) {
  const fail = (message) => report({ id: `filter-${kind}-${state}`, message: `${kind} ${STATE_NAMES[state]}: ${message}` });
  if (Math.abs(seen.width - FIELD_WIDTH) > 0.5) fail(`欄の幅が${FIELD_WIDTH}pxでなく${seen.width}px`);
  const icon = { text: "", select: "down", month: "calendar" }[kind];
  if (seen.icon !== icon) fail(`右端のアイコンが「${icon || "なし"}」でなく「${seen.icon || "なし"}」`);
  // 年月は打っている途中の文字が年月になるまで値がないため、入力中は消すボタンを出さない
  const hasValue = ["value", "hover"].includes(state) || (state === "typing" && kind !== "month") || (state === "open" && kind !== "select");
  const clear = state !== "disabled" && hasValue;
  if (seen.clear !== clear) fail(`消すボタンが${clear ? "出ていない" : "出ている"}`);
  if (seen.clearRect && seen.iconRect && seen.clearRect.right > seen.iconRect.left && seen.clearRect.left < seen.iconRect.right) {
    fail("消すボタンが右端のアイコンと重なる");
  }
  const popup = state === "open" || (state === "typing" && kind !== "text") ? { text: "", select: "options", month: "calendar" }[kind] : "";
  if (seen.popup !== popup) fail(`候補の一覧が「${popup || "なし"}」でなく「${seen.popup || "なし"}」`);
  if (seen.popup === "options") {
    if (seen.popupWidth < FIELD_WIDTH - 0.5 || seen.popupWidth > OPTIONS_MAX_WIDTH + 0.5) fail(`候補の一覧の幅が${seen.popupWidth}px（${FIELD_WIDTH}〜${OPTIONS_MAX_WIDTH}pxの外）`);
    if (seen.clippedOptions.length) fail(`切れた候補: ${seen.clippedOptions.join("、")}`);
  }
  if (seen.placeholderEllipsis && seen.placeholderEllipsis !== "ellipsis") fail("収まらない名前を「…」で切らない");
}

async function rows(page) {
  return page.locator(".ant-table-row").allInnerTexts();
}

/** 1つの欄の7状態を撮って確かめる。steps は状態ごとに欄をその状態にする処理 */
async function auditKind(browser, output, kind, label, steps, report) {
  const shots = [];
  for (const [index, state] of STATES.entries()) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on("pageerror", (error) => report({ id: `filter-${kind}-pageerror`, message: error.message }));
    watchConsole(page, report);
    try {
      await page.goto(`${base}?state=${state === "disabled" ? "filters-disabled" : "filters"}`);
      const field = page.locator(".chainwip-filter-field").filter({ has: page.getByLabel(label, { exact: true }) }).first();
      await field.waitFor();
      await page.mouse.move(1270, 790);
      await steps[state](page, field);
      // antd の開閉の動きが終わるまで待つ
      await page.waitForTimeout(350);
      const seen = await inspect(field);
      check(kind, state, seen, report);
      const box = await field.boundingBox();
      const name = `${kind}-${index + 1}_${STATE_NAMES[state]}.png`;
      await page.screenshot({
        path: fileURLToPath(new URL(name, output)),
        clip: { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 16), width: 500, height: 420 },
      });
      shots.push(name);
    } catch (error) {
      report({ id: `filter-${kind}-${state}`, message: `${kind} ${STATE_NAMES[state]}: ${error.message}` });
    } finally {
      await page.close();
    }
  }
  return shots;
}

const away = (page) => page.mouse.click(1270, 790);
const typingWithoutApply = async (page, field, text) => {
  await field.locator("input").pressSequentially(text);
};

const textSteps = {
  empty: async () => {},
  focus: async (page, field) => field.locator("input").focus(),
  typing: async (page, field) => {
    const before = await rows(page);
    await typingWithoutApply(page, field, "星");
    // 打っている途中（500ms たつ前）は適用しない
    assert.deepEqual(await rows(page), before, "打ち終える前に適用した");
  },
  value: async (page, field) => {
    await field.locator("input").pressSequentially("星");
    await page.waitForTimeout(APPLY_DELAY + 200);
    assert.ok((await rows(page)).every((row) => row.includes("星")), "打ち終えて500msたっても適用しない");
    await away(page);
  },
  hover: async (page, field) => {
    await field.locator("input").fill("星");
    await field.locator("input").press("Enter");
    assert.ok((await rows(page)).every((row) => row.includes("星")), "Enter ですぐ適用しない");
    await away(page);
    await field.hover();
  },
  open: async (page, field) => {
    await field.locator("input").fill("星");
    await away(page);
    await field.click();
  },
  disabled: async () => {},
};

const selectSteps = {
  empty: async () => {},
  focus: async (page, field) => field.locator("input").focus(),
  typing: async (page, field) => {
    await field.click();
    await field.locator("input").pressSequentially("社会");
  },
  value: async (page, field) => {
    await field.click();
    await page.locator(".ant-select-dropdown .ant-select-item-option").first().click();
    await away(page);
  },
  hover: async (page, field) => {
    await field.click();
    await page.locator(".ant-select-dropdown .ant-select-item-option").first().click();
    await away(page);
    await field.hover();
  },
  open: async (page, field) => field.click(),
  disabled: async () => {},
};

const clearMonth = async (page, field) => {
  const before = await rows(page);
  await field.hover();
  await field.locator(".ant-picker-clear").click();
  await away(page);
  assert.equal(await field.locator("input").inputValue(), "", "消すボタンで年月が空にならない");
  return before;
};
const monthSteps = {
  empty: clearMonth,
  focus: async (page, field) => {
    await clearMonth(page, field);
    await field.locator("input").focus();
    await page.keyboard.press("Escape");
  },
  typing: async (page, field) => {
    await clearMonth(page, field);
    await field.click();
    await field.locator("input").pressSequentially("2026年1");
  },
  value: async (page) => away(page),
  hover: async (page, field) => field.hover(),
  open: async (page, field) => field.click(),
  disabled: async () => {},
};

/** 狭い幅で「ほかの絞り込み」の中に回った欄も、同じ部品・同じ見え方か */
async function auditMoreFilters(browser, output, report) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watchConsole(page, report);
  try {
    await page.goto(`${base}?state=filters`);
    await page.getByRole("button", { name: "ほかの絞り込み" }).click();
    const popover = page.locator(".ant-popover:not(.ant-popover-hidden)");
    await popover.waitFor();
    await page.waitForTimeout(350);
    const fields = popover.locator(".chainwip-filter-field");
    assert.ok(await fields.count(), "ほかの絞り込みの中に検索欄がない");
    for (const field of await fields.all()) {
      const { width } = await field.boundingBox();
      const popoverWidth = (await popover.locator(".ant-popover-inner-content, .ant-popover-content").first().boundingBox()).width;
      assert.ok(Math.abs(width - FIELD_WIDTH) <= 0.5 || width <= popoverWidth, `ほかの絞り込みの中の欄の幅が${width}px`);
    }
    await page.screenshot({ path: fileURLToPath(new URL("more-filters-390.png", output)) });
  } catch (error) {
    report({ id: "filter-more", message: `ほかの絞り込み: ${error.message}` });
  } finally {
    await page.close();
  }
}

/** 日本語の変換中（確定の前）は適用せず、確定して500msたったら適用する */
async function auditComposition(browser, report) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watchConsole(page, report);
  try {
    await page.goto(`${base}?state=filters`);
    const input = page.getByRole("searchbox", { name: "書名を検索", exact: true });
    await input.focus();
    const before = await rows(page);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.imeSetComposition", { text: "ほし", selectionStart: 2, selectionEnd: 2 });
    await page.waitForTimeout(APPLY_DELAY + 300);
    assert.deepEqual(await rows(page), before, "変換中に適用した");
    await cdp.send("Input.insertText", { text: "星" });
    await page.waitForTimeout(APPLY_DELAY + 300);
    assert.ok((await rows(page)).every((row) => row.includes("星")), "確定して500msたっても適用しない");
  } catch (error) {
    report({ id: "filter-composition", message: `変換中: ${error.message}` });
  } finally {
    await page.close();
  }
}

export async function auditFilterStates(browser, output, report) {
  const folder = new URL("filters/", output);
  await mkdir(folder, { recursive: true });
  const shots = [
    ...await auditKind(browser, folder, "text", "書名を検索", textSteps, report),
    ...await auditKind(browser, folder, "select", "分類", selectSteps, report),
    ...await auditKind(browser, folder, "month", "対象月", monthSteps, report),
  ];
  // 収まらない名前の欄（所蔵館・書架の場所・請求記号を検索）は、空の状態の画像（text-1_空 の右）にも写る
  await auditComposition(browser, report);
  await auditMoreFilters(browser, folder, report);
  return [...shots, "more-filters-390.png"];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const output = new URL("../.data/ui-audit/", import.meta.url);
  const findings = [];
  const browser = await chromium.launch();
  try {
    const shots = await auditFilterStates(browser, output, (finding) => findings.push(finding));
    console.log(`検索欄の撮影: ${shots.length}枚（${fileURLToPath(new URL("filters/", output))}）`);
  } finally {
    await browser.close();
  }
  for (const finding of findings) console.error(`  ${finding.id} ${finding.message}`);
  console.log(`検索欄の状態: ${findings.length ? `不合格 ${findings.length}件` : "合格"}`);
  process.exitCode = findings.length ? 1 : 0;
}
