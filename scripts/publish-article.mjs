#!/usr/bin/env node
/**
 * publish-article.mjs — one-command article publish chain (zero dependencies, Node 18+).
 *
 * Usage:
 *   node scripts/publish-article.mjs <slug> [options]
 *   node scripts/publish-article.mjs --slug <slug> [options]
 *
 * Steps:
 *   1. Lint the target entry (`audit-articles.mjs --slug`). Stop on any FAIL/error.
 *   2. Validate the seed (`npm run seed:validate`). Stop on error.
 *   3. Upsert the entry into remote D1 (by default), overwriting an existing slug.
 *      Updates the _emdash_seo description when the row overrides it, and syncs the
 *      live_revision_id revision so admin/history match.
 *   4. Deploy (`npm run deploy`).
 *   5. Verify the live URL (cache-busting query) serves the new title/body.
 *
 * Options:
 *   --dry-run       Run lint + validate, print planned DB/deploy actions, change nothing.
 *   --skip-lint     Skip step 1 (not recommended).
 *   --skip-validate Skip step 2 (not recommended).
 *   --no-remote     Do not touch remote D1.
 *   --no-deploy     Do not run `npm run deploy`.
 *   --no-verify     Do not verify the live URL.
 *   --url=<url>     Override the live URL to verify.
 *   --local         Also upsert the local EmDash database (`data.db`).
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";

// ---------------------------------------------------------------- args

function parseArgs(argv) {
  const out = {
    slug: null,
    dryRun: false,
    skipLint: false,
    skipValidate: false,
    noRemote: false,
    noDeploy: false,
    noVerify: false,
    local: false,
    url: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--dry-run") out.dryRun = true;
    else if (a === "--skip-lint") out.skipLint = true;
    else if (a === "--skip-validate") out.skipValidate = true;
    else if (a === "--no-remote") out.noRemote = true;
    else if (a === "--no-deploy") out.noDeploy = true;
    else if (a === "--no-verify") out.noVerify = true;
    else if (a === "--local") out.local = true;
    else if (a === "--slug") {
      out.slug = argv[i + 1];
      i += 1;
    } else if (a.startsWith("--slug=")) out.slug = a.slice("--slug=".length);
    else if (a.startsWith("--url=")) out.url = a.slice("--url=".length);
    else if (a === "--help" || a === "-h") out.help = true;
    else if (!a.startsWith("-") && !out.slug) out.slug = a;
    else {
      console.error(`publish-article: unknown option ${a}`);
      process.exit(2);
    }
  }
  return out;
}

// ---------------------------------------------------------------- helpers

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    stdio: opts.capture ? ["ignore", "pipe", "pipe"] : "inherit",
    encoding: "utf8",
    cwd: process.cwd(),
    env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
  });
  if (res.error) throw res.error;
  return res;
}

function readWranglerConfig() {
  const file = "wrangler.jsonc";
  if (!fs.existsSync(file)) return { dbName: null, domain: null };
  const raw = fs.readFileSync(file, "utf8");
  const dbName = (raw.match(/"database_name"\s*:\s*"([^"]+)"/) || [])[1] ?? null;
  const domain = (raw.match(/"pattern"\s*:\s*"([^"]+)"/) || [])[1] ?? null;
  return { dbName, domain };
}

function sqlStr(value) {
  return "'" + String(value).replace(/'/g, "''") + "'";
}

function sqlVal(value) {
  return typeof value === "number" ? String(value) : sqlStr(value);
}

function ulid() {
  const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  let time = Date.now();
  let ts = "";
  for (let i = 0; i < 10; i += 1) {
    ts = ALPHABET[time % 32] + ts;
    time = Math.floor(time / 32);
  }
  let rand = "";
  for (let i = 0; i < 16; i += 1) rand += ALPHABET[Math.floor(Math.random() * 32)];
  return ts + rand;
}

function d1Query(dbName, sql) {
  const res = run("npx", ["wrangler", "d1", "execute", dbName, "--remote", "--json", "--command", sql], {
    capture: true,
  });
  if (res.status !== 0) {
    throw new Error((res.stderr || res.stdout || "wrangler d1 query failed").trim());
  }
  let out = (res.stdout || "").trim();
  const start = out.indexOf("[");
  if (start > 0) out = out.slice(start);
  const parsed = JSON.parse(out);
  return parsed[0]?.results ?? [];
}

function d1ExecuteFile(dbName, sql, remote = true) {
  const file = path.join(os.tmpdir(), `publish-article-${process.pid}-${Date.now()}.sql`);
  fs.writeFileSync(file, sql);
  try {
    const res = run("npx", ["wrangler", "d1", "execute", dbName, remote ? "--remote" : "--local", "--file", file]);
    if (res.status !== 0) throw new Error("wrangler d1 execute failed");
    return res;
  } finally {
    try {
      fs.unlinkSync(file);
    } catch {
      /* ignore */
    }
  }
}

