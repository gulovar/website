# Troubleshooting

Find out what went wrong and fix it.

## Error codes

| Code  | Meaning                                                 | Fix                                                           |
| ----- | ------------------------------------------------------- | ------------------------------------------------------------- |
| `400` | Something in the request is wrong                       | Check the model ID. Keep the output limit between 1 and 8,192 |
| `401` | Your API key is wrong or expired                        | Run `gulovar auth login` and restart the program              |
| `404` | The address is wrong                                    | Look for a missing `/v1`, or a double `/v1/v1`                |
| `413` | The request is larger than 256 KiB                      | Send fewer files or start a new conversation                  |
| `429` | Another request is running, or sign-in failed too often | Wait for the request to finish, or wait a minute              |
| `502` | The model didn’t give a usable answer                   | Try another model                                             |
| `503` | No model is running on this server                      | Try again later                                               |

## Connection problems

Start by listing the models. This checks the CLI’s connection to the default API. If you’re using the beta API in an editor or SDK, also check that its base URL is `{{beta}}`.

```sh
export GULOVAR_BASE_URL='{{base}}'
gulovar models
```

If your terminal says `command not found`, the tool isn’t on your path. This often happens in a new terminal window. Add it again:

```sh
export PATH="$HOME/.local/bin:$PATH"
```

To make that permanent, put the same line in `~/.zshrc` or `~/.bashrc`.

## A program stops working after an hour

Its API key expired. Quit the program, run `gulovar auth login`, and start it again. If the program reads `GULOVAR_API_KEY`, you need to set that variable again too.

## Error 429, but you sent one request

Your editor probably sent another one. Some editors make extra requests in the background, for example to come up with a title for the conversation. Wait a moment and try again.

## The answer appears all at once

This is how it works today. We send the answer when the model has finished, even if your program asks for streaming. It can take up to two minutes, so set your timeout a little higher than that.

## Contact us

We can’t look up your request, because we don’t have it. What helps us most is a way to see the problem ourselves. Try to repeat it with a made-up question, then [report on GitHub](https://github.com/gulovar/website/issues) the error code, the model ID, and the name of your program. Please leave out your codes and API keys.
