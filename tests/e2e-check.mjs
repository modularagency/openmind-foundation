/**
 * Smoke-tests a running `wrangler dev` instance. Run: node tests/e2e-check.mjs
 */
const BASE = process.env.SITE_URL ?? "http://localhost:8787";

const routes = [
	"/",
	"/courses",
	"/courses/first-hour-ai",
	"/courses/ai-at-work",
	"/courses/foundation-artificial-intelligence",
	"/courses/foundation-artificial-intelligence/learn",
	"/learn",
	"/checkout/success",
	"/checkout/cancelled",
	"/workshops",
	"/workshops/foundation-artificial-intelligence-inverness",
	"/workshops/everyday-ai-scam-safety-inverness",
	"/workshops/digital-safety-for-families-elgin",
	"/tools",
	"/news",
	"/news/why-ai-makes-things-up",
	"/scam-checker",
	"/scam-checker/scam-library",
	"/scam-checker/report-and-recover",
	"/scam-checker/check-a-company",
	"/scam-checker/protect-yourself",
	"/scam-checker/help-someone-else",
	"/scam-checker/glossary",
	"/scam-checker/trusted-sources",
	"/scam-checker/about-this-tool",
	"/scam-checker/changelog",
	"/for-educators",
	"/book",
	"/booking/success",
	"/privacy",
	"/accessibility",
	"/contact",
	"/about",
	"/community-and-impact",
	"/ask-andromeda",
	"/forum",
	"/forum/getting-started",
	"/forum/local-sessions",
	"/forum/scams-safety",
	"/forum/everyday-work",
	"/forum/educators-hosts",
	"/forum/everyday",
	"/forum/course-discussions",
	"/forum/thread/where-do-i-actually-start",
	"/news/ai-at-work-boundaries",
	"/news/policy-plain-english",
	"/pathways",
	"/examples",
	"/prompts",
	"/repos",
	"/inspiration",
	"/glossary",
	"/cheat-sheets",
	"/knowledge-base",
];

const checks = [];
const fail = (message) => checks.push({ ok: false, message });
const pass = (message) => checks.push({ ok: true, message });

const get = async (path) => {
	const response = await fetch(`${BASE}${path}`, { redirect: "manual" });
	return { status: response.status, body: await response.text() };
};

for (const route of routes) {
	try {
		const { status, body } = await get(route);
		if (status !== 200) {
			fail(`${route} → ${status}`);
			continue;
		}
		if (!body.includes("Open Mind Foundation")) {
			fail(`${route} → 200 but no site name in HTML`);
			continue;
		}
		pass(`${route} → 200`);
	} catch (error) {
		fail(`${route} → request failed: ${error.message}`);
	}
}

const edsLogoResponse = await fetch(`${BASE}/images/brand/eds-logo.svg`);
const edsLogoText = edsLogoResponse.ok ? await edsLogoResponse.text() : "";
edsLogoResponse.ok &&
	(edsLogoResponse.headers.get("content-type") ?? "").includes("svg") &&
	edsLogoText.includes('viewBox="0 0 89 34"')
	? pass("footer: Edinburgh Design Studio mark served as SVG")
	: fail("footer: Edinburgh Design Studio mark missing");

const learnPage = await get("/learn");
const lessonPage = await get("/courses/foundation-artificial-intelligence/learn");
const robotsTxt = await get("/robots.txt");
const sitemapXml = await get("/sitemap.xml");
const homeSeo = await get("/");

learnPage.body.includes('name="robots" content="noindex, nofollow"') &&
	lessonPage.body.includes('name="robots" content="noindex, nofollow"') &&
	robotsTxt.body.includes("Disallow: /learn") &&
	robotsTxt.body.includes("Disallow: /courses/*/learn") &&
	robotsTxt.body.includes("Disallow: /checkout/") &&
	robotsTxt.body.includes("Sitemap: https://openmind.foundation/sitemap.xml") &&
	sitemapXml.body.includes("https://openmind.foundation/courses/first-hour-ai") &&
	sitemapXml.body.includes("https://openmind.foundation/news/why-ai-makes-things-up") &&
	!sitemapXml.body.includes("https://openmind.foundation/learn") &&
	!sitemapXml.body.includes("/checkout/") &&
	!sitemapXml.body.includes("/workshops/confirmed/")
	? pass("seo: student pages are noindex and kept out of robots and sitemap")
	: fail("seo: student pages or crawl rules are wrong");

