# Command line

Sign in and talk to a model without leaving your terminal.

The `gulovar` command does two things. It signs you in, and it lets you ask a quick question without opening an editor. If you don’t have it yet, [install it](/docs#install-the-command-line-tool) first.

## Sign in

The CLI connects to `{{base}}` by default. It accepts `/v1` only. To use the beta API, configure a [compatible SDK](/docs/sdks).

```sh
gulovar auth login
```

Enter your access code and a new six-digit code. You won’t see anything while you type, which is intentional. You’re then signed in for one hour, in every terminal window. To sign out sooner, run `gulovar auth logout`.

## Ask a question

Name a model with `-m`, and put your question in quotes:

```sh
gulovar chat -m {{alias}} 'Explain this error: EADDRINUSE'
```

Most shells keep a history of the commands you type, and that includes your question. If the text is private, or just long, put it in a file and send the file:

```sh
gulovar chat -m {{alias}} < question.txt
```

An answer stops after 256 tokens, which is roughly 200 words. That keeps an accidental request cheap. When you need more, raise the limit with `-n`, up to 8,192:

```sh
gulovar chat -m {{alias}} -n 2000 < question.txt
```

## Find a model

```sh
gulovar models
```

This lists every model on the server. Each line starts with the short name that you can use with `-m`. For sizes and prices, see the [model library](/models).

## What it saves

When you sign in, the tool saves your API key and the server address in `~/.gulovar`. Only your user account can read those files, and the key stops working after an hour. Your access code, your questions, and the answers are never saved.

There are a few more options than the ones on this page. Run `gulovar --help` to see them all.
