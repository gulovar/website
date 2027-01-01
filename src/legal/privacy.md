# Privacy policy

This policy describes the personal data Gulovar processes, why, and for how long. Last updated 30 December 2026.

## Who is responsible

Gulovar operates this website. Send privacy questions and requests to [beta@gulovar.com](mailto:beta@gulovar.com).

## Prompts and answers

We process the text you submit, your model settings, and the model’s answer in memory to carry out your request. We need this to perform our agreement with you (GDPR article 6(1)(b)).

We don’t write prompts, answers, tool arguments, or individual usage records to disk, and we don’t use them to train models. The gateway releases them once the request finishes. [Zero data retention](/docs/retention) describes this in detail.

Your text can contain personal data about you or someone else. Only submit it if you’re allowed to.

## Usage counts

For each model, we count the answered requests, failed requests, and tokens read and written each week. We use these counts to decide which models to host and how much capacity they need, which is our legitimate interest (article 6(1)(f)). We don’t record which wallet sent a request, the IP address it came from, or the day and time. We delete the counts after 52 weeks. [What we count](/docs/retention#what-we-count) describes them in detail.

## Wallet data

We keep the following until you delete the wallet, because we can’t provide the service without it (article 6(1)(b)):

- a digest of your access code
- your authenticator secret, encrypted with a key derived from the access code
- the last time step accepted from your authenticator
- your balance

## Payments and vouchers

When you start a payment here, we store a digest of the voucher, the payment method, a payment reference, and the amount. We need these to match your payment to the voucher (article 6(1)(b)). We don’t store which wallet started the payment. Once the payment is confirmed, that record is replaced by a digest of the voucher and its value. Redeeming the voucher removes the rest, and we don’t record which wallet redeemed it.

Depending on the method you choose, a card processor or a Bitcoin payment server handles the payment and keeps its own records. If you send cash, the envelope can show who sent it. We may also have to keep records of sales for tax purposes (article 6(1)(c)), for as long as tax law requires.

## Sessions and failed sign-ins

Unfinished wallet setups and wallet sessions expire after 15 minutes, and API keys after one hour. These records are held in memory only.

We also count failed authentication attempts per wallet for one minute. This protects wallets against guessing, which is our legitimate interest and yours (article 6(1)(f)).

## IP addresses

Your device sends an IP address with every connection, because the internet can’t deliver a reply without one. The gateway doesn’t store it.

## When you write to us

If you email us, we process your address and message to answer you. We do this to perform our agreement with you or because we have a legitimate interest in handling your message (article 6(1)(b) and (f)). We keep the correspondence for as long as we need it to deal with your message and any legal claim or obligation connected to it.

An email can reveal who owns a wallet. Leave out anything that connects the two unless we need it to help you.

## Who receives data

GitHub Pages hosts the public website and [logs visitor IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection). Cloudflare processes network requests to the site under its [privacy policy](https://www.cloudflare.com/privacypolicy/). Our email provider handles messages you send us. We may have to disclose data if the law compels us, and we can only disclose what we hold.

We don’t sell data. The models run on our own runtime, so their publishers don’t receive your requests. The website loads no analytics, advertising, or third-party fonts.

Card payments are processed by Stripe. Stripe and any other payment provider or voucher seller you use process your data under their own privacy policies. We don’t tell them which wallet you use. Stripe’s script loads only when you choose to pay by card or Apple Pay. It then connects your browser to Stripe, which sees your IP address and may run a fraud check by hCaptcha.

## Your rights

Under the GDPR you can ask for access, correction, erasure, restriction, and portability of your personal data, and you can object to processing based on a legitimate interest.

We usually can’t tell which wallet is yours, so we may be unable to act on a request about wallet data unless you give us information that identifies it (article 11). You don’t need us to delete a wallet: open Wallet settings and choose Delete wallet.

You can complain to the [Autoriteit Persoonsgegevens](https://www.autoriteitpersoonsgegevens.nl/), the Dutch data protection authority, or to the authority in the country where you live.

## Do you have to provide data?

No law requires it. Without the wallet data and your request text, we can’t open a wallet or generate an answer. We make no decisions about you based solely on automated processing that have legal or similarly significant effects.

## Changes

We publish changes to this policy on this page and update the date at the top.