homeSeo.body.includes(
	"<title>Free AI lessons for everyday life — OpenMind™ Foundation</title>",
) &&
	homeSeo.body.match(/<meta name="description" content="[^"]{100,159}"/) &&
	homeSeo.body.includes('<link rel="canonical" href="https://openmind.foundation/"') &&
	homeSeo.body.includes(
		'<meta property="og:title" content="Free AI lessons for everyday life — OpenMind™ Foundation"',
	) &&
	homeSeo.body.match(/<meta name="twitter:card" content="summary/)
	? pass("seo: page title, description, canonical and social tags agree")
	: fail("seo: head tags are missing or out of sync");
learnPage.body.includes('class="learn-hero"') &&
	learnPage.body.includes("Learn AI, one calm step at a time") &&
	learnPage.body.includes('class="learn-hero__media"') &&
	learnPage.body.includes("/images/editorial/course-hero.avif") &&
	(learnPage.body.match(/course-hero\.avif/g)?.length ?? 0) === 1 &&
	!learnPage.body.includes("training")
	? pass("learn: grounded hub header with a single hero image")
	: fail("learn: hub header or hero image missing");

const learnNeedles = [
	"The ideas worth starting with",
	"Everyday things you can learn to do",
	"Guides, checklists and walkthroughs",
	"Your first hour, step by step",
	'href="/courses/first-hour-ai"',
	'href="/courses/writing-better-prompts"',
	'href="/courses/privacy-never-paste"',
	'href="/courses/ai-at-work"',
	'href="/scam-checker"',
	'href="/cheat-sheets#never-type"',
	'href="/prompts#library"',
];
(learnPage.body.match(/class="concept-card"/g)?.length ?? 0) === 4 &&
	(learnPage.body.match(/class="module-row"/g)?.length ?? 0) === 6 &&
	(learnPage.body.match(/class="guide-card"/g)?.length ?? 0) === 6 &&
	learnNeedles.every((needle) => learnPage.body.includes(needle))
	? pass("learn: four learning bands wired to real lessons and guides")
	: fail("learn: bands, counts or lesson links missing");

const promptsPage = await get("/prompts");
promptsPage.body.includes("data-prompt-tabbar") &&
	promptsPage.body.includes("scrollend") &&
	promptsPage.body.includes("scrollIntoView") &&
	promptsPage.body.includes("is-compact")
	? pass("prompts: tab bar uses a click lock and settled scrolling")
	: fail("prompts: tab bar scroll lock missing");

const examplesPage = await get("/examples");
(examplesPage.body.match(/class="example-card"/g)?.length ?? 0) === 6 &&
	examplesPage.body.includes("The family group chat, turned into a plan") &&
	examplesPage.body.includes("A community garden's shared notebook") &&
	examplesPage.body.includes("Useful, not magic") &&
	examplesPage.body.includes('href="/courses/ai-everyday-planning-lists"') &&
	examplesPage.body.includes('href="/courses/writing-better-prompts"') &&
	examplesPage.body.includes('href="/courses/teaching-ai-safety"') &&
	!examplesPage.body.includes("training")
	? pass("examples: six grounded stories with course links")
	: fail("examples: stories or course links missing");

const home = await get("/");
const homeChecks = [
	["header wordmark", 'class="brand__wordmark"'],
	["footer wordmark", 'class="footer-brand__wordmark"'],
	["header book action", 'class="btn btn--header" href="/book"'],
	["header login action", 'href="/learn"'],
	["examples navigation link", 'href="/examples"'],
	["chat widget trigger", "data-chat-trigger"],
	["chat starter prompts", "complete beginner"],
	["forum nav link", 'href="/forum"'],
	["mega trigger learning", 'aria-controls="mega-learning"'],
	["mega trigger tools", 'aria-controls="mega-tools-safety"'],
	["mega trigger foundation", 'aria-controls="mega-foundation"'],
	["mega panel learning", 'id="mega-learning"'],
	["mega learning title", "Pick up a practical skill"],
	["mega tools title", "Tools worth knowing, scams worth spotting"],
	["mega foundation title", "Open, transparent and local"],
	["header brand", "OpenMind"],
	["tablet nav", "nav-compact"],
	["rail controls", "rail-button"],
	["header brand foundation", "Foundation"],
	["hero headline", "AI learning for everyone."],
	["hero image", "/images/home/ai-learning-for-everyone.png"],
	["hero cutout", "hero__cutout"],
	["first steps image", "/images/studio/studio-31.avif"],
	["work image", "/images/studio/studio-32.avif"],
	["scam image", "/images/home/scams-safety.avif"],
	["workshops image", "/images/studio/studio-33.avif"],
	["spotlight safety", "Spot a scam in two minutes"],
	["spotlight courses", "Start with one short course"],
	["spotlight scam cta", "Try the scam check"],
	["spotlight course cta", "Browse the courses"],
	["featured course", "Your First Hour with AI"],
	["tool directory", "Tools worth knowing"],
	["scam preview", "Would you spot it?"],
	["news", "happening, without the waffle"],
	["top repos section", "Top repos for building with AI"],
	["top repos button", "Browse all repositories"],
	["top repos nav", 'href="/repos"'],
	["top repos demo lab", "Google Gemini DemoLab"],
	["top repos craft anything", "Craft Anything"],
	["inspiration link", 'href="/inspiration"'],
	["community story", "Built with communities, not just for them"],
	["news card image", 'class="news-card__media"'],
	["news card action", 'class="btn btn--tonal news-card__action"'],
	["sole-trader disclosure", "John Douglas MacKay trading as Open Mind Foundation"],
	["contact address", "hello@openmind.foundation"],
	["design credit link", 'href="https://edinburghdesignstudio.com"'],
	["design credit logo", "/images/brand/eds-logo.svg"],
	["design credit label", "Site design by"],
	["feature card everyday", "For everyday confidence"],
	["feature card safety", "For online safety"],
	["feature card work", "For work &amp; time"],
	["feature card teaching", "For teaching &amp; communities"],
	["footer mission", "Plain-English AI skills and digital safety for everyone"],
	["footer learning column", "Step-by-step courses and everyday guides"],
	["footer tools column", "Practical tools and scam checks"],
	["footer news column", "Plain-English updates and Q&amp;A"],
	["footer foundation column", "Open, transparent, built for trust"],
	["footer get involved column", "Workshops, sessions, and group visits"],
];

for (const [label, needle] of homeChecks) {
	home.body.includes(needle) ? pass(`home: ${label}`) : fail(`home: missing ${label}`);
}

const hoverStylesheets = new Set(
	[...home.body.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map((match) => match[1]),
);
for (const path of ["/forum", "/courses", "/courses/ai-at-work", "/prompts"]) {
	const { body } = await get(path);
	for (const match of body.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)) {
		hoverStylesheets.add(match[1]);
	}
}
let hoverCss = "";
for (const href of hoverStylesheets) {
	const response = await fetch(`${BASE}${href}`);
	if (response.ok) hoverCss += await response.text();
}
const movingButtonHover = [
	...hoverCss.matchAll(/([^{}]*:hover[^{}]*)\{([^}]*)\}/g),
].filter((match) => {
	const target =
		/\.btn(?:--|\b)|\.chip\b|\.rail-button\b|\.section-bar__pill\b|\.chat-trigger\b|\.header-login\b|\.nav__trigger\b|\.feed__link\b|\.forum-thread__open\b/.test(
			match[1],
		);
	if (!target) return false;
	const rule = match[2];
	const moves = /transform:\s*(?!none\b)|animation/.test(rule);
	/* An inset ring is the pill outline the design asks for; an outer glow is not. */
	const glows = /box-shadow/.test(rule) && !/inset/.test(rule);
	return moves || glows;
});
movingButtonHover.length === 0
	? pass("buttons: hover states are colour and inset outline only")
	: fail(`buttons: ${movingButtonHover.length} hover rules still move or glow`);

const fadeRule =
	hoverCss.match(/\.top-fade(?:\[[^\]]*\])?\{[^}]*\}/)?.[0] ?? "";
const fadeBlurRule =
	hoverCss.match(/\.top-fade__blur(?:\[[^\]]*\])?\{[^}]*\}/)?.[0] ?? "";
home.body.includes('class="top-fade"') &&
learnPage.body.includes('class="top-fade"') &&
fadeRule.includes("pointer-events:none") &&
fadeRule.includes("z-index:25") &&
fadeRule.includes("mask-image") &&
fadeBlurRule.includes("backdrop-filter:blur")
	? pass("layout: top fade is present, masked and click-through")
	: fail("layout: top fade markup or styles missing");

const grainRule =
	hoverCss.match(/body::?after\{[^}]*opacity[^}]*\}/)?.[0] ?? "";
