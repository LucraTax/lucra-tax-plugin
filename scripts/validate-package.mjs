#!/usr/bin/env node

// Checks each plugin folder against the rules for a ChatGPT plugin ZIP
// (https://developers.openai.com/plugins/deploy/submission) that
// validate-template.mjs does not cover: the root plugin.json in the Agent
// Plugins format, the single remote MCP server, and what a ZIP may not contain.

import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";

const PLUGIN_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const MCP_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json";
const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LIMITS = { displayName: 30, shortDescription: 30, longDescription: 4000, developerName: 80 };
const REQUIRED_INTERFACE = [
  "displayName",
  "shortDescription",
  "longDescription",
  "developerName",
  "category",
  "websiteURL",
  "supportURL",
  "privacyPolicyURL",
  "termsOfServiceURL",
  "logo",
];
const URL_FIELDS = ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"];
const ASSET_FIELDS = ["logo", "logoDark", "composerIcon", "composerIconDark"];

// Listing copy that is not written yet is a string starting with TODO. It is
// reported as a warning, and as an error with --release, which is how the
// package is checked before it is submitted.
const release = process.argv.includes("--release");
const isPlaceholder = (value) => typeof value === "string" && value.startsWith("TODO");

const errors = [];
const placeholders = [];

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (error) {
    errors.push(`${file}: ${error.code === "ENOENT" ? "missing" : `invalid JSON (${error.message})`}`);
    return null;
  }
}

async function exists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

function isHttps(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.hash;
  } catch {
    return false;
  }
}

// The "name" field of a file's YAML frontmatter, read the way
// validate-template.mjs reads frontmatter: only from the block between the
// opening and closing "---" lines, with either kind of line ending.
function frontmatterName(content) {
  const normalized = content.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return undefined;
  }
  const closingIndex = normalized.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    return undefined;
  }
  for (const line of normalized.slice(4, closingIndex).split("\n")) {
    const separator = line.indexOf(":");
    if (separator !== -1 && line.slice(0, separator).trim() === "name") {
      return line.slice(separator + 1).trim();
    }
  }
  return undefined;
}

async function checkPackagedPath(pluginDir, label, value) {
  if (typeof value !== "string" || !value.startsWith("./") || value.includes("..")) {
    errors.push(`${label}: "${value}" must be a path inside the plugin starting with "./".`);
  } else if (!(await exists(path.join(pluginDir, value)))) {
    errors.push(`${label}: "${value}" does not exist.`);
  }
}

