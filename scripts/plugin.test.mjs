import assert from "node:assert/strict"
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, test } from "node:test"
import { fileURLToPath } from "node:url"
import { check } from "./check.mjs"
import { SKILL_PATH, VERSIONED, bumpPatch, readJson, skillProblem, writeJson } from "./plugin.mjs"
import { syncSkill } from "./sync-skill.mjs"

const REPO = fileURLToPath(new URL("..", import.meta.url))

const dirs = []
after(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true })
})

/** A scratch copy of the repo's published files. */
function scratch() {
  const dir = mkdtempSync(join(tmpdir(), "featurette-plugin-"))
  dirs.push(dir)
  for (const sub of [".claude-plugin", ".cursor-plugin", ".agents", "plugins"]) {
    cpSync(join(REPO, sub), join(dir, sub), { recursive: true })
  }
  return dir
}

const skill = (root) => readFileSync(join(root, SKILL_PATH), "utf8")
const versions = (root) => VERSIONED.map(({ file, entry }) => entry(readJson(root, file)).version)

test("the repo as committed passes its own checks", () => {
  assert.deepEqual(check(REPO), [])
})

test("an unchanged skill leaves every file alone", () => {
  const root = scratch()
  const before = versions(root)
  const result = syncSkill(root, skill(root))
  assert.equal(result.changed, false)
  assert.deepEqual(versions(root), before)
})

test("a changed skill is written and bumps the version in every manifest together", () => {
  const root = scratch()
  const [v] = versions(root)
  const next = `${skill(root)}\nOne more line.\n`
  const result = syncSkill(root, next)
  assert.equal(result.changed, true)
  assert.equal(result.version, bumpPatch(v))
  assert.equal(skill(root), next)
  assert.deepEqual(versions(root), VERSIONED.map(() => bumpPatch(v)))
  assert.deepEqual(check(root), [])
})

test("a fetched page that is not the skill is refused and nothing is written", () => {
  const root = scratch()
  const good = skill(root)
  const before = versions(root)
  for (const bad of [
    "<!doctype html><html>Bad gateway</html>",
    good.replace("name: featurette", "name: something-else"),
    good.replace(/^---\n[\s\S]*?\n---\n/, ""),
    `${good}\n{{tools}}\n`,
  ]) {
    assert.throws(() => syncSkill(root, bad), /Refusing to publish/)
  }
  assert.equal(skill(root), good)
  assert.deepEqual(versions(root), before)
})

test("check names a manifest whose version drifted", () => {
  const root = scratch()
  const file = ".cursor-plugin/marketplace.json"
  const json = readJson(root, file)
  json.plugins[0].version = "9.9.9"
  writeJson(root, file, json)
  assert.match(check(root).join("\n"), /version differs: .*\.cursor-plugin\/marketplace\.json="9\.9\.9"/)
})

test("check names an MCP config pointed somewhere else", () => {
  const root = scratch()
  const file = "plugins/featurette/.mcp-cursor.json"
  writeFileSync(
    join(root, file),
    JSON.stringify({ mcpServers: { featurette: { url: "https://example.com/mcp" } } }),
  )
  assert.match(check(root).join("\n"), /\.mcp-cursor\.json: featurette server url/)
})

test("check names a Claude MCP config that carries a header", () => {
  const root = scratch()
  const file = "plugins/featurette/.mcp.json"
  const json = readJson(root, file)
  json.mcpServers.featurette.headers = { Authorization: "Bearer ${user_config.api_key}" }
  writeJson(root, file, json)
  assert.match(check(root).join("\n"), /\.mcp\.json: featurette server carries headers/)
})

test("bumpPatch carries past 9 and refuses a non-semver version", () => {
  assert.equal(bumpPatch("0.1.9"), "0.1.10")
  assert.throws(() => bumpPatch("0.1"), /major\.minor\.patch/)
})

test("skillProblem accepts the live shape and names what is wrong otherwise", () => {
  const ok = "---\nname: featurette\ndescription: Videos.\n---\n\nUse https://featurette.ai/mcp.\n"
  assert.equal(skillProblem(ok), null)
  assert.match(skillProblem(ok.replace("description: Videos.\n", "")), /no description/)
  assert.match(skillProblem(ok.replace("https://featurette.ai/mcp", "")), /never names/)
  assert.match(skillProblem(`${ok}{{origin}}/api-keys\n`), /unrendered/)
  assert.equal(skillProblem(`${ok}Greet {{first_name}} in the intro.\n`), null)
})