function seedColumns(entry) {
  const d = entry.data ?? entry;
  const cols = {};
  if (typeof d.title === "string") cols.title = d.title;
  if (typeof d.standfirst === "string") cols.standfirst = d.standfirst;
  if (d.featured_image !== undefined) {
    cols.featured_image =
      typeof d.featured_image === "string" ? d.featured_image : JSON.stringify(d.featured_image);
  }
  if (d.topic !== undefined) cols.topic = d.topic;
  if (d.keywords !== undefined) {
    cols.keywords = Array.isArray(d.keywords) ? d.keywords.join(", ") : String(d.keywords);
  }
  if (d.read_time !== undefined) cols.read_time = d.read_time;
  if (Array.isArray(d.body)) cols.body = JSON.stringify(d.body);
  if (typeof d.what_happened === "string") cols.what_happened = d.what_happened;
  if (typeof d.why_it_matters === "string") cols.why_it_matters = d.why_it_matters;
  if (typeof d.practical_takeaway === "string") cols.practical_takeaway = d.practical_takeaway;
  if (d.featured !== undefined) cols.featured = d.featured ? 1 : 0;
  return cols;
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function verifyLive(url, entry, title) {
  let last = "no response";
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { "cache-control": "no-cache" } });
      if (!res.ok) {
        last = `HTTP ${res.status}`;
      } else {
        const html = decodeEntities(await res.text());
        const hasTitle = title ? html.includes(title) : true;
        const d = entry.data ?? entry;
        const h2 = Array.isArray(d.body)
          ? d.body
              .filter((b) => b && b.style === "h2")
              .map((b) => (b.children || []).map((c) => c.text || "").join(""))
              .find(Boolean)
          : null;
        const hasHeading = h2 ? html.includes(h2) : true;
        if (hasTitle && hasHeading) return { ok: true, url, attempt };
        last = `served HTML missing ${!hasTitle ? "title" : "heading"}`;
      }
    } catch (error) {
      last = error.message || String(error);
    }
    if (attempt < 4) await sleep(2500);
  }
  return { ok: false, url, error: last };
}

