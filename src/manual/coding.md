# Other editors

Connect any editor that supports an OpenAI-compatible provider.

## Step 1: Add a provider

Most editors have a setting for a custom provider that is compatible with OpenAI. The name differs, but they all ask for roughly the same things:

| Setting  | Value                                                        |
| -------- | ------------------------------------------------------------ |
| Base URL | `{{base}}`                                                   |
| Model    | `{{model}}`, or another ID from the [model library](/models) |
| API type | Chat Completions                                             |

Some editors want the full endpoint instead of a base URL. In that case, use `{{base}}/chat/completions`.

## Step 2: Add an API key

Use the editor’s secret storage for the API key. Keep it out of project files and version control.

## Step 3: Check what your editor shares

We don’t keep your code, but your editor may send it to other places. Before you open a private project, find out which files it sends with a question and where it keeps your history. Also check whether autocomplete uses a different provider, and whether the editor switches to one when a request fails. Those two are easy to miss.

## Aider

Aider runs in the terminal, so it can use your sign-in from the command line. Run `gulovar auth login`, and then:

```sh
export OPENAI_API_BASE='{{base}}'
export OPENAI_API_KEY="$(gulovar api-key)"
aider --no-stream --no-auto-commits \
  --model 'openai/{{model}}'
```

The `openai/` in front of the model ID tells Aider which kind of API to use. Aider also keeps its own chat history, which you can change in its [settings](https://aider.chat/docs/config/options.html).

## Editors built for the Anthropic API

These editors use the Messages format, and Gulovar supports that too. Set the base URL to `{{origin}}`. Editors don’t agree on whether the base URL includes `/v1`, so if you get error `404`, try `{{base}}`.

## What works

Text and function calls work. Images don’t, and neither do tools that a provider runs for you, such as web search.
