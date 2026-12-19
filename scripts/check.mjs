// The repo's own consistency checks (CI, and the sync before it commits):
// one name, one version and one description across every manifest, every MCP
// config on Featurette's server (Claude's with no header), and a publishable
// skill. Prints each problem and exits 1 when there is any.

import { readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import {
  MCP_CONFIGS,
  MCP_URL,
  NAME,
  PLUGIN_DIR,
  SKILL_PATH,
  VERSIONED,
  readJson,
  skillProblem,
} from "./plugin.mjs"

export function check(root) {
  const problems = []

  const entries = VERSIONED.map(({ file, entry }) => ({ file, e: entry(readJson(root, file)) }))
  for (const { file, e } of entries) {
    if (!e) problems.push(`${file}: no "${NAME}" entry`)
    else if (e.name !== NAME) problems.push(`${file}: name is "${e.name}"`)
  }
  const present = entries.filter(({ e }) => e)
  for (const field of ["version", "description"]) {
    const values = new Set(present.map(({ e }) => e[field]))
    if (values.size !== 1) {
      problems.push(
        `${field} differs: ${present.map(({ file, e }) => `${file}=${JSON.stringify(e[field])}`).join(", ")}`,
      )
    }
  }

  for (const file of MCP_CONFIGS) {
    const servers = readJson(root, file).mcpServers ?? {}
    const url = servers[NAME]?.url
    if (url !== MCP_URL) problems.push(`${file}: ${NAME} server url is ${JSON.stringify(url)}`)
  }

  // Claude Code and claude.ai sign in to the server with OAuth, and every installer receives
  // this file, so it carries no credential.
  const claude = `${PLUGIN_DIR}/.mcp.json`
  if (readJson(root, claude).mcpServers?.[NAME]?.headers) {
    problems.push(`${claude}: ${NAME} server carries headers`)
  }

  const skill = skillProblem(readFileSync(join(root, SKILL_PATH), "utf8"))
  if (skill) problems.push(`${SKILL_PATH}: ${skill}`)

  return problems
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = check(process.cwd())
  for (const p of problems) console.error(p)
  if (problems.length > 0) process.exit(1)
  console.log("check: ok")
}