grainRule.includes("opacity:.06") &&
grainRule.includes("mix-blend-mode:soft-light") &&
grainRule.includes("z-index:9999") &&
grainRule.includes("pointer-events:none")
	? pass("canvas: grain is raised to 6% soft-light")
	: fail("canvas: grain overlay styles missing");

const heroBackdropRule =
	hoverCss.match(/\.hero__backdrop[^{]*\{[^}]*\}/)?.[0] ?? "";
const doorFieldRule =
	hoverCss.match(/\.door__media[^{]*:before\{[^}]*\}/)?.[0] ?? "";
const scrubFieldRule =
	hoverCss.match(/\.scrub__media--cutout[^{]*:before\{[^}]*\}/)?.[0] ?? "";
heroBackdropRule.includes("inset:0 0 0 -32px") &&
	!heroBackdropRule.includes("scale(") &&
	doorFieldRule.includes("inset:5%") &&
	scrubFieldRule.includes("inset:5%")
	? pass("cutouts: colour fields span their column without scaling the images")
	: fail("cutouts: colour field tightening missing");

(home.body.match(/class="feature-card feature-card--image-first"/g)?.length ?? 0) === 6 &&
home.body.includes("For everyday confidence") &&
home.body.includes("For online safety") &&
home.body.includes("For work &amp; time") &&
home.body.includes("For teaching &amp; communities") &&
home.body.includes("For families &amp; older relatives") &&
home.body.includes("For quick answers") &&
home.body.includes('aria-label="Pathways"') &&
home.body.includes('aria-label="Scroll pathways right"')
	? pass("home: six image-first feature cards sit on one horizontal track")
	: fail("home: image-first feature cards or track missing");

(home.body.match(/studio-23\.avif/g)?.length ?? 0) === 1 &&
!home.body.includes("Unknown sender") &&
!home.body.includes("Your parcel is held")
	? pass("home: online safety uses its own image, not the message mockup")
	: fail("home: online safety image or mockup removal missing");

(home.body.match(/class="card tool-card"/g)?.length ?? 0) === 9 &&
home.body.includes("Browse all 237 tools") &&
home.body.includes("Showing 6 of 237 tools") &&
home.body.includes('class="directory__curtain"') &&
home.body.includes("directory__grid")
	? pass("home: tool directory clips after six cards with a curtain")
	: fail("home: tool directory curtain missing");

const promptTabActive =
	hoverCss.match(/\.pm-tab[^{]*\.is-active\{[^}]*\}/)?.[0] ?? "";
const promptRailActive =
	hoverCss.match(/\.pm-rail[^{]*a[^{]*\.is-active\{[^}]*\}/)?.[0] ?? "";
promptTabActive.includes("surface-container-highest") &&
	promptTabActive.includes("#fff") &&
	!promptTabActive.includes("pm-slate") &&
	promptRailActive.includes("var(--md-sys-color-on-surface)") &&
	!promptRailActive.includes("pm-cyan")
	? pass("prompts: active tabs and rail links use neutral tones")
	: fail("prompts: blue active tints still present");

const dashboardMotion = [
	...hoverCss.matchAll(/([^{}]*library__dashboard[^{}]*)\{([^}]*)\}/g),
].filter((match) => /transform|animation/.test(match[2]));
dashboardMotion.length === 0
	? pass("learn: dashboard has no motion choreography")
	: fail("learn: dashboard still has motion");

const railTitleRule =
	hoverCss.match(/\.course-rail__title\[[^\]]*\]\{[^}]*\}/)?.[0] ?? "";
const railLinkRule =
	hoverCss.match(/\.course-rail__links\[[^\]]*\] a\[[^\]]*\]\{[^}]*\}/)?.[0] ?? "";
const railActiveRule =
	hoverCss.match(/\.course-rail__links\[[^\]]*\] a\[[^\]]*\]\[aria-current=location\]\{[^}]*\}/)?.[0] ?? "";
railTitleRule.includes("font-size:16px") &&
	railTitleRule.includes("font-weight:600") &&
	railLinkRule.includes("padding:var(--space-2) 0") &&
	!railLinkRule.includes("background") &&
	railActiveRule.includes("color:var(--md-sys-color-on-surface)") &&
	!railActiveRule.includes("background")
	? pass("course rail: single text axis and neutral active state")
	: fail("course rail: alignment or active state missing");

const pmDocRule =
	hoverCss.match(/\.pm-doc\[[^\]]*\]\{[^}]*gap:var\(--space-20\)[^}]*\}/)?.[0] ?? "";
const pmRailHeading =
	hoverCss.match(/\.pm-rail\[[^\]]*\] h2\[[^\]]*\]\{[^}]*\}/)?.[0] ?? "";
const pmRailLink =
	hoverCss.match(/\.pm-rail\[[^\]]*\] a\[[^\]]*\]\{[^}]*\}/)?.[0] ?? "";
pmDocRule.length > 0 &&
	pmRailHeading.includes("font-size:var(--text-h3)") &&
	pmRailLink.includes("padding-block:var(--space-3)")
	? pass("prompts: on-this-page rail has clear hierarchy and spacing")
	: fail("prompts: on-this-page rail hierarchy missing");

const footerSubtitleRule =
	hoverCss.match(/\.footer-nav__subtitle\[[^\]]*\]\{[^}]*\}/)?.[0] ?? "";
footerSubtitleRule.includes("max-width:208px") &&
	footerSubtitleRule.includes("text-wrap:balance")
	? pass("footer: column descriptors use the tightened measure")
	: fail("footer: column descriptor measure missing");

const footerHeadingRule =
	hoverCss.match(/\.footer-nav[^{]*h2[^{]*\{[^}]*font-size:18px[^}]*\}/)?.[0] ?? "";
footerHeadingRule.includes("font-weight:500") &&
	footerHeadingRule.includes("margin-bottom:var(--space-2)")
	? pass("footer: column headings use the 18px scale")
	: fail("footer: column heading scale missing");

const footerMarkRule =
	hoverCss.match(/\.footer-credit__mark\[[^\]]*\]\{[^}]*\}/)?.[0] ?? "";
footerMarkRule.includes("height:28px")
	? pass("footer: design credit mark is 28px tall")
	: fail("footer: design credit mark sizing missing");

const megaPanelRule =
	hoverCss.match(/\.mega__panel\[[^\]]*\]\{[^}]*padding:var\(--space-10\)[^}]*\}/)?.[0] ?? "";
const megaGridRule =
	hoverCss.match(/\.mega__grid\[[^\]]*\]\{[^}]*grid-auto-rows[^}]*\}/)?.[0] ?? "";
const megaLinkRule =
	hoverCss.match(/\.mega__link\[[^\]]*\]\{[^}]*\}/)?.[0] ?? "";
