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
//
// The ZIP's mcp.json is not the repository's. ChatGPT requires each server's
// sign-in settings in the package (extensions["com.openai"].auth, even when the
// server publishes them in its OAuth metadata), and Hermes Agent drops a server
// entry that carries any field besides type, url and headers. So the settings
// live in scripts/openai-mcp-auth.json, keyed by server name, and are added to
// the copy of mcp.json that goes into the ZIP.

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

// The ZIP is made from a copy, so ChatGPT's sign-in settings can be added to its
// mcp.json, and a draft's placeholder dropped from its plugin.json, without
// touching the files in the repository.
const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "lucra-tax-zip-"));
const zipDir = path.join(tempDir, "lucra-tax");
await fs.cp(PLUGIN_DIR, zipDir, { recursive: true });

const authByServer = JSON.parse(await fs.readFile(path.join("scripts", "openai-mcp-auth.json"), "utf8"));
const mcpPath = path.join(zipDir, "mcp.json");
const mcp = JSON.parse(await fs.readFile(mcpPath, "utf8"));
const serverNames = Object.keys(mcp.mcpServers ?? {});
const fail = (message) => {
  console.error(`scripts/openai-mcp-auth.json: ${message}`);
  process.exit(1);
};
for (const name of Object.keys(authByServer)) {
  if (!serverNames.includes(name)) fail(`"${name}" is not a server in mcp.json.`);
}
for (const name of serverNames) {
  const auth = authByServer[name];
  if (!auth) fail(`no sign-in settings for server "${name}".`);
  if (auth.type !== "oauth" || typeof auth.client?.mode !== "string") fail(`"${name}" needs type "oauth" and client.mode.`);
  const urls = ["authorizationUrl", "tokenUrl", ...(auth.client.mode === "dcr" ? ["registrationUrl"] : [])];
  for (const key of urls) {
    if (typeof auth[key] !== "string" || !auth[key].startsWith("https://")) fail(`"${name}".${key} must be an HTTPS URL.`);
  }
  mcp.mcpServers[name].extensions = { "com.openai": { auth } };
}
await fs.writeFile(mcpPath, `${JSON.stringify(mcp, null, 2)}\n`);

// An image the ChatGPT listing does not point at stays out of the ZIP. The SVG logo is
// Cursor's (.cursor-plugin/marketplace.json); its percentage width and height are also
// something the portal's image rules refuse.
const zipManifest = JSON.parse(await fs.readFile(path.join(zipDir, "plugin.json"), "utf8"));
const usedAssets = new Set(
  Object.values(zipManifest.extensions?.["com.openai"]?.interface ?? {})
    .filter((value) => typeof value === "string" && value.startsWith("./assets/"))
    .map((value) => path.normalize(value)),
);
for (const file of await fs.readdir(path.join(zipDir, "assets"))) {
  if (!usedAssets.has(path.join("assets", file))) await fs.rm(path.join(zipDir, "assets", file));
}

if (draft) {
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
await fs.rm(tempDir, { recursive: true, force: true });
console.log(`\nWrote ${path.relative(".", zipPath)}`);
