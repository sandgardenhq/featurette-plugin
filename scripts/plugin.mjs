// What this repo publishes and the checks every copy of it must pass. Used by
// sync-skill.mjs (the daily copy of featurette.ai/skill.md) and check.mjs (CI).

import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

export const NAME = "featurette"
export const PLUGIN_DIR = `plugins/${NAME}`
export const SKILL_URL = "https://featurette.ai/skill.md"
export const SKILL_PATH = `${PLUGIN_DIR}/skills/${NAME}/SKILL.md`
export const MCP_URL = "https://featurette.ai/mcp"

// Every file that states the plugin's version, and where in it. Claude Code
// and Cursor only offer an update when the version changes, so these move
// together: a changed skill bumps all of them.
export const VERSIONED = [
  { file: `${PLUGIN_DIR}/.claude-plugin/plugin.json`, entry: (j) => j },
  { file: `${PLUGIN_DIR}/.codex-plugin/plugin.json`, entry: (j) => j },
  { file: `${PLUGIN_DIR}/.cursor-plugin/plugin.json`, entry: (j) => j },
  { file: ".claude-plugin/marketplace.json", entry: (j) => j.plugins.find((p) => p.name === NAME) },
  { file: ".cursor-plugin/marketplace.json", entry: (j) => j.plugins.find((p) => p.name === NAME) },
]

// Every MCP config, one per agent, each pointing at the same server.
export const MCP_CONFIGS = [
  `${PLUGIN_DIR}/.mcp.json`,
  `${PLUGIN_DIR}/.mcp-codex.json`,
  `${PLUGIN_DIR}/.mcp-cursor.json`,
]

export const readJson = (root, file) => JSON.parse(readFileSync(join(root, file), "utf8"))
export const writeJson = (root, file, value) =>
  writeFileSync(join(root, file), `${JSON.stringify(value, null, 2)}\n`)

/** The skill's frontmatter fields, or null when it has none. */
export function frontmatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text)
  if (!m) return null
  const fields = {}
  for (const line of m[1].split("\n")) {
    const kv = /^([a-z-]+):\s*(.*)$/.exec(line)
    if (kv) fields[kv[1]] = kv[2]
  }
  return fields
}

/**
 * Why a fetched skill must not be published, or null when it is fine. Guards
 * against copying an error page, a half-rendered template or a renamed skill
 * over the good one.
 */
export function skillProblem(text) {
  const fm = frontmatter(text)
  if (!fm) return "no Agent Skills frontmatter"
  if (fm.name !== NAME) return `frontmatter name is "${fm.name}", not "${NAME}"`
  if (!fm.description) return "frontmatter has no description"
  if (fm.description.length > 1024) return "description is over 1024 characters"
  // The app's template placeholders (featurette web/skill.md); other {{…}} may be content.
  if (/\{\{(origin|tools)\}\}/.test(text)) return "an unrendered {{origin}} or {{tools}} is left in it"
  if (!text.includes(MCP_URL)) return `it never names ${MCP_URL}`
  return null
}

/** 0.1.9 → 0.1.10. */
export function bumpPatch(version) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
  if (!m) throw new Error(`Not a major.minor.patch version: ${version}`)
  return `${m[1]}.${m[2]}.${Number(m[3]) + 1}`
}
