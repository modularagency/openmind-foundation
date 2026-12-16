/**
 * Link and number QA for the Scam Checker.
 * Reads contact and source registries, checks URLs resolve, and verifies any
 * literal tel: links in Scam Checker components exist in the contacts registry.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const contactsFile = fs.readFileSync(path.join(root, "src/data/scams/contacts.ts"), "utf8");
const sourcesFile = fs.readFileSync(path.join(root, "src/data/scams/sources.ts"), "utf8");
const urls = new Set();
for (const file of [contactsFile, sourcesFile]) {
	for (const match of file.matchAll(/https:\/\/[^"'\s]+/g)) {
		urls.add(match[0].replace(/[),.;]+$/, ""));
	}
}

const phones = new Set();
for (const match of contactsFile.matchAll(/phone:\s*"([^"]+)"/g)) {
	phones.add(match[1].replace(/[^\d+]/g, ""));
}

function walk(dir, out = []) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full, out);
		else if (/\.(astro|tsx|ts)$/.test(entry.name)) out.push(full);
	}
	return out;
}

const badTel = [];
for (const file of [
	...walk(path.join(root, "src/pages/scam-checker")),
	path.join(root, "src/pages/scam-checker.astro"),
	...walk(path.join(root, "src/components/scam")),
]) {
	if (!fs.existsSync(file)) continue;
	const text = fs.readFileSync(file, "utf8");
	for (const match of text.matchAll(/tel:([0-9+]+)/g)) {
		const number = match[1].replace(/[^\d+]/g, "");
		if (!phones.has(number)) badTel.push({ file: path.relative(root, file), number });
	}
	for (const match of text.matchAll(/>([0-9][0-9 ]{6,}[0-9])</g)) {
		const number = match[1].replace(/[^\d+]/g, "");
		if (number.length >= 7 && !phones.has(number)) badTel.push({ file: path.relative(root, file), number });
	}
}

const results = [];
for (const url of [...urls].sort()) {
	let status = 0;
	for (let attempt = 0; attempt < 2 && status === 0; attempt += 1) {
		try {
			const out = execFileSync(
				"curl",
				["-s", "-o", "/dev/null", "-L", "-w", "%{http_code}", "--max-time", "25", "-A", "Mozilla/5.0 (compatible; OpenMindScamQA/1.0)", url],
				{ encoding: "utf8" },
			);
			status = Number(out.trim()) || 0;
		} catch {
			status = 0;
		}
	}
	results.push({ url, status, ok: status > 0 && (status < 400 || status === 403 || status === 405 || status === 429) });
}

const failed = results.filter((item) => !item.ok);
console.log(`Checked ${urls.size} URLs and ${phones.size} registry phone numbers.`);
for (const item of results.filter((r) => r.status >= 400 || r.status === 0)) {
	console.log(`${item.ok ? "WARN" : "FAIL"} ${item.status} ${item.url}`);
}
if (badTel.length > 0) {
	console.log("FAIL tel numbers not in contacts registry:");
	for (const item of badTel) console.log(`  ${item.file}: ${item.number}`);
}
if (failed.length > 0 || badTel.length > 0) process.exitCode = 1;
