const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const out = path.join(__dirname, "../public");
  const render = async (svgFile, size, file, bg) => {
    const svg = fs.readFileSync(svgFile, "utf8");
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:${bg}">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(out, file), omitBackground: bg === "transparent" });
  };
  const fav = path.join(out, "favicon.svg"), mask = path.join(__dirname, "maskable.svg");
  await render(fav, 32, "favicon-32.png", "transparent");
  await render(fav, 180, "icons/icon-180.png", "#1c2b4a"); // iOS adds its own rounding, so no transparent corners
  await render(fav, 192, "icons/icon-192.png", "transparent");
  await render(fav, 512, "icons/icon-512.png", "transparent");
  await render(mask, 512, "icons/icon-maskable-512.png", "#1c2b4a");
  await render(mask, 192, "icons/icon-maskable-192.png", "#1c2b4a");
  await b.close();
})();
