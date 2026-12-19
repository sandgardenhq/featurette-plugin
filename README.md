# Featurette plugin

Make guide videos of any website from your coding agent. [Featurette](https://featurette.ai)
explores the site, a director plans the shots, and you get a narrated video you can steer,
share, and personalize per recipient. This plugin gives Claude Code, Codex and Cursor the
Featurette skill (how to brief, follow, and adjust a video) and connects them to Featurette's
MCP server.

## Connecting

Claude Code signs in to Featurette with OAuth: you sign in on featurette.ai and press Allow,
with no key to copy. Claude Code then acts as you, in your org, until you disconnect it on
[featurette.ai/account/connected-apps](https://featurette.ai/account/connected-apps).

Codex and Cursor send an API key instead: sign in at [featurette.ai](https://featurette.ai)
and create one on [featurette.ai/api-keys](https://featurette.ai/api-keys). The plugin sends
it as the Bearer credential to `https://featurette.ai/mcp`.

## Install

### Claude Code

```
/plugin marketplace add sandgardenhq/featurette-plugin
/plugin install featurette@featurette
```

Then run `/mcp`, pick `featurette` and sign in in the browser that opens.

### Codex

```
codex plugin marketplace add sandgardenhq/featurette-plugin
codex plugin add featurette@featurette
```

Then set `FEATURETTE_API_KEY` in the environment Codex runs in.

### Cursor

Clone this repository and copy `plugins/featurette` into `~/.cursor/plugins/local/` (copy it;
Cursor ignores a symlinked local plugin). Set `FEATURETTE_API_KEY` in the environment Cursor
runs in.

## What's inside

- `plugins/featurette/skills/featurette/SKILL.md`: the skill, a daily copy of
  [featurette.ai/skill.md](https://featurette.ai/skill.md), which the Featurette app renders
  from the tools its MCP server registers.
- `plugins/featurette/.mcp.json`: the MCP server's URL alone, no credential (Claude signs in
  with OAuth); `.mcp-codex.json` and `.mcp-cursor.json`: the same URL with the API key.

## Support

Email [support@sandgarden.com](mailto:support@sandgarden.com). Privacy policy:
[featurette.ai/privacy](https://featurette.ai/privacy). Terms:
[featurette.ai/terms](https://featurette.ai/terms).

## License

MIT
