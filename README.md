# Featurette plugin

Make guide videos of any website from your coding agent. [Featurette](https://featurette.ai)
explores the site, a director plans the shots, and you get a narrated video you can steer,
share, and personalize per recipient. This plugin gives Claude Code, Codex and Cursor the
Featurette skill (how to brief, follow, and adjust a video) and connects them to Featurette's
MCP server.

## Get an API key

Sign in at [featurette.ai](https://featurette.ai) and create a key on
[featurette.ai/api-keys](https://featurette.ai/api-keys). The plugin sends it as the Bearer
credential to `https://featurette.ai/mcp`.

## Install

### Claude Code

```
/plugin marketplace add sandgardenhq/featurette-plugin
/plugin install featurette@featurette
```

Then set the API key with `/plugin configure featurette@featurette`. Claude Code keeps it in
secure storage and sends it only to `https://featurette.ai/mcp`.

### Codex

```
codex plugin marketplace add sandgardenhq/featurette-plugin
```

Then install `featurette` from `/plugins`, and set `FEATURETTE_API_KEY` in the environment
Codex runs in.

### Cursor

Clone this repository and copy `plugins/featurette` into `~/.cursor/plugins/local/` (copy it;
Cursor ignores a symlinked local plugin). Set `FEATURETTE_API_KEY` in the environment Cursor
runs in.

## What's inside

- `plugins/featurette/skills/featurette/SKILL.md`: the skill, a daily copy of
  [featurette.ai/skill.md](https://featurette.ai/skill.md), which the Featurette app renders
  from the tools its MCP server registers.
- `plugins/featurette/.mcp.json` (and the Codex and Cursor variants): the MCP server.

## Support

Email [support@sandgarden.com](mailto:support@sandgarden.com). Privacy policy:
[featurette.ai/privacy](https://featurette.ai/privacy). Terms:
[featurette.ai/terms](https://featurette.ai/terms).

## License

MIT
