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
// allows placeholders, for a draft upload made before the video exists. The
// path can also be given as LUCRA_MONEY_DIR.

import { execFileSync } from "node:child_process";
import { promises as fs } from "node:fs";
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

// -X leaves out extra file attributes. Hidden files (.DS_Store, .gitkeep) stay out.
run("zip", ["-r", "-X", zipPath, ".", "-x", ".*", "-x", "*/.*"], { cwd: PLUGIN_DIR });
console.log(`\nWrote ${path.relative(".", zipPath)}`);
