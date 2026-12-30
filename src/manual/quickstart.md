# Quickstart

Gulovar is in closed beta. To sign in and send requests, first email [beta@gulovar.com](mailto:beta@gulovar.com) to request access.

## Step 1: Choose a model

Open the [model library](/models). Compare the parameter counts, context windows, licenses and sample prices. Select a model to see examples for the CLI, OpenCode, Codex and Python.

## Step 2: Install the command line tool

The [Gulovar CLI repository](https://github.com/gulovar/cli) contains the source and build instructions. Check the installed version with `gulovar version`.

## Step 3: Sign in

The Gulovar CLI uses `{{base}}` by default. Sign in from your terminal. Never send credentials to this documentation site.

```sh
gulovar auth login
```

For the beta API, set your SDK or editor’s base URL to `{{beta}}`. The CLI uses `/v1` for sign-in and chat.

See the [CLI guide](/docs/cli) for sign-in and client examples.

## Step 4: Ask a question

With a configured gateway and a valid key, a request looks like this.

```sh
gulovar chat -m {{alias}} 'Explain DNS in one sentence.'
```

## Next steps

- [Choose a model](/docs/selection) for your work.
- Read about our [privacy principles](/docs/principles).