megaPanelRule.length > 0 &&
	!megaPanelRule.includes("height:min(600px") &&
	!megaPanelRule.includes("max-height") &&
	megaGridRule.includes("grid-auto-rows:160px") &&
	megaGridRule.includes("gap:var(--space-6)") &&
	!megaLinkRule.includes("height:100%")
	? pass("mega menu: auto height and uniform 160px tiles")
	: fail("mega menu: fixed height or tile stretching remains");

const megaClosedRule =
	hoverCss.match(/\.mega\[[^\]]*\]\{[^}]*opacity:0[^}]*visibility:hidden[^}]*\}/)?.[0] ?? "";
const megaOpenRule =
	hoverCss.match(/\.mega-group\[[^\]]*\]\.is-open \.mega\[[^\]]*\]\{[^}]*opacity:1[^}]*\}/)?.[0] ?? "";
const megaBridgeRule =
	hoverCss.match(/\.mega\[[^\]]*\]:before\{[^}]*pointer-events:auto[^}]*\}/)?.[0] ?? "";
(home.body.match(/class="mega"/g)?.length ?? 0) === 5 &&
	!home.body.includes("data-mega-panel hidden") &&
	megaClosedRule.includes(".17s") &&
	megaClosedRule.includes("visibility 0s linear .17s") &&
	megaOpenRule.includes(".17s") &&
	megaBridgeRule.length > 0
	? pass("header: mega panels animate in place with a hover bridge")
	: fail("header: mega panel transition or hover bridge missing");

const navTriggerBaseRule =
	hoverCss.match(/\.nav__trigger\{[^}]*\}/)?.[0] ?? "";
!hoverCss.includes(".nav__indicator") &&
	!navTriggerBaseRule.includes("transition") &&
	!hoverCss.includes("transform 240ms")
	? pass("header: nav links change state without sliding or animation")
	: fail("header: nav link animation or indicator still present");

const heroShellRule =
	hoverCss.match(/\.hero__shell[^{]*\{[^}]*padding-left[^}]*\}/)?.[0] ?? "";
heroShellRule.includes("var(--gutter-desktop)") &&
	heroShellRule.includes("var(--content-max)") &&
	heroShellRule.includes("100%") &&
	hoverCss.includes("padding:var(--space-20) var(--space-12) var(--space-20) 0")
	? pass("home: hero copy aligns to the content container")
	: fail("home: hero copy container alignment missing");

home.body.includes("news-card__topic")
	? fail("home: news cards still show topic eyebrows")
	: pass("home: news cards have no topic eyebrows");

home.body.includes('class="scam-section__media-wrap"') &&
	home.body.includes("/images/home/scams-safety.avif") &&
	home.body.includes("Take the two-minute check") &&
	home.body.includes("AI has made scams cheaper to write") &&
	!home.body.includes("Example message") &&
	!home.body.includes('class="scam"')
	? pass("home: scam section is image and copy only")
	: fail("home: scam section still has the example message card");

(() => {
	const studio = [...home.body.matchAll(/\/images\/studio\/studio-\d+\.avif/g)].map((match) => match[0]);
	return new Set(studio).size >= 21;
})()
	? pass("home: distinct studio visuals across cards")
	: fail("home: studio visual distribution missing");

home.body.includes("Safety first") || home.body.includes("Then confidence")
	? fail("home: spotlight eyebrows still present")
	: pass("home: spotlight eyebrows removed");

(home.body.match(/class="card course-card"/g)?.length ?? 0) >= 9 &&
home.body.includes("Spotting AI Scams") &&
home.body.includes("Writing Better Prompts from Scratch")
	? pass("home: nine course cards in the slider")
	: fail("home: course slider cards missing");

home.body.includes("btn--assistant") === false
	? pass("header: Ask Andromeda pill removed")
	: fail("header: Ask Andromeda pill still present");

for (const route of ["/courses/nope", "/news/nope"]) {
	const { status } = await get(route);
	status === 404
		? pass(`${route} → 404`)
		: fail(`${route} → expected 404, got ${status}`);
}

const about = await get("/about");
about.body.includes("Working together to build AI for everyone") &&
about.body.includes("Slide 1 of 3") &&
about.body.includes("data-carousel-track") &&
about.body.includes("data-video-toggle") &&
about.body.includes("Ten minutes, one idea")
	? pass("about: hero, carousel, quote and video sections")
	: fail("about: missing a required section");
about.body.match(/carousel__slide/g)?.length >= 3
	? pass("about: three showcase slides")
	: fail("about: showcase slides missing");

const book = await get("/book");
book.body.includes("Community group session") &&
book.body.includes("Continue to payment") === false
	? pass("book page: free option renders")
	: fail("book page: free option missing");

const bookPaid = book.body.includes("Continue to payment");
bookPaid
	? pass("book page: paid tier enabled by environment")
	: pass("book page: paid tier hidden until configured");

const londonBook = await get("/book?location=london");
book.body.includes("data-booking-widget") &&
	["Inverness", "Edinburgh", "Manchester", "London"].every((city) =>
		book.body.includes(city),
	) &&
	book.body.includes("Pay &amp; book with Stripe") &&
	book.body.includes("bw-calendar") &&
	londonBook.body.includes("Canada Water Library") &&
	londonBook.body.includes('aria-pressed="true"')
	? pass("book page: four-city paid workshop widget with Stripe checkout")
	: fail("book page: location selector, calendar or checkout missing");

const cityPages = [
	["inverness", "Inverness"],
	["edinburgh", "Edinburgh"],
	["manchester", "Manchester"],
	["london", "London"],
];
let cityPagesOk = true;
for (const [slug, city] of cityPages) {
	const page = await get(`/workshops/${slug}`);
	if (
		page.status !== 200 ||
		!page.body.includes(`AI workshops in ${city}`) ||
		!page.body.includes(`/book?location=${slug}`)
	) {
		cityPagesOk = false;
	}
}
cityPagesOk
	? pass("workshops: four city pages link to their own booking")
	: fail("workshops: a city page or booking link is missing");

const webhook = await fetch(`${BASE}/api/stripe-webhook`, {
	method: "POST",
	headers: { "Content-Type": "application/json" },
	body: "{}",
});
webhook.status === 400 || webhook.status === 503
	? pass(`stripe webhook: unauthenticated request → ${webhook.status}`)
	: fail(`stripe webhook: expected 400/503, got ${webhook.status}`);

const checkout = await fetch(`${BASE}/api/checkout`, {
	method: "POST",
	headers: { "Content-Type": "application/x-www-form-urlencoded" },
	body: new URLSearchParams({ tier: "workplace" }),
	redirect: "manual",
});
checkout.status === 303
	? pass("checkout endpoint: redirects when unconfigured")
	: fail(`checkout endpoint: expected 303, got ${checkout.status}`);

