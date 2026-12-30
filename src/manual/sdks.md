# OpenAI SDKs

Gulovar works with any OpenAI SDK. You only change three settings.

| Setting  | Value                                     |
| -------- | ----------------------------------------- |
| Base URL | `{{base}}`                                |
| API key  | A temporary key from the [CLI](/docs/cli) |
| Model    | An ID from the [model library](/models)   |

For the beta API, set `base_url` to `{{beta}}` in the Python example below. In other languages the setting names may differ.

## Step 1: Install the SDK

You also need the `gulovar` command to get an API key. If you don’t have it yet, [install it](/docs#install-the-command-line-tool) first.

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install openai
```

## Step 2: Write the program

```python example.py
import os
from openai import OpenAI

client = OpenAI(
    base_url="{{base}}",
    api_key=os.environ["GULOVAR_API_KEY"],
    max_retries=0,
    timeout=130.0,
)

reply = client.chat.completions.create(
    model="{{model}}",
    messages=[{"role": "user", "content": "Explain DNS in one sentence."}],
    max_tokens=64,
)
print(reply.choices[0].message.content)
```

Two of these settings are easy to overlook. The SDK normally retries a failed request by itself, and since the first attempt may have gone through, a retry can charge you twice. That’s why `max_retries` is zero. A model gets two minutes to answer, so the timeout is a little longer than that.

## Step 3: Run it

```sh
gulovar auth login
export GULOVAR_API_KEY="$(gulovar api-key)"
python example.py
```

The key works for one hour. When it expires, run the first two commands again.

> Don’t put an API key in a website or in an app that you share. Anyone who finds it can spend your credit.

## Handle errors

```python
import openai

try:
    reply = client.chat.completions.create(...)
except openai.APIStatusError as error:
    print("Request failed:", error.status_code)
```

Print the status code and leave out the rest. The full error can contain parts of your request, and you probably don’t want those in a log file. The [troubleshooting](/docs/errors) page explains what each code means.
