/**
 * UI audit (v1.10): WCAG AA text contrast, tiny text and sideways overflow on the current page.
 *
 * How to run: open the page in Chrome, open DevTools → Console, paste this whole file, press Enter.
 * Repeat per route and per width (375, 768, 1024, 1440 using the device toolbar).
 * Expected result before a release: lowContrast = [], overflowX = false.
 *
 * Colours are composited through a 1px canvas because Tailwind 4 emits oklab() colours,
 * which naive rgb() parsing reads as near-black.
 */
(async () => {
  // Scroll the page once so every reveal animation has run.
  const H = document.documentElement.scrollHeight;
  for (let y = 0; y < H; y += 400) {
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true });
    else scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 60));
  }
  await new Promise((r) => setTimeout(r, 1200));
  scrollTo(0, 0);

  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const over = (top, base) => [0, 1, 2].map((i) => top[i] * top[3] + base[i] * (1 - top[3]));
  const bgOf = (el) => {
    const stack = []; let e = el;
    while (e) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== "none" && !cs.backgroundImage.includes("gradient")) return null; // text over a photo: check by eye
      if (e.tagName === "IMG" || e.querySelector?.(":scope > img")) return null;
      const c = rgba(cs.backgroundColor);
      if (c[3] > 0) { stack.push(c); if (c[3] >= 0.95) break; }
      e = e.parentElement;
    }
    let base = [8, 7, 6];
    for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base);
    return base;
  };

  const lowContrast = []; const seen = new Set();
  document.querySelectorAll("main *, header *, footer *").forEach((el) => {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) return;
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) return;
    const cs = getComputedStyle(el); if (cs.visibility === "hidden") return;
    let op = 1, p = el; while (p) { op *= +getComputedStyle(p).opacity; p = p.parentElement; } if (op < 0.5) return;
    if (cs.position === "absolute" && cs.pointerEvents === "none") return; // decorative type
    const bg = bgOf(el); if (!bg) return;
    const fg = over(rgba(cs.color), bg);
    const L1 = lum(fg), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize);
    const need = size >= 18.5 || (size >= 14 && +cs.fontWeight >= 700) ? 3 : 4.5;
    const key = el.textContent.trim().slice(0, 40);
    if (ratio < need && !seen.has(key)) { seen.add(key); lowContrast.push(`${ratio.toFixed(2)} (needs ${need}) ${Math.round(size)}px "${key}"`); }
  });

  const tinyText = [...new Set([...document.querySelectorAll("main *")]
    .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) < 10 && el.getBoundingClientRect().width > 0)
    .map((el) => `${getComputedStyle(el).fontSize} "${el.textContent.trim().slice(0, 30)}"`))];

  const result = { page: location.pathname, width: innerWidth, overflowX: document.documentElement.scrollWidth > innerWidth, lowContrast, tinyText };
  console.table(lowContrast.map((l) => ({ issue: l })));
  console.log(result);
  return result;
})();