async function validatePlugin(pluginDir) {
  const manifestPath = path.join(pluginDir, "plugin.json");
  const manifest = await readJson(manifestPath);
  if (manifest) {
    if (manifest.$schema !== PLUGIN_SCHEMA) {
      errors.push(`${manifestPath}: "$schema" must be ${PLUGIN_SCHEMA}.`);
    }
    if (typeof manifest.name !== "string" || manifest.name.length > 64 || !NAME_PATTERN.test(manifest.name)) {
      errors.push(`${manifestPath}: "name" must be lowercase letters, numbers and single hyphens, at most 64 characters.`);
    }
    if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? "")) {
      errors.push(`${manifestPath}: "version" must be a semantic version such as 1.0.0.`);
    }
    if ((manifest.description ?? "").length > 4000) {
      errors.push(`${manifestPath}: "description" is over 4000 characters.`);
    }
    if ((manifest.keywords ?? []).length > 25) {
      errors.push(`${manifestPath}: more than 25 keywords.`);
    }
    for (const field of ["skills", "mcpServers", "hooks", "apps"]) {
      if (field in manifest) {
        errors.push(`${manifestPath}: "${field}" is not a field of the Agent Plugins format.`);
      }
    }

    // One manifest serves Cursor and ChatGPT. A Cursor manifest beside it would
    // make Cursor treat the folder as a Cursor Plugin and ignore this file.
    if (await exists(path.join(pluginDir, ".cursor-plugin"))) {
      errors.push(`${pluginDir}: has both plugin.json and .cursor-plugin/. Keep only plugin.json.`);
    }

    const openai = manifest.extensions?.["com.openai"];
    if (!openai?.interface) {
      errors.push(`${manifestPath}: extensions["com.openai"].interface is missing.`);
    } else {
      const ui = openai.interface;
      for (const [field, value] of Object.entries(ui)) {
        if ([value].flat().some(isPlaceholder)) {
          placeholders.push(`${manifestPath}: interface.${field}`);
        }
      }
      for (const field of REQUIRED_INTERFACE) {
        if (typeof ui[field] !== "string" || ui[field].trim().length === 0) {
          errors.push(`${manifestPath}: interface.${field} is required.`);
        }
      }
      for (const [field, limit] of Object.entries(LIMITS)) {
        if ((ui[field] ?? "").length > limit) {
          errors.push(`${manifestPath}: interface.${field} is over ${limit} characters.`);
        }
      }
      for (const field of URL_FIELDS) {
        if (ui[field] !== undefined && !isPlaceholder(ui[field]) && (!isHttps(ui[field]) || ui[field].length > 1024)) {
          errors.push(`${manifestPath}: interface.${field} must be an HTTPS URL of at most 1024 characters.`);
        }
      }
      for (const field of ASSET_FIELDS) {
        if (ui[field] !== undefined) {
          await checkPackagedPath(pluginDir, `${manifestPath}: interface.${field}`, ui[field]);
        }
      }
      const capabilities = ui.capabilities ?? [];
      if (capabilities.length > 20 || capabilities.some((entry) => entry.length > 120)) {
        errors.push(`${manifestPath}: interface.capabilities allows 20 entries of at most 120 characters.`);
      }
      const prompts = [ui.defaultPrompt ?? []].flat();
      if (prompts.length > 3 || new Set(prompts).size !== prompts.length || prompts.some((entry) => entry.length > 128)) {
        errors.push(`${manifestPath}: interface.defaultPrompt allows three unique prompts of at most 128 characters.`);
      }
    }
    if (openai?.onboardingSkill !== undefined) {
      await checkPackagedPath(pluginDir, `${manifestPath}: onboardingSkill`, openai.onboardingSkill);
    }
  }

  const mcpPath = path.join(pluginDir, "mcp.json");
  const mcp = await readJson(mcpPath);
  if (mcp) {
    if (mcp.$schema !== MCP_SCHEMA) {
      errors.push(`${mcpPath}: "$schema" must be ${MCP_SCHEMA}.`);
    }
    const servers = Object.entries(mcp.mcpServers ?? {});
    if (servers.length !== 1) {
      errors.push(`${mcpPath}: a ChatGPT plugin connects exactly one MCP server, found ${servers.length}.`);
    }
    for (const [name, server] of servers) {
      if (server.type !== "streamable-http") {
        errors.push(`${mcpPath}: server "${name}" must have "type": "streamable-http".`);
      }
      if (!isHttps(server.url)) {
        errors.push(`${mcpPath}: server "${name}" needs an HTTPS "url".`);
      }
      if (server.headers && Object.keys(server.headers).length > 0) {
        errors.push(`${mcpPath}: server "${name}" must not set headers.`);
      }
      if (JSON.stringify(server).includes("clientSecret")) {
        errors.push(`${mcpPath}: server "${name}" must not contain a client secret.`);
      }
    }
  }

  // Not allowed in a ChatGPT ZIP: lifecycle hooks and app references.
  for (const forbidden of ["hooks", ".app.json"]) {
    if (await exists(path.join(pluginDir, forbidden))) {
      errors.push(`${pluginDir}: "${forbidden}" must not be in the plugin folder.`);
    }
  }

  // The Agent Skills format requires a skill's name to equal its directory name.
  const skillsDir = path.join(pluginDir, "skills");
  const skillDirs = (await exists(skillsDir)) ? await fs.readdir(skillsDir, { withFileTypes: true }) : [];
  for (const entry of skillDirs) {
    const skillFile = path.join(skillsDir, entry.name, "SKILL.md");
    if (!entry.isDirectory() || !(await exists(skillFile))) {
      errors.push(`${path.join(skillsDir, entry.name)}: every entry in skills/ must be a directory with a SKILL.md.`);
      continue;
    }
    const name = frontmatterName(await fs.readFile(skillFile, "utf8"));
    if (name !== entry.name) {
      errors.push(`${skillFile}: frontmatter name "${name}" must equal the directory name "${entry.name}".`);
    }
  }
}

const marketplace = await readJson(path.join(".cursor-plugin", "marketplace.json"));
for (const entry of marketplace?.plugins ?? []) {
  await validatePlugin(path.normalize(entry.source));
}

if (placeholders.length > 0) {
  if (release) {
    errors.push(...placeholders.map((entry) => `${entry} is still a placeholder.`));
  } else {
    console.log("Placeholders still to be filled in before submission:");
    for (const entry of placeholders) {
      console.log(`- ${entry}`);
    }
    console.log("");
  }
}

if (errors.length > 0) {
  console.error("Package validation failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}
console.log("Package validation passed.");