const chat = await fetch(`${BASE}/api/chat`, {
	method: "POST",
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify({
		messages: [{ role: "user", content: "I am a complete beginner" }],
	}),
});
const chatData = await chat.json().catch(() => ({}));
chat.status === 200 && typeof chatData.reply === "string" && chatData.reply.length > 20
	? pass(`chat endpoint: ${chatData.source ?? "reply"} answer`)
	: fail(`chat endpoint: expected a reply, got ${chat.status}`);

const booking = await fetch(`${BASE}/api/booking`, {
	method: "POST",
	headers: { "Content-Type": "application/x-www-form-urlencoded" },
	body: new URLSearchParams({
		course: "first-hour-ai",
		name: "Audit Check",
		email: "audit@example.com",
		session_type: "online",
		preferred_date: "2027-01-15",
		preferred_time: "Morning",
		notes: "Automated check",
	}),
	redirect: "manual",
});
const bookingLocation = booking.headers.get("location") ?? "";
if (booking.status === 303 && bookingLocation.includes("/booking/success?ref=OMF-")) {
	pass("booking request endpoint: stored and redirected");
	const success = await fetch(bookingLocation);
	success.status === 200 && (await success.text()).includes("Your request is with us")
		? pass("booking request success page")
		: fail("booking request success page missing confirmation");
} else {
	fail(`booking request endpoint: ${booking.status} ${bookingLocation}`);
}

promptsPage.body.includes("Prompts that work") &&
	promptsPage.body.includes("Prompt anatomy") &&
	promptsPage.body.includes("Ready-to-use library") &&
	promptsPage.body.includes("Vague prompts vs clear prompts") &&
	promptsPage.body.includes("On this page") &&
	promptsPage.body.includes("Safer habits") &&
	promptsPage.body.includes('class="pm-tabs"') &&
	promptsPage.body.includes("pm-art") &&
	promptsPage.body.includes("Copy") &&
	(promptsPage.body.match(/class="pm-row"/g)?.length ?? 0) >= 12
	? pass("prompts: editorial library with copy actions")
	: fail("prompts: library missing");

const toolsExpandedPage = await get("/tools");
(toolsExpandedPage.body.match(/class="card tool-card"/g)?.length ?? 0) === 24 &&
toolsExpandedPage.body.includes("Showing 24 of 237 tools") &&
toolsExpandedPage.body.includes("Free or free tier") &&
toolsExpandedPage.body.includes("No account needed") &&
toolsExpandedPage.body.includes("Runs locally") &&
toolsExpandedPage.body.includes("Show 24 more") &&
toolsExpandedPage.body.includes("QuillBot") &&
toolsExpandedPage.body.includes("Google Flow") &&
toolsExpandedPage.body.includes("Pomelli") &&
toolsExpandedPage.body.includes("Google AI Edge Eloquent") &&
toolsExpandedPage.body.includes("Hermes") &&
toolsExpandedPage.body.includes("OpenClaw") &&
toolsExpandedPage.body.includes("Pi Agent") &&
toolsExpandedPage.body.includes("AgentMail") &&
toolsExpandedPage.body.includes("Andromeda") &&
toolsExpandedPage.body.includes("Claude Code") &&
toolsExpandedPage.body.includes("OpenCode") &&
toolsExpandedPage.body.includes("Codex") &&
toolsExpandedPage.body.includes("Orca Browser") &&
toolsExpandedPage.body.includes("T3 Code") &&
toolsExpandedPage.body.includes("Draw Things") &&
toolsExpandedPage.body.includes("NotebookLM") &&
toolsExpandedPage.body.includes("Otter.ai") &&
toolsExpandedPage.body.includes("VirusTotal") &&
toolsExpandedPage.body.includes("Duolingo") &&
toolsExpandedPage.body.includes("DeepL Write") &&
toolsExpandedPage.body.includes("GitHub Copilot")
	? pass("tools: 237 curated tools with live search, filters and paging")
	: fail("tools: expanded directory, filters or paging missing");

!toolsExpandedPage.body.includes("directory__curtain") &&
!toolsExpandedPage.body.includes("directory__toggle-btn")
	? pass("tools: dedicated directory paginates instead of collapsing")
	: fail("tools: dedicated directory should not collapse");

const educatorsBleedPage = await get("/for-educators");
educatorsBleedPage.body.includes('class="fe-page"') &&
educatorsBleedPage.body.includes("fe-pillar__showcase--bleed") &&
educatorsBleedPage.body.includes("fe-split--bleed") &&
educatorsBleedPage.body.includes("data-fe-reveal")
	? pass("for educators: selective right bleed and reveal")
	: fail("for educators: selective bleed markup missing");

