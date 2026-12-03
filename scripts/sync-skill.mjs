// Copies the live skill (GET https://featurette.ai/skill.md, rendered by the
// featurette app from its tool table) into the plugin, and bumps the plugin's
// version in every manifest when it changed, so installed copies see an update.
// Run daily by .github/workflows/sync-skill.yml; safe to run by hand.
//
//   node scripts/sync-skill.mjs            fetch, write, bump
//
// Writes `changed=true|false` and `version=<v>` to $GITHUB_OUTPUT when set.

import { appendFileSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import {
  SKILL_PATH,
  SKILL_URL,
  VERSIONED,
  bumpPatch,
  readJson,
  skillProblem,
  writeJson,
} from "./plugin.mjs"

/** Write `text` as the skill when it differs; bump every version if so. */
export function syncSkill(root, text) {
  const problem = skillProblem(text)
  if (problem) throw new Error(`Refusing to publish the fetched skill: ${problem}`)

  const current = readFileSync(join(root, SKILL_PATH), "utf8")
  const [first] = VERSIONED
  const version = first.entry(readJson(root, first.file)).version
  if (current === text) return { changed: false, version }

  const next = bumpPatch(version)
  writeFileSync(join(root, SKILL_PATH), text)
  for (const { file, entry } of VERSIONED) {
    const json = readJson(root, file)
    entry(json).version = next
    writeJson(root, file, json)
  }
  return { changed: true, version: next }
}

export async function fetchSkill(url = SKILL_URL) {
  const res = await fetch(url, { headers: { Accept: "text/markdown" } })
  if (!res.ok) throw new Error(`GET ${url} answered ${res.status}`)
  return res.text()
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = syncSkill(process.cwd(), await fetchSkill())
  console.log(result.changed ? `skill changed: version ${result.version}` : "skill unchanged")
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `changed=${result.changed}\nversion=${result.version}\n`,
    )
  }
}
