# Quickstart

Explore the open-weight models and see how a client would connect to the Gulovar gateway. This website serves documentation only.

## Step 1: Choose a model

Open the [model library](/models). Compare the parameter counts, context windows, licenses and preview prices. Select a model to see examples for the CLI, OpenCode, Codex and Python.

## Step 2: Install the command line tool

The [Gulovar CLI repository](https://github.com/gulovar/cli) contains the source and build instructions. Check the installed version with `gulovar version`.

## Step 3: Sign in

The examples use `{{base}}`, a placeholder. You need a trusted, running gateway for sign-in and inference. Never send credentials to this documentation site.

See the [CLI guide](/docs/cli) for sign-in and client examples.

## Step 4: Ask a question

With a configured gateway and a valid key, a request looks like this.

```sh
gulovar chat -m {{alias}} 'Explain DNS in one sentence.'
```

## Next steps

- [Choose a model](/docs/selection) for your work.
- Read about our [privacy principles](/docs/principles).
- Review the [privacy of this website](/privacy).
