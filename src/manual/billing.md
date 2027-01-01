# Credit and pricing

The public site shows sample prices. You can only pay on it once wallets are open.

## Save your voucher

If you receive a prepaid voucher, save it in a password manager. Anyone with the code can redeem it once. When voucher redemption is enabled, [open your wallet](/docs/wallet), choose **Add credit** and enter the voucher code.

## After you add credit

Your credit works as soon as it is in your wallet. Sign in from your terminal with the same access code and a new six-digit code:

```sh
gulovar auth login
```

The [quickstart](/docs) covers the installation and your first question.

## How pricing works

Models read and write text in small pieces called tokens. You pay for the tokens you send and for the tokens you get back, and each has its own price. The [model library](/models) lists both prices for every model, in US dollars per million tokens.

Here is what one request costs with a model that charges $0.45 for input and $0.65 for output:

|                               | Tokens | Cost     |
| ----------------------------- | ------ | -------- |
| Input: what you send          | 1,200  | $0.00054 |
| Output: what the model writes | 400    | $0.00026 |
| Total                         | 1,600  | $0.00080 |

Keep in mind that editors often send the same files and the earlier messages again with every question. A long conversation gets more expensive as it goes on, even if your questions stay short.

## See what a request cost

We [update your balance without keeping a request history](/docs/retention#how-we-charge-you-without-a-record), so there’s no usage page to look at. The response itself has the numbers. Add `--json` to see them:

```sh
gulovar chat -m {{alias}} --json 'Hello'
```

The token counts are under `usage`, as `prompt_tokens` and `completion_tokens`.

## If you run low

Before we run a request, we check that your balance covers the longest reply you allow. If it doesn’t, we stop there. You get error `402`, and you don’t pay anything. You can add credit, or lower the output limit so that the request fits.
