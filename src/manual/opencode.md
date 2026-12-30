# OpenCode

Use a Gulovar model in OpenCode.

Before you start, [install the command line tool](/docs#install-the-command-line-tool). This guide is written for OpenCode 2. You can check your version with `opencode --version`.

## Add the configuration

OpenCode reads its settings from a file in your project. Save this one:

```json opencode.jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "gulovar/coder",
  "providers": {
    "gulovar": {
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": {
        "baseURL": "{{base}}",
        "apiKey": "{file:~/.gulovar/api-key}"
      },
      "models": {
        "coder": {
          "modelID": "{{model}}",
          "limit": { "output": 8192 }
        }
      }
    }
  }
}
```

For the beta API, set `baseURL` to `{{beta}}`. This applies to both versions of the configuration on this page.

Now run `gulovar auth login`, and start OpenCode the way you always do. Your Gulovar model is already selected.

The file tells OpenCode where to find your API key, but the key itself isn’t in there, so it’s safe to commit. OpenCode reads the key when it starts. After an hour the key expires, and you need to sign in again and restart OpenCode.

To use another model, replace the `modelID` with an ID from the [model library](/models).

## Protect your code

We don’t keep your conversation, but OpenCode can keep its own copy on your computer. Look at its history, sharing, and permission settings before you open a private project.

## Use an older version

Older versions of OpenCode use a different format, with `provider` instead of `providers`. If yours does, use this file:

```json opencode.jsonc
{
  "provider": {
    "gulovar": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Gulovar",
      "options": {
        "baseURL": "{{base}}",
        "apiKey": "{file:~/.gulovar/api-key}"
      },
      "models": {
        "{{model}}": {
          "name": "Gulovar model",
          "limit": { "context": 8192, "output": 2048 }
        }
      }
    }
  },
  "model": "gulovar/{{model}}"
}
```

The [OpenCode documentation](https://opencode.ai/docs/providers/) covers the other settings.
