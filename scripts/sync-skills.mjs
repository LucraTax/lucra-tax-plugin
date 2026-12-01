#!/usr/bin/env node

// Copies the packaged skills from their source in the lucra.money repository,
// or with --check reports any difference without changing a file.
//
//   node scripts/sync-skills.mjs <path to a lucra.money checkout>
//   node scripts/sync-skills.mjs --check <path to a lucra.money checkout>
//
// The path can also be given as LUCRA_MONEY_DIR. The packaged copy is never
// edited by hand: change the source, then run this script.

import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";

// Packaged skill directory -> source directory inside lucra.money.
const SKILLS = {
  "plugins/lucra-tax/skills/lucra-transactions":
    "frontend/src/lib/server/mcp/skills/lucra-transactions",
};

const args = process.argv.slice(2);
const check = args.includes("--check");
const sourceRoot = args.find((arg) => !arg.startsWith("--")) ?? process.env.LUCRA_MONEY_DIR;

if (!sourceRoot) {
  console.error("Give the path to a lucra.money checkout, as an argument or as LUCRA_MONEY_DIR.");
  process.exit(2);
}

async function listFiles(dir) {
  const files = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true, recursive: true });
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
  for (const entry of entries) {
    if (entry.isFile()) {
      files.push(path.relative(dir, path.join(entry.parentPath, entry.name)));
    }
  }
  return files.sort();
}

const differences = [];

for (const [packagedDir, sourceRelative] of Object.entries(SKILLS)) {
  const sourceDir = path.resolve(sourceRoot, sourceRelative);
  const sourceFiles = await listFiles(sourceDir);
  if (!sourceFiles || sourceFiles.length === 0) {
    console.error(`Source skill not found: ${sourceDir}`);
    process.exit(2);
  }
  const packagedFiles = (await listFiles(packagedDir)) ?? [];

  for (const file of packagedFiles) {
    if (!sourceFiles.includes(file)) {
      differences.push(`${packagedDir}/${file}: not in the source`);
    }
  }
  for (const file of sourceFiles) {
    const source = await fs.readFile(path.join(sourceDir, file));
    const packaged = packagedFiles.includes(file)
      ? await fs.readFile(path.join(packagedDir, file))
      : null;
    if (!packaged) {
      differences.push(`${packagedDir}/${file}: missing from the package`);
    } else if (!source.equals(packaged)) {
      differences.push(`${packagedDir}/${file}: differs from the source`);
    }
  }

  if (!check) {
    await fs.rm(packagedDir, { recursive: true, force: true });
    await fs.cp(sourceDir, packagedDir, { recursive: true });
  }
}

if (check) {
  if (differences.length > 0) {
    console.error("Packaged skills differ from their source:");
    for (const difference of differences) {
      console.error(`- ${difference}`);
    }
    console.error("Run: node scripts/sync-skills.mjs <path to a lucra.money checkout>");
    process.exit(1);
  }
  console.log("Packaged skills match their source.");
} else {
  console.log(
    differences.length > 0
      ? `Synced. ${differences.length} file(s) changed.`
      : "Already in sync."
  );
}
