# Zero data retention

We don’t store your prompts, the model’s answers, or a history of your requests. We have no account or payment record that connects your name to a prompt.

## How to use Gulovar anonymously

You can [open a wallet](/docs/wallet) without giving us a name, email address, or phone number. Your access code and authenticator are enough. You don’t need a Gulovar account.

If you want to keep your IP address private from us, use [Tor Browser](https://support.torproject.org/tor-browser/security/using-tb-safely/) from your first visit. This only covers what you do in that browser. Your editor and the Gulovar command line tool connect separately. If you want those requests to go through Tor too, make sure each tool is configured to use it before you sign in.

If [cash by mail](/docs/billing#save-your-voucher) is available, you can pay without involving a bank. Put only the cash and the payment reference in the envelope. Keep the voucher code to yourself.

You can also redeem a prepaid voucher from someone else. Whoever bought it, we add the credit to your wallet and delete the voucher. We don’t keep a record of which wallet used it.

## What we store

We keep your balance, a digest of your access code, and your encrypted authenticator secret until you delete the wallet. The digest lets us recognize your access code without storing the code itself. We also keep the most recent 30-second interval for which we accepted an authenticator code so the same code can’t be used twice.

While a payment is pending, we keep the payment method, amount, reference, and a digest of the voucher code. We check the payment with the provider when it sends a notification, when you check the status, or when you redeem the voucher. We don’t save the notification itself.

Once we confirm the payment, we replace that record with the voucher digest and its value. Redeeming the voucher deletes that record. If nobody pays, we cancel the payment and delete its record after about a day. For bitcoin the record also holds the address and amount, and we keep it for about three days in case the payment arrives late. Neither record contains a wallet identifier.

## What we count

We need to know which models people use, so we can decide what to host and how much hardware it needs. For each model, we count four things per week:

|                                    | What it tells us                     |
| ---------------------------------- | ------------------------------------ |
| Requests answered                  | Which models are in demand           |
| Requests the model couldn’t answer | Where we need more capacity or a fix |
| Tokens read                        | How much hardware a model needs      |
| Tokens written                     | How much hardware a model needs      |

We don’t record which wallet sent a request, the IP address it came from, or the day and time. We count in memory and save the numbers once an hour and when the server stops, so they aren’t written alongside the change to your balance. After 52 weeks, we delete them.

The more people use a model, the less these numbers say about any one of them. If a model gets only one request in a week, they show the size of that request. They still don’t say who sent it or what it was about.

We can also count how many wallets exist, because we store them.

## What we keep in memory

Some things only need to exist for a short time. We keep those in memory and don’t write them to disk. They disappear when they expire, or when the server restarts. The exception is the usage counts, which we [save per week](#what-we-count).

|                                    | Kept for                     |
| ---------------------------------- | ---------------------------- |
| Your request and its answer        | As long as the request takes |
| Unfinished wallet setup            | 15 minutes                   |
| Open wallet session                | 15 minutes                   |
| API key                            | One hour                     |
| Count of failed sign-ins           | One minute                   |
| Usage counts that aren’t saved yet | Up to one hour               |

## How we charge you without a record

Your [API key](/docs/wallet) tells the gateway which balance to check. The model reports how many tokens it read and wrote. We use those counts to calculate the price and subtract it from that balance.

If a request costs one cent and you had $5.00, the wallet now holds $4.99. There’s no entry for that cent. We don’t save the price, the time of the request, or your IP address. The model and token counts are added to that model’s [weekly counts](#what-we-count), without your wallet.

## If someone asks for your data

A court or the police can order a company to hand over what it knows about a person. If we get a valid order, we have to comply with it. But we can only hand over what we have, so it helps to know what that is.

We don’t have your questions, the answers, or a list of your requests. We don’t have your name or your IP address either. What we do have is a list of wallets. For each one, it shows the balance, the time of the last accepted authenticator code, and two values that we can’t turn back into your credentials. One is the digest of your access code. The other is your authenticator secret, encrypted with a key that is made from your access code. We don’t store that code, so we can’t decrypt the secret, even if we’re ordered to.

We also have the [weekly counts](#what-we-count) for each model. They don’t show which wallets sent the requests.

None of this says who owns a wallet. Even if someone already has your access code and asks us about it, all we could find is a balance and the time a code was last used to open that wallet. There’s no name, no location, and nothing about what you asked.

Two things can point to a person, and both happen outside your wallet. One is a pending payment, because we have a reference that the payment provider may be able to connect to whoever paid. If you’d rather avoid that, pay with cash by mail where it’s available. There is no payment provider involved, and [How to use Gulovar anonymously](#how-to-use-gulovar-anonymously) explains how it works. The other is a message to us, because then we have what you wrote and the address you sent it from.

This is why we keep so little in the first place. We can’t hand over what we never saved.

## What others can see

Gulovar keeps no conversation history. Your editor may save a copy on your device. If you’d like to keep conversations off your device too, check your editor’s history settings.

If you connect directly, your internet provider can see that you’re using Gulovar. Our server sees your IP address while you’re connected. We don’t store it.

If you pay by card or Apple Pay, your bank can link the purchase to you. We don’t send payment providers your wallet identifier or your questions. [Bitcoin transactions are public](https://bitcoin.org/en/protect-your-privacy), and a postmark can reveal where and when you mailed cash. Someone who can see both a payment and a connection may be able to match them by timing.

Our [privacy policy](/legal/privacy) covers payment records, support correspondence, and the other information we handle outside a model request.
