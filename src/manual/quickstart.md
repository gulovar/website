# Quickstart

Gulovar is in closed beta. To sign in and send requests, first email [beta@gulovar.com](mailto:beta@gulovar.com) to request access.

## Step 1: Open a wallet and add credit

Choose **Get started** and follow the [wallet guide](/docs/wallet). Then choose **Add credit** in your wallet. Your credit stays there until a request uses it.

## Step 2: Install the command line tool

The [Gulovar CLI repository](https://github.com/gulovar/cli) contains the source and build instructions. Check the installed version with `gulovar version`.

## Step 3: Sign in

The Gulovar CLI uses `{{base}}` by default. Sign in from your terminal. Enter your access code only on https://gulovar.com or in the `gulovar` command. Check the address first.

```sh
gulovar auth login
```

Enter the access code of your wallet and a new six-digit code. You’re then signed in for one hour.

For the beta API, set your SDK or editor’s base URL to `{{beta}}`. The CLI uses `/v1` for sign-in and chat.

See the [CLI guide](/docs/cli) for sign-in and client examples.

## Step 4: Ask a question

Open the [model library](/models) to choose a model, and use its name after `-m`.

```sh
gulovar chat -m {{alias}} 'Explain DNS in one sentence.'
```

## Next steps

- [Choose a model](/docs/selection) for your work.
- Read about our [privacy principles](/docs/principles).
