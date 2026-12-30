# Codex

Add Gulovar to Codex as a separate profile. Your usual setup doesn’t change.

Before you start, [install the command line tool](/docs#install-the-command-line-tool). This guide uses the [profile format](https://developers.openai.com/codex/config-advanced#profiles) of Codex CLI 0.180.0.

## Create a profile

A profile is a file with settings that Codex only uses when you ask for it. Save this one in `~/.codex`:

```toml gulovar.config.toml
model_provider = "gulovar"
model = "{{model}}"

[model_providers.gulovar]
name = "Gulovar"
base_url = "{{base}}"
wire_api = "responses"

[model_providers.gulovar.auth]
command = "gulovar"
args = ["api-key"]
```

For the beta API, set `base_url` to `{{beta}}` in the profile.

Then sign in, and start Codex with the profile:

```sh
gulovar auth login
codex --profile gulovar
```

When Codex needs your API key, it runs `gulovar api-key` to get it. That’s why there are no secrets in the file. Your sign-in lasts an hour, and after that you run `gulovar auth login` again.

To use another model, replace `model` with an ID from the [model library](/models). Codex may warn that it has no metadata for the model. You can ignore that. It means Codex doesn’t know the model and uses its default settings.

## What works

Text, code, and function calls work. How well function calls work depends on the model, and smaller models tend to struggle with them.

Web search, custom tools, saved responses, and WebSockets aren’t supported.

## If Codex reports a conflicting profile

You probably have an older `[profiles.gulovar]` section in `~/.codex/config.toml`. Remove it and start Codex again.
