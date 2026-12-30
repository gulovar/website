# Choose a model

Find a model that fits your task, and learn how to read its name.

Each entry links to the original developer’s model card. The prices below are examples.

## Pick a starting point

Start with a small model and move up when the answers aren’t good enough. Small models usually cost less, and many tasks don’t need more than that.

![The model library shows each model with its size and its input and output prices.](/guides/page-models.png)

The [model library](/models) shows the size of each model in billions of parameters. Larger models tend to do better on hard tasks. It also shows two prices, and which one matters depends on your work. If you send long files, look at the input price. If you ask for long answers, look at the output price.

## Copy the model ID

Editors and programs need the full ID of a model, which looks like this:

```text
{{model}}
```

The part before the slash identifies the publisher. The rest names the release. Copy the full ID from the [model library](/models) so your editor requests the version you chose.

The command line tool also accepts a short name, so you don’t have to type all of that:

```sh
gulovar chat -m {{alias}} 'Hello'
```

## Compare two models

Take a task from your own work and send it to both models with the same output limit. Use something you know well. When you already know what a good answer looks like, you’ll notice when a model only sounds right.

One example isn’t enough, so try a few before you decide. Then compare the number of input and output tokens each answer used.

## Estimate token costs

Multiply the input token count by the input price and the output token count by the output price. Add the results and divide by one million. For example, 1,200 input tokens at $0.45 per million and 400 output tokens at $0.65 per million would cost $0.00080.

## Check the license

Each model page links to the publisher’s model card, which has the license and any known problems. Read it before you build on a model. Some licenses limit commercial use.