// ---------------------------------------------------------------- main

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.slug) {
    console.log(
      "Usage: node scripts/publish-article.mjs <slug> [--dry-run] [--no-remote] [--no-deploy]\n" +
        "       [--no-verify] [--local] [--url=<url>]",
    );
    process.exit(args.help ? 0 : 2);
  }

  const slug = args.slug;
  const seedPath = "seed/seed.json";
  if (!fs.existsSync(seedPath)) {
    console.error("publish-article: seed/seed.json not found");
    process.exit(1);
  }
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
  const entries = seed?.content?.news_posts ?? [];
  const entry = entries.find((e) => (e.slug ?? e.id) === slug);
  if (!entry) {
    console.error(`publish-article: "${slug}" not found in ${seedPath} content.news_posts`);
    process.exit(1);
  }
  const data = entry.data ?? entry;
  const title = typeof data.title === "string" ? data.title : "";
  const standfirst = typeof data.standfirst === "string" ? data.standfirst : "";
  if (title.length > 60) {
    console.error(`publish-article: title is ${title.length} chars (>60) — fix before publishing`);
    process.exit(1);
  }
  if (standfirst.length > 160) {
    console.error(`publish-article: standfirst is ${standfirst.length} chars (>160) — fix before publishing`);
    process.exit(1);
  }

  console.log(`\n=== publish:article ${slug} ===\n`);

  // 1. lint
  if (!args.skipLint) {
    console.log("• linting article…");
    const res = run("node", ["scripts/audit-articles.mjs", seedPath, "--slug", slug]);
    if (res.status !== 0) {
      console.error("\npublishing aborted: lint failed (fix FAILs above first).");
      process.exit(1);
    }
  } else {
    console.log("• lint skipped (--skip-lint)");
  }

  // 2. validate
  if (!args.skipValidate) {
    console.log("\n• validating seed…");
    const res = run("npm", ["run", "seed:validate"]);
    if (res.status !== 0) {
      console.error("\npublishing aborted: seed validation failed.");
      process.exit(1);
    }
  } else {
    console.log("• seed validation skipped (--skip-validate)");
  }

  const cfg = readWranglerConfig();
  const plan = [];
  if (!args.noRemote) {
    if (!cfg.dbName) {
      console.error("\npublishing aborted: no database_name found in wrangler.jsonc");
      process.exit(1);
    }
    plan.push(`upsert "${slug}" into remote D1 "${cfg.dbName}"`);
  }
  if (args.local) plan.push(`upsert "${slug}" into local data.db (--on-conflict=update)`);
  if (!args.noDeploy) plan.push("run npm run deploy");
  if (!args.noVerify) plan.push(`verify live URL https://${cfg.domain ?? "localhost"}/news/${slug}`);

  if (args.dryRun) {
    console.log("\n--- dry run: planned steps ---");
    for (const p of plan) console.log(`  • ${p}`);
    console.log("\ndry run complete — nothing was changed.");
    process.exit(0);
  }

  // 3. remote D1 upsert
  let remoteStatus = "skipped";
  if (!args.noRemote) {
    console.log(`\n• upserting "${slug}" into remote D1 "${cfg.dbName}"…`);
    const rows = d1Query(
      cfg.dbName,
      `SELECT id, live_revision_id FROM ec_news_posts WHERE slug=${sqlStr(slug)};`,
    );
    const cols = seedColumns(entry);
    const now = new Date().toISOString();
    let sql = "";

    if (rows.length > 0) {
      const row = rows[0];
      const setters = Object.entries(cols).map(([col, val]) => `"${col}" = ${sqlVal(val)}`);
      setters.push(`updated_at = ${sqlStr(now)}`);
      sql += `UPDATE ec_news_posts SET ${setters.join(", ")} WHERE id = ${sqlStr(row.id)};\n`;

      // keep the SEO override in step with the new standfirst
      const seoRows = d1Query(
        cfg.dbName,
        `SELECT seo_description FROM _emdash_seo WHERE collection='news_posts' AND content_id=${sqlStr(row.id)};`,
      );
      if (seoRows.length > 0 && seoRows[0].seo_description != null && standfirst) {
        sql += `UPDATE _emdash_seo SET seo_description = ${sqlStr(standfirst)}, updated_at = ${sqlStr(now)} WHERE collection='news_posts' AND content_id=${sqlStr(row.id)};\n`;
      }

      // keep the live revision in sync (admin/history)
      if (row.live_revision_id) {
        const revRows = d1Query(
          cfg.dbName,
          `SELECT data FROM revisions WHERE id=${sqlStr(row.live_revision_id)};`,
        );
        if (revRows.length > 0 && revRows[0].data) {
          try {
            const rev = JSON.parse(revRows[0].data);
            for (const key of [
              "title",
              "standfirst",
              "featured_image",
              "topic",
              "keywords",
              "read_time",
              "body",
              "what_happened",
              "why_it_matters",
              "practical_takeaway",
              "featured",
            ]) {
              if (data[key] !== undefined) rev[key] = data[key];
            }
            sql += `UPDATE revisions SET data = ${sqlStr(JSON.stringify(rev))} WHERE id = ${sqlStr(row.live_revision_id)};\n`;
          } catch {
            console.warn("  warning: could not parse live revision data; skipping revision sync");
          }
        }
      }
      remoteStatus = "updated existing row";
    } else {
      // new entry — insert a published row
      const id = ulid();
      const values = {
        id,
        slug,
        status: entry.status ?? "published",
        created_at: now,
        updated_at: now,
        published_at: typeof data.publishedAt === "string" ? data.publishedAt : now,
        locale: "en",
        version: 1,
        featured: 0,
        ...cols,
      };
      const keys = Object.keys(values);
      sql =
        `INSERT INTO ec_news_posts (${keys.map((k) => `"${k}"`).join(", ")}) VALUES (${keys
          .map((k) => sqlVal(values[k]))
          .join(", ")});\n`;
      remoteStatus = `inserted new row ${id}`;
    }

    d1ExecuteFile(cfg.dbName, sql, true);
    console.log(`  ✓ remote D1 ${remoteStatus}`);
  }

  // 3b. local seed update (optional)
  let localStatus = "skipped";
  if (args.local) {
    console.log("\n• updating local data.db (--on-conflict=update)…");
    const res = run("npm", ["run", "seed:update"]);
    if (res.status !== 0) {
      console.error("publishing aborted: local seed update failed.");
      process.exit(1);
    }
    localStatus = "updated";
  }

  // 4. deploy
  let deployStatus = "skipped";
  if (!args.noDeploy) {
    console.log("\n• deploying…");
    const res = run("npm", ["run", "deploy"]);
    if (res.status !== 0) {
      console.error("\npublishing aborted: deploy failed (remote D1 may already be updated).");
      process.exit(1);
    }
    deployStatus = "deployed";
  }

  // 5. verify live
  let verifyStatus = "skipped";
  let verifyResult = null;
  if (!args.noVerify) {
    const base = args.url ?? `https://${cfg.domain}/news/${slug}?nocache=1`;
    console.log(`\n• verifying live URL ${base}…`);
    verifyResult = await verifyLive(base, entry, title);
    if (!verifyResult.ok) {
      console.error(`live verification failed: ${verifyResult.error}`);
      console.error(
        "  (the deploy/DB update ran, but the live page did not show the new content yet — check cache/purge rules)",
      );
      process.exit(1);
    }
    verifyStatus = `verified (${verifyResult.url})`;
    console.log(`  ✓ live page serves the new title and heading`);
  }

  console.log("\n=== publish summary ===");
  console.log(`  lint:          ${args.skipLint ? "skipped" : "passed (0 FAILs)"}`);
  console.log(`  validation:    ${args.skipValidate ? "skipped" : "passed"}`);
  console.log(`  remote D1:     ${remoteStatus}`);
  console.log(`  local DB:      ${localStatus}`);
  console.log(`  deploy:        ${deployStatus}`);
  console.log(`  live verify:   ${verifyStatus}`);
}

main().catch((error) => {
  console.error(`publish-article: ${error.message || error}`);
  process.exit(1);
});
