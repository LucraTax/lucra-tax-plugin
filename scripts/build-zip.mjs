#!/usr/bin/env node

// Builds the ZIP that is uploaded to ChatGPT's plugin portal
// (https://developers.openai.com/plugins/deploy/submission): the contents of
// plugins/lucra-tax/, with plugin.json at the top of the archive.
//
//   node scripts/build-zip.mjs <path to a lucra.money checkout>
//   node scripts/build-zip.mjs --draft <path to a lucra.money checkout>
//
// It first runs the checks a submission has to pass: the packaged skills match
// their source, and the package is valid with no placeholder left. --draft
// allows placeholders, for a draft upload made before the video exists. A
// draft ZIP leaves review.demo_recording_url out while it is a placeholder:
// the portal accepts a package without the field, and a placeholder is not a
// URL. The path can also be given as LUCRA_MONEY_DIR.

import { execFileSync } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const PLUGIN_DIR = path.join("plugins", "lucra-tax");
const OUT_DIR = "dist";

const args = process.argv.slice(2);
const draft = args.includes("--draft");
const sourceRoot = args.find((arg) => !arg.startsWith("--")) ?? process.env.LUCRA_MONEY_DIR;

if (!sourceRoot) {
  console.error("Give the path to a lucra.money checkout, as an argument or as LUCRA_MONEY_DIR.");
  process.exit(2);
}

function run(command, commandArgs, options = {}) {
  try {
    execFileSync(command, commandArgs, { stdio: "inherit", ...options });
  } catch {
    process.exit(1);
  }
}

run("node", ["scripts/validate-template.mjs"]);
run("node", ["scripts/validate-package.mjs", ...(draft ? [] : ["--release"])]);
run("node", ["scripts/sync-skills.mjs", "--check", sourceRoot]);

const { version } = JSON.parse(await fs.readFile(path.join(PLUGIN_DIR, "plugin.json"), "utf8"));
const zipPath = path.resolve(OUT_DIR, `lucra-tax-${version}${draft ? "-draft" : ""}.zip`);
await fs.mkdir(OUT_DIR, { recursive: true });
await fs.rm(zipPath, { force: true });

// A draft is zipped from a copy, so the placeholder can be dropped from its
// plugin.json without touching the one in the repository.
let zipDir = PLUGIN_DIR;
let tempDir;
if (draft) {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "lucra-tax-draft-"));
  zipDir = path.join(tempDir, "lucra-tax");
  await fs.cp(PLUGIN_DIR, zipDir, { recursive: true });
  const manifestPath = path.join(zipDir, "plugin.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  const review = manifest.extensions?.["com.openai"]?.review;
  if (typeof review?.demo_recording_url === "string" && review.demo_recording_url.startsWith("TODO")) {
    delete review.demo_recording_url;
    await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log("Draft: left review.demo_recording_url out of the ZIP (still a placeholder).");
  }
}

// -X leaves out extra file attributes. Hidden files (.DS_Store, .gitkeep) stay out.
run("zip", ["-r", "-X", zipPath, ".", "-x", ".*", "-x", "*/.*"], { cwd: zipDir });
if (tempDir) await fs.rm(tempDir, { recursive: true, force: true });
console.log(`\nWrote ${path.relative(".", zipPath)}`);