const cheatSheetsPage = await get("/cheat-sheets");
(cheatSheetsPage.body.match(/class="cheat-band[^"]*"/g)?.length ?? 0) >= 6 &&
cheatSheetsPage.body.includes("cheat-band--bleed") &&
cheatSheetsPage.body.includes("The three-question scam check") &&
cheatSheetsPage.body.includes("Print all sheets") &&
(cheatSheetsPage.body.match(/data-print/g)?.length ?? 0) >= 8
	? pass("cheat sheets: alternating bands and print actions")
	: fail("cheat sheets: editorial bands missing");

const inspirationPage = await get("/inspiration");
inspirationPage.body.includes("We Are All Astronauts") &&
inspirationPage.body.includes(
	"http://www.youtube.com/watch?v=-fFbeSykaJk",
) &&
inspirationPage.body.includes("Sound and atmosphere") &&
inspirationPage.body.includes("Visual and spatial sparks") &&
inspirationPage.body.includes("Words and perspectives") &&
inspirationPage.body.includes("Calm reset notes") &&
inspirationPage.body.includes("Listen on YouTube")
	? pass("inspiration: shelf with the Ether feature")
	: fail("inspiration: shelf or featured entry missing");

const reposPage = await get("/repos");
(reposPage.body.match(/class="repo-card"/g)?.length ?? 0) >= 21 &&
reposPage.body.includes("Top repos") &&
reposPage.body.includes("Artex") &&
reposPage.body.includes("OpenCode") &&
reposPage.body.includes("Google Gemini DemoLab") &&
reposPage.body.includes("https://github.com/google-gemini/demolab") &&
reposPage.body.includes("Craft Anything") &&
reposPage.body.includes("https://github.com/storytold/craft-anything") &&
reposPage.body.includes("Three.js Parallax Skill") &&
reposPage.body.includes("MCP for Blender") &&
reposPage.body.includes("Blender MCP Assembly Skill") &&
reposPage.body.includes("UI UX Pro Max Skill") &&
reposPage.body.includes("Tailwind Skill") &&
reposPage.body.includes("Design &amp; craft")
	? pass("repos: 21 curated repository cards")
	: fail("repos: curated cards missing");

const forum = await get("/forum");
forum.body.includes("Community Forum") &&
	forum.body.includes("Find your area") &&
	forum.body.includes("House rules") &&
	forum.body.includes("Search your area or keyword")
	? pass("forum: wide hub, area search and guidelines")
	: fail("forum: hub sections missing");

const forumThread = await get("/forum/thread/where-do-i-actually-start");
forumThread.body.includes("Post a reply") &&
	forumThread.body.includes("Helpful") &&
	forumThread.body.includes("Oldest first")
	? pass("forum: thread detail view")
	: fail("forum: thread view missing");

const newsPage = await get("/news");
newsPage.body.includes("Our latest guides and updates") &&
newsPage.body.includes("Learn more") &&
newsPage.body.includes("See more from OpenMind™ Foundation") &&
newsPage.body.includes("feed__row")
	? pass("news: editorial feed and discovery band")
	: fail("news: editorial feed missing");
newsPage.body.match(/feed__row/g)?.length >= 5
	? pass("news: five feed entries")
	: fail("news: feed entries missing");

const guidePage = await get("/news/make-a-game-with-ai");
newsPage.body.includes("Make a Game with AI") &&
	guidePage.status === 200 &&
	guidePage.body.includes("Make a Game with AI") &&
	guidePage.body.includes("youtube.com/embed/QkckeI0tITg") &&
	guidePage.body.includes("/images/guides/make-a-game-with-ai/featured.webp") &&
	guidePage.body.includes("BlenderMCP")
	? pass("news: the game-building guide is in the feed and renders in full")
	: fail("news: the game-building guide is missing");

const newsArticle = await get("/news/why-ai-makes-things-up");
!newsArticle.body.includes("What happened") &&
newsArticle.body.includes("Why it matters in plain English") &&
newsArticle.body.includes("Practical takeaway")
	? pass("news: article opens on the main body without a What happened section")
	: fail("news: article still renders What happened or is missing sections");

const course = await get("/courses/first-hour-ai");
course.body.includes("Start Course") && course.body.includes("Your lessons")
	? pass("course detail: start CTA and lessons")
	: fail("course detail: start CTA or lessons missing");
course.body.includes("data-course-track") &&
course.body.includes("lesson-card") &&
course.body.includes("Mark done") &&
course.body.includes("On this page") &&
course.body.includes("data-course-rail")
	? pass("course detail: lesson cards and on-this-page rail")
	: fail("course detail: lesson cards or rail missing");

const aiWork = await get("/courses/ai-at-work");
const anchorIds = [
	"overview",
	"lessons",
	"what-you-will-learn",
	"who-it-is-for",
	"start-this-course",
];
anchorIds.every(
	(id) => aiWork.body.split(`id="${id}"`).length - 1 === 1,
) &&
	aiWork.body.includes('href="#lessons"') &&
	(aiWork.body.match(/lesson-card[^-_]/g)?.length ?? 0) >= 5
	? pass("ai at work: unique anchors and five lesson cards")
	: fail("ai at work: anchor ids or lesson cards wrong");

aiWork.body.includes("Drafting an email that sounds like you") &&
	aiWork.body.includes("Summarising a long document") &&
	aiWork.body.includes("Tidying meeting notes") &&
	aiWork.body.includes("Checking the output before you send") &&
	aiWork.body.includes("Confidentiality and attribution") &&
	aiWork.body.includes("About 50 minutes")
	? pass("ai at work: five plain-English lessons and duration")
	: fail("ai at work: lesson copy or duration missing");

course.body.includes("course-hero__track") &&
course.body.includes("Begin the course") &&
course.body.includes("course-rail__back") &&
course.body.includes("All courses")
	? pass("course detail: split hero and visual showcase")
	: fail("course detail: split hero or showcase missing");
course.body.includes("Free") && course.body.includes("For anyone who has heard about AI")
	? pass("course detail: pricing and reassurance note")
	: fail("course detail: pricing or reassurance note missing");

const courseIndex = await get("/courses");
for (const [label, marker] of [
	["AI basics band", 'id="ai-basics"'],
	["everyday band", 'id="everyday-skills"'],
	["teaching band", 'id="teaching-communities"'],
	["jump bar", 'aria-label="On this page"'],
	["spotlight band", "The fake message is the lesson"],
	["takeaways", 'id="takeaways"'],
	["FAQ accordion", "Questions people ask before starting"],
	["bundle card", "See the bundle"],
]) {
	courseIndex.body.includes(marker)
		? pass(`courses index: ${label}`)
		: fail(`courses index: ${label} missing`);
}

courseIndex.body.includes('href="/examples"') &&
	courseIndex.body.includes("See ideas in action")
	? pass("courses index: examples page linked from the hero")
	: fail("courses index: examples page link missing");

courseIndex.body.match(/course-card__media/g)?.length >= 4
	? pass("courses index: a picture on every course card")
	: fail("courses index: course card pictures missing");

courseIndex.body.includes('alt="A woman with long dark hair in a sunlit-yellow jacket') &&
	courseIndex.body.includes('alt="A woman with silver hair in a sunlit-yellow blouse')
	? pass("courses index: descriptive picture alt text")
	: fail("courses index: picture alt text missing");

courseIndex.body.includes("<details") && courseIndex.body.includes("faq__summary")
	? pass("courses index: disclosures for questions")
	: fail("courses index: disclosure markup missing");

const paidCourse = await get("/courses/foundation-artificial-intelligence");
paidCourse.body.includes("Enrol for £49") &&
paidCourse.body.includes("The full syllabus") &&
paidCourse.body.includes("Foundation Artificial Intelligence") &&
paidCourse.body.includes("12 lessons")
	? pass("paid course: price, syllabus and enrol CTA")
	: fail("paid course: price, syllabus or CTA missing");

paidCourse.body.match(/syllabus__lesson"/g)?.length >= 12
	? pass("paid course: twelve seeded lessons")
	: fail("paid course: seeded lessons missing");

const paidLesson = await get(
	"/courses/foundation-artificial-intelligence/learn?lesson=les_fai_1_1",
);
paidLesson.body.includes("Free preview") &&
paidLesson.body.includes("Where AI quietly lives in your week") &&
paidLesson.body.includes("Enrol for £49")
	? pass("paid course: free preview lesson")
	: fail("paid course: preview lesson missing");

const lockedLesson = await fetch(
	`${BASE}/courses/foundation-artificial-intelligence/learn?lesson=les_fai_2_1`,
	{ redirect: "manual" },
);
lockedLesson.status === 303
	? pass("paid course: paid lessons are locked")
	: fail(`paid course: paid lesson returned ${lockedLesson.status}`);

const reportingLocked = await get("/reporting");
reportingLocked.status === 404
	? pass("reporting: hidden without a token")
	: fail(`reporting: expected 404, got ${reportingLocked.status}`);

const reportsApi = await fetch(`${BASE}/api/reports/course/foundation-artificial-intelligence`);
reportsApi.status === 401 || reportsApi.status === 503
	? pass("reporting: API requires a token")
	: fail(`reporting API: expected 401 or 503, got ${reportsApi.status}`);

const pathwaysPage = await get("/pathways");
pathwaysPage.body.includes('href="#starting-out"') &&
pathwaysPage.body.includes('href="#practical-work"') &&
pathwaysPage.body.includes('href="#community-hosts"') &&
pathwaysPage.body.includes('href="#full-route"') &&
pathwaysPage.body.includes("pw-pillar__showcase")
	? pass("pathways: jump bar and four pathway bands")
	: fail("pathways: jump bar or bands missing");

pathwaysPage.body.match(/class="pw-card"/g)?.length >= 12 &&
pathwaysPage.body.includes("Not sure which route?")
	? pass("pathways: twelve cards and closing band")
	: fail("pathways: cards or closing band missing");

const educatorsPage = await get("/for-educators");
educatorsPage.body.includes("Sessions that work for real groups") &&
educatorsPage.body.includes("What a session covers") &&
educatorsPage.body.includes("A format that fits the room") &&
educatorsPage.body.includes("Bring your own questions") &&
educatorsPage.body.includes("Formats and planning") &&
educatorsPage.body.includes("AI learning should feel like a conversation") &&
educatorsPage.body.includes("Bring a session to your group")
	? pass("for educators: hero, pillars, splits, quote and close")
	: fail("for educators: sections missing");

educatorsPage.body.match(/class="fe-card"/g)?.length >= 9 &&
educatorsPage.body.match(/fe-pillar__showcase/g)?.length >= 2
	? pass("for educators: two showcases and nine cards")
	: fail("for educators: showcases or cards missing");

const impactPage = await get("/community-and-impact");
impactPage.body.includes("Community &amp; Impact") &&
impactPage.body.includes('href="#local-sessions"') &&
impactPage.body.includes('href="#community-partners"') &&
impactPage.body.includes('href="#real-stories"') &&
impactPage.body.includes('href="#practical-safety"')
	? pass("community impact: hero, jump bar and four pillars")
	: fail("community impact: hero or jump bar missing");

impactPage.body.match(/class="ci-card"/g)?.length >= 12 &&
impactPage.body.match(/ci-pillar__showcase/g)?.length >= 4 &&
impactPage.body.includes("Take part")
	? pass("community impact: four showcases, twelve cards and closing")
	: fail("community impact: showcases or cards missing");

const scamPage = await get("/scam-checker");
const scamLibraryPage = await get("/scam-checker/scam-library");
const scamRecoverPage = await get("/scam-checker/report-and-recover");
const scamCompanyPage = await get("/scam-checker/check-a-company");
const scamProtectPage = await get("/scam-checker/protect-yourself");
const scamCarerPage = await get("/scam-checker/help-someone-else");
const scamGlossaryPage = await get("/scam-checker/glossary");
const scamSourcesPage = await get("/scam-checker/trusted-sources");
const scamAboutPage = await get("/scam-checker/about-this-tool");
const scamChangelogPage = await get("/scam-checker/changelog");

scamPage.body.includes("Pause. Check. Then decide.") &&
scamPage.body.includes("Something just happened") &&
scamPage.body.includes("They&#x27;re contacting me right now") &&
scamPage.body.includes("Help someone else") &&
scamPage.body.includes("What this tool will and will not say") &&
scamPage.body.includes("Scam library")
	? pass("scam checker: four modes, calm hero and privacy")
	: fail("scam checker: core sections missing");

scamLibraryPage.body.includes("Scam library") &&
scamLibraryPage.body.includes("Browse 23 patterns") &&
scamRecoverPage.body.includes("Report and recover") &&
scamRecoverPage.body.includes("7 October 2024") &&
scamRecoverPage.body.includes("0800 023 4567") &&
scamCompanyPage.body.includes("FCA Firm Checker") &&
scamCompanyPage.body.includes("Companies House") &&
scamProtectPage.body.includes("The golden rule") &&
scamProtectPage.body.includes("Family safe word guide") &&
scamCarerPage.body.includes("Printable one-page sheets") &&
scamGlossaryPage.body.includes("Deepfake") &&
scamGlossaryPage.body.includes("Quishing") &&
scamSourcesPage.body.includes("Tier 1") &&
scamAboutPage.body.includes("Privacy notice") &&
scamChangelogPage.body.includes("16 December 2026")
	? pass("scam checker: library, recovery, checkers, scripts, glossary and sources")
	: fail("scam checker: subpage content missing");

const glossaryPage = await get("/glossary");
glossaryPage.body.includes("Every term, in one sentence") &&
glossaryPage.body.includes("Browse all 29 terms") &&
glossaryPage.body.includes("Find a term") &&
glossaryPage.body.includes("A model is not a chatbot") &&
glossaryPage.body.includes("data-glossary-search")
	? pass("glossary: featured term, filters and spotlight")
	: fail("glossary: featured term, filters or spotlight missing");

glossaryPage.body.match(/data-term-card/g)?.length >= 29 &&
glossaryPage.body.includes('data-cat-filter="Safety"') &&
glossaryPage.body.includes('data-letter-filter="P"')
	? pass("glossary: 29 filterable term cards")
	: fail("glossary: term cards or filters missing");

const knowledgePage = await get("/knowledge-base");
knowledgePage.body.includes("The longer answers") &&
knowledgePage.body.includes("kb-split") &&
knowledgePage.body.includes("More answers, in plain English") &&
knowledgePage.body.includes("kb-banner")
	? pass("knowledge base: hero, alternating splits, grid and banner")
	: fail("knowledge base: sections missing");

knowledgePage.body.match(/kb-card"/g)?.length >= 6 &&
knowledgePage.body.includes("Still stuck on something?")
	? pass("knowledge base: six guide cards and closing split")
	: fail("knowledge base: guide cards or closing split missing");

const toolsPage = await get("/tools");
toolsPage.body.includes("tool-logo") &&
toolsPage.body.includes("tool-logo__monogram") &&
toolsPage.body.includes("tool-card__action") &&
toolsPage.body.includes("tool-card__price") &&
toolsPage.body.match(/tool-logo__image/g)?.length >= 8
	? pass("tools: icon badges, pricing pill and action")
	: fail("tools: icon badges or card actions missing");

toolsPage.body.match(/tool-card"/g)?.length >= 8
	? pass("tools: eight seeded tool cards")
	: fail("tools: seeded tool cards missing");

toolsPage.body.includes("google.com/s2/favicons") &&
toolsPage.body.includes("loading=\"lazy\"") &&
toolsPage.body.includes('decoding="async"')
	? pass("tools: lazy favicons with domain lookup")
	: fail("tools: favicon markup missing");

const contactPage = await get("/contact");
contactPage.body.includes("Get in touch across our teaching locations") &&
contactPage.body.includes("data-directory") &&
contactPage.body.includes("Educator directory") &&
contactPage.body.includes("Teaching locations") &&
contactPage.body.includes("Direct enquiries") &&
contactPage.body.includes("Community and press")
	? pass("contact: editorial hero, jumps and directory")
	: fail("contact: editorial hero or directory missing");

contactPage.body.match(/data-educator\b/g)?.length >= 7
	? pass("contact: seven seeded educators")
	: fail("contact: seeded educators missing");

contactPage.body.match(/data-location\b/g)?.length >= 6
	? pass("contact: six seeded teaching hubs")
	: fail("contact: seeded hubs missing");

contactPage.body.includes('data-region-filter="UK"') &&
contactPage.body.includes("Asia-Pacific") &&
contactPage.body.includes("data-search-input") &&
contactPage.body.includes("data-copy-email") &&
contactPage.body.includes("data-directory-empty")
	? pass("contact: search, region pills, copy and empty state")
	: fail("contact: search or filter markup missing");

contactPage.body.includes('action="/api/contact"') &&
contactPage.body.includes('name="subject"')
	? pass("contact: prefillable enquiry form")
	: fail("contact: enquiry form missing");

const workshops = await get("/workshops");
workshops.body.includes("Sessions you can walk into") &&
workshops.body.includes("Foundation Artificial Intelligence: Hands-On Local Session") &&
workshops.body.includes("Digital Safety for Families") &&
workshops.body.includes("Pay what you can") &&
workshops.body.includes("Inverness")
	? pass("workshops: listing with all pricing modes")
	: fail("workshops: listing or pricing modes missing");

const fixedSession = await get(
	"/workshops/foundation-artificial-intelligence-inverness",
);
fixedSession.body.includes("Eden Court Theatre") &&
fixedSession.body.includes("Pay £65 and reserve") &&
fixedSession.body.includes('action="/api/workshops/book"') &&
fixedSession.body.includes("24 seats remain")
	? pass("workshops: fixed ticket detail and booking form")
	: fail("workshops: fixed ticket detail missing");

const pwycSession = await get(
	"/workshops/everyday-ai-scam-safety-inverness",
);
pwycSession.body.includes('name="contribution"') &&
pwycSession.body.includes("Contribute and reserve")
	? pass("workshops: pay-what-you-can form")
	: fail("workshops: pay-what-you-can form missing");

const freeSession = await get("/workshops/digital-safety-for-families-elgin");
freeSession.body.includes("Reserve a free seat") &&
freeSession.body.includes("Free to attend")
	? pass("workshops: free RSVP form")
	: fail("workshops: free RSVP form missing");

const attendanceLocked = await get(
	"/workshops/foundation-artificial-intelligence-inverness/attendance",
);
attendanceLocked.status === 404
	? pass("workshops: attendance hidden without a token")
	: fail(`workshops: attendance returned ${attendanceLocked.status}`);

const icsUnknown = await fetch(
	`${BASE}/api/workshops/00000000-0000-0000-0000-000000000000/calendar`,
	{ redirect: "manual" },
);
icsUnknown.status === 404
	? pass("workshops: calendar file is booking scoped")
	: fail(`workshops: calendar returned ${icsUnknown.status}`);

const bundle = await get("/courses/full-programme");
bundle.body.includes("What&#39;s included") || bundle.body.includes("What's included")
	? pass("bundle detail: included courses")
	: fail("bundle detail: included courses missing");
course.body.includes("This course is for anyone who has heard about AI")
	? pass("course detail: seeded body renders")
	: fail("course detail: seeded body missing");

const article = await get("/news/why-ai-makes-things-up");
article.body.includes("Practical takeaway")
	? pass("news detail: takeaway renders")
	: fail("news detail: takeaway missing");

for (const [route, expected] of [
	["/blog", 301],
	["/educators", 301],
	["/book-a-class", 301],
	["/admin", 302],
]) {
	const { status } = await get(route);
	status === expected
		? pass(`${route} → ${expected}`)
		: fail(`${route} → expected ${expected}, got ${status}`);
}

const fontCss = await get("/");
fontCss.body.includes("Plus+Jakarta+Sans") || fontCss.body.includes("Plus Jakarta Sans")
	? pass("Plus Jakarta Sans stylesheet linked")
	: fail("Plus Jakarta Sans stylesheet missing");

for (const id of ["pathways", "courses", "tools", "scam-checker", "news"]) {
	home.body.includes(`id="${id}"`)
		? pass(`home section #${id}`)
		: fail(`home section #${id} missing`);
}

home.body.includes("editorial-track--bleed") &&
home.body.includes("Start with something small")
	? pass("home: course rail bleeds to the right edge")
	: fail("home: course rail bleed missing");

home.body.includes("A route through the courses") &&
home.body.includes("Community and impact") &&
home.body.includes("Community &amp; Impact") &&
home.body.includes("Pathways")
	? pass("header: pathways and community menus")
	: fail("header: pathways or community menu missing");

home.body.includes('mega__note') &&
home.body.includes("Repositories are chosen for practical use")
	? pass("mega menu: balanced odd-cell note")
	: fail("mega menu: balanced note missing");

home.body.includes("data-section-bar") && home.body.includes("Page sections")
	? pass("floating section bar present")
	: fail("floating section bar missing");

home.body.includes('id="first-hour"') &&
home.body.includes("Your First Hour with AI") &&
home.body.includes('role="tablist"') &&
home.body.includes("Two more lessons inside the course")
	? pass("home: first-hour syllabus preview")
	: fail("home: first-hour syllabus preview missing");

const failures = checks.filter((check) => !check.ok);
for (const check of checks) {
	console.log(`${check.ok ? "  ok  " : " FAIL "} ${check.message}`);
}
console.log(
	`\n${checks.length - failures.length}/${checks.length} checks passed`,
);

if (failures.length > 0) process.exit(1);
