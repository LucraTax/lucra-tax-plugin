# Maintaining the Lucra Tax plugin

Notes for whoever changes this repository: how it is laid out, how the packaged skills are kept in step with Lucra's application, how the ChatGPT ZIP is built, and how releases are numbered. For what the plugin does and how to connect it, see the [README](README.md).

## Repository layout

```text
.cursor-plugin/marketplace.json     marketplace manifest (Cursor)
plugins/lucra-tax/                  the Lucra Tax plugin
  plugin.json                       plugin manifest, read by Cursor, ChatGPT and Hermes Agent
  mcp.json                          the Lucra MCP server
  .claude-plugin/plugin.json        plugin manifest, read by Claude (a copy, see below)
  .mcp.json                         the Lucra MCP server, read by Claude (a copy, see below)
  skills/lucra-get-started/         onboarding skill
  skills/lucra-transactions/        how to review and edit transactions (a copy, see below)
  assets/logo.svg                   logo (Cursor)
  assets/logo.png                   logo (ChatGPT)
scripts/validate-template.mjs       Cursor manifest and frontmatter checks
scripts/validate-package.mjs        ChatGPT package checks, and that Claude's copies match
scripts/sync-skills.mjs             copies the packaged skills from their source
scripts/build-zip.mjs               builds the ZIP that is uploaded to ChatGPT
scripts/openai-mcp-auth.json        sign-in settings added to the ZIP only
```

This repository was generated from [cursor/plugin-template](https://github.com/cursor/plugin-template). Validate a change before opening a pull request:

```bash
node scripts/validate-template.mjs
node scripts/validate-package.mjs
```

Listing copy for ChatGPT that is not written yet is marked `TODO` in `plugin.json`. The package check lists those fields as a reminder. Before a submission, run it with `--release`, which fails while any remain:

```bash
node scripts/validate-package.mjs --release
```

## One manifest for Cursor, ChatGPT and Hermes Agent

`plugin.json` and `mcp.json` are in the [Agent Plugins](https://agent-plugins.org) format, which Cursor, ChatGPT and Hermes Agent read, so there is one copy of each for those three. ChatGPT's listing details sit in `plugin.json` under `extensions.com.openai`, which Cursor ignores. The format has no logo field, so Cursor takes the logo from the plugin's entry in `.cursor-plugin/marketplace.json`.

The ChatGPT submission is a ZIP of `plugins/lucra-tax/`, so that folder holds no lifecycle hooks and no app references, which ChatGPT does not accept.

## Claude reads its own two files

Claude's plugin directory accepts a plugin only with its manifest at `.claude-plugin/plugin.json`, and reads the server from `.mcp.json` with the type `http`, where the Agent Plugins format says `streamable-http`. So the plugin folder holds both pairs:

- `.claude-plugin/plugin.json` repeats the name, version, description, author, links, licence and keywords from `plugin.json`. Its `displayName`, `icon` and the support, privacy and terms links come from `extensions.com.openai.interface`.
- `.mcp.json` lists the same server at the same address as `mcp.json`. The address is also the one of the Lucra Tax connector listing in Claude's directory, so someone with both sees one set of tools.

Change `plugin.json` or `mcp.json` first, then make the same change in the copy. `validate-package.mjs` fails while they differ. Both copies are hidden files, which `build-zip.mjs` leaves out of the ChatGPT ZIP, and Hermes Agent skips `.claude-plugin`. Do not add a `.cursor-plugin` folder beside them: Cursor would then ignore `plugin.json`.

Check the Claude files with Claude Code's own command. It checks that the files are well formed, and runs part of the directory's checks:

```bash
claude plugin validate ./plugins/lucra-tax
```

The directory's submission form has a Validate button that checks the rest, such as the README, the licence and whether the name is taken. The SVG logo has no `DOCTYPE` line because the directory refuses an image that refers to an outside file.

## The transactions skill is a copy

`skills/lucra-transactions/` is copied from Lucra's application repository, where the MCP server serves the same files. Do not edit it here. Change the source, then run:

```bash
node scripts/sync-skills.mjs <path to a lucra.money checkout>
```

Before a submission, confirm the copy still matches the source:

```bash
node scripts/sync-skills.mjs --check <path to a lucra.money checkout>
```

## The ChatGPT package

ChatGPT's review needs three things in `plugin.json` under `extensions.com.openai.review`: five positive test cases, three negative ones, and `demo_recording_url`, a link to a video that walks through them. A positive case names the tools it should call in `tools_triggered`, as one comma-separated string. A negative case says in its `description` why the request should not be completed and what the assistant should do instead. Run every case against the reviewer account before submitting, because a case that does not reproduce is a reason for rejection.

The reviewer account's sign-in details are typed into the portal's Review details form. They never go in `plugin.json` or anywhere else in this repository.

Build the ZIP with:

```bash
node scripts/build-zip.mjs <path to a lucra.money checkout>
```

It runs the three checks above, with `--release`, and writes `dist/lucra-tax-<version>.zip` with `plugin.json` at the top of the archive. `--draft` allows placeholders, for a draft upload made before the video exists, and leaves a placeholder `demo_recording_url` out of the ZIP.

The ZIP's `mcp.json` differs from the one in the repository. ChatGPT requires the server's sign-in settings in the package, and Hermes Agent drops a server entry that carries any field besides `type`, `url` and `headers`. So the settings are kept in `scripts/openai-mcp-auth.json` and added to the ZIP's copy only. Change the sign-in addresses there, never in `plugins/lucra-tax/mcp.json`.

Upload it at [platform.openai.com/plugins](https://platform.openai.com/plugins) through "With MCP". The MCP server has to be in the first ZIP: it cannot be added to a skills-only plugin later. The portal then shows a domain-verification token. Lucra Tax serves it at `https://app.lucra.tax/.well-known/openai-apps-challenge` once it is set as the `OPENAI_APPS_CHALLENGE_TOKEN` variable of the production Worker in `lucra.money` (`frontend/wrangler.jsonc`) and deployed.

## Releases

The version is a [semantic version](https://semver.org), and it is set in `plugin.json`. Raise it for every change that is submitted to a marketplace, and tag the commit that was submitted `v<version>`.

Any change to a skill file needs a new ZIP and a new review by ChatGPT before it reaches ChatGPT users, so batch skill changes into a release instead of submitting each one. Changes to the tools the MCP server offers do not need a new ZIP.
