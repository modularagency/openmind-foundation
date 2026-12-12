/**
 * A deliberately small Markdown renderer for lesson bodies. It covers the
 * subset editors actually use (headings, paragraphs, lists, quotes, code and
 * inline emphasis) and escapes everything else, so lesson content can never
 * inject markup.
 */

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function inline(value: string): string {
	let text = escapeHtml(value);

	text = text.replace(/`([^`]+)`/g, "<code>$1</code>");

	text = text.replace(
		/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,
		(_match, label: string, href: string) => {
			const external = href.startsWith("http");
			const attributes = external
				? ' target="_blank" rel="noopener noreferrer"'
				: "";
			return `<a href="${href}"${attributes}>${label}</a>`;
		},
	);

	text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
	text = text.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");

	return text;
}

export function renderMarkdown(markdown: string): string {
	const lines = markdown.replace(/\r\n/g, "\n").split("\n");
	const html: string[] = [];
	let paragraph: string[] = [];
	let list: { type: "ul" | "ol"; items: string[] } | null = null;
	let quote: string[] = [];
	let code: string[] | null = null;

	const flushParagraph = () => {
		if (paragraph.length === 0) return;
		html.push(`<p>${inline(paragraph.join(" "))}</p>`);
		paragraph = [];
	};

	const flushList = () => {
		if (!list) return;
		html.push(
			`<${list.type}>${list.items
				.map((item) => `<li>${inline(item)}</li>`)
				.join("")}</${list.type}>`,
		);
		list = null;
	};

	const flushQuote = () => {
		if (quote.length === 0) return;
		html.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
		quote = [];
	};

	for (const rawLine of lines) {
		const line = rawLine.trimEnd();

		if (code) {
			if (line.startsWith("```")) {
				html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
				code = null;
			} else {
				code.push(rawLine);
			}
			continue;
		}

		if (line.startsWith("```")) {
			flushParagraph();
			flushList();
			flushQuote();
			code = [];
			continue;
		}

		if (line.trim() === "") {
			flushParagraph();
			flushList();
			flushQuote();
			continue;
		}

		const heading = /^(#{1,4})\s+(.*)$/.exec(line);
		if (heading) {
			flushParagraph();
			flushList();
			flushQuote();
			const depth = heading[1].length;
			const level = depth === 1 ? 2 : depth === 2 ? 2 : Math.min(depth, 4);
			html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
			continue;
		}

		if (/^>\s?/.test(line)) {
			flushParagraph();
			flushList();
			quote.push(line.replace(/^>\s?/, ""));
			continue;
		}

		const ordered = /^\d+\.\s+(.*)$/.exec(line);
		if (ordered) {
			flushParagraph();
			flushQuote();
			if (!list || list.type !== "ol") {
				flushList();
				list = { type: "ol", items: [] };
			}
			list.items.push(ordered[1]);
			continue;
		}

		const unordered = /^[-*]\s+(.*)$/.exec(line);
		if (unordered) {
			flushParagraph();
			flushQuote();
			if (!list || list.type !== "ul") {
				flushList();
				list = { type: "ul", items: [] };
			}
			list.items.push(unordered[1]);
			continue;
		}

		flushList();
		flushQuote();
		paragraph.push(line.trim());
	}

	if (code) {
		html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
	}
	flushParagraph();
	flushList();
	flushQuote();

	return html.join("\n");
}
