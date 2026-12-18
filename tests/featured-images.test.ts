import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
	auditHeroPrompts,
	auditSeedImages,
	heroTemplateMarkers,
} from "../scripts/check-featured-images.mjs";

const tempDirs: string[] = [];

function tmpDir(): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "openmind-images-"));
	tempDirs.push(dir);
	return dir;
}

afterEach(() => {
	for (const dir of tempDirs.splice(0)) {
		fs.rmSync(dir, { recursive: true, force: true });
	}
});

describe("featured image uniqueness guard", () => {
	it("flags a reused image src and a byte-identical file across articles", () => {
		const publicDir = tmpDir();
		fs.mkdirSync(path.join(publicDir, "media/news"), { recursive: true });
		const bytes = Buffer.from("same-image-bytes");
		fs.writeFileSync(path.join(publicDir, "media/news/one.webp"), bytes);
		fs.writeFileSync(path.join(publicDir, "media/news/two.webp"), bytes);
		const seed = {
			content: {
				news_posts: [
					{
						slug: "first",
						status: "published",
						data: {
							featured_image: { src: "/media/news/one.webp" },
						},
					},
					{
						slug: "second",
						status: "published",
						data: {
							featured_image: { src: "/media/news/two.webp" },
						},
					},
					{
						slug: "third",
						status: "published",
						data: {
							featured_image: { src: "/media/news/one.webp" },
						},
					},
				],
			},
		};
		const result = auditSeedImages({ seed, publicDir });
		const codes = result.failures.map((failure) => failure.code);
		expect(codes).toContain("duplicate-image-hash");
		expect(codes).toContain("shared-image-src");
	});

	it("passes when articles use distinct local files", () => {
		const publicDir = tmpDir();
		fs.mkdirSync(path.join(publicDir, "media/news"), { recursive: true });
		fs.writeFileSync(path.join(publicDir, "media/news/a.webp"), "image-a");
		fs.writeFileSync(path.join(publicDir, "media/news/b.webp"), "image-b");
		const seed = {
			content: {
				news_posts: [
					{ slug: "a", status: "published", data: { featured_image: { src: "/media/news/a.webp" } } },
					{ slug: "b", status: "published", data: { featured_image: { src: "/media/news/b.webp" } } },
				],
			},
		};
		const result = auditSeedImages({ seed, publicDir });
		expect(result.failures).toHaveLength(0);
	});

	it("fails published articles with missing image files", () => {
		const publicDir = tmpDir();
		const seed = {
			content: {
				news_posts: [
					{ slug: "a", status: "published", data: { featured_image: { src: "/media/news/missing.webp" } } },
				],
			},
		};
		const result = auditSeedImages({ seed, publicDir });
		expect(result.failures.map((failure) => failure.code)).toContain("missing-image");
	});

	it("flags repeated hero subject/wardrobe/table templates", () => {
		const entries = [
			{
				slug: "voice-cloning-scams",
				slot: "hero",
				prompt:
					"An older woman in a grey wool cardigan sits at a wooden hall table with a ceramic mug. She sits left of centre, the right third plain painted wall. Soft north-facing window light.",
			},
			{
				slug: "ai-accessibility-tools",
				slot: "hero",
				prompt:
					"An older woman in a grey wool cardigan sits at a wooden kitchen table with a ceramic mug. She sits left of centre, the right third plain painted wall. Soft north-facing window light.",
			},
		];
		const result = auditHeroPrompts(entries);
		expect(result.failures.map((failure) => failure.code)).toContain("hero-template-repeat");
		expect(heroTemplateMarkers(entries[0].prompt)).toContain("older-woman");
	});

	it("passes distinctly framed hero scenes", () => {
		const entries = [
			{
				slug: "voice-cloning-scams",
				slot: "hero",
				prompt:
					"Close detail shot of an older hand lifting a dark landline receiver from its cradle on a polished oak sideboard beside a cream envelope and teapot, rain-streaked window behind.",
			},
			{
				slug: "ai-accessibility-tools",
				slot: "hero",
				prompt:
					"Over-the-shoulder medium shot of a younger woman in a sage shirt and an older man in a navy wool jumper on a cream sofa sharing a tablet with caption bars, bright window behind.",
			},
		];
		const result = auditHeroPrompts(entries);
		expect(result.failures).toHaveLength(0);
	});
});
