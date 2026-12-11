import { chromium } from "playwright-core";

const out = process.argv[2];
const browser = await chromium.launch({
	executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const sizes = [
	{ name: "mobile", width: 390, height: 1800 },
	{ name: "tablet", width: 768, height: 1600 },
	{ name: "laptop", width: 1024, height: 1400 },
	{ name: "desktop", width: 1440, height: 1500 },
];

for (const size of sizes) {
	const page = await browser.newPage({
		viewport: { width: size.width, height: size.height },
		deviceScaleFactor: 1,
	});
	await page.goto("http://localhost:8787/", { waitUntil: "networkidle" });
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - window.innerWidth,
	);
	const headerWrap = await page.evaluate(() => {
		const actions = document.querySelector(".actions");
		if (!actions) return "hidden";
		const buttons = [...actions.querySelectorAll(".btn")];
		return buttons
			.map((b) => Math.round(b.getBoundingClientRect().height))
			.join(",");
	});
	console.log(
		`${size.name} ${size.width}px: overflow=${overflow}px headerButtonHeights=${headerWrap}`,
	);
	await page.screenshot({ path: `${out}/${size.name}.png`, fullPage: true });
	await page.close();
}

await browser.close();
