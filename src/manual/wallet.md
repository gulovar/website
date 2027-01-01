# Set up a wallet

Choose **Get started** to set up a wallet. If you see the closed beta invitation, select **Explore a sample wallet** to try these steps without real credentials.

You don’t need a Gulovar account. Your wallet holds your credit, and you open it with a random access code and an authenticator app on your phone or computer. We don’t attach a name or email address to the wallet.

> ### We can’t recover a lost wallet
>
> Back up your access code and your authenticator setup key before you add credit. If you lose access to either one, we can’t restore the wallet or its balance. Even a receipt can’t prove which wallet is yours, because [payments buy vouchers](/docs/billing#save-your-voucher).

## Step 1: Save your access code

The first screen shows your access code. Copy it into a new login in your password manager, such as 1Password, before you choose **Continue**. You need it again in step 2. We don’t store the code itself, so this is the only time we can show it to you.

![The first setup screen shows a sample access code beside a copy button.](/guides/wallet-code.png)

## Step 2: Pair your authenticator

Scan the QR code with your authenticator app, then enter your saved access code and the six-digit code that the app shows. The wallet only opens if the access code is the one from step 1. On a phone, choose **Open in your authenticator app**, or open **Use a setup key instead** and copy the key into the app.

1Password can also hold the one-time code. Its browser extension may offer to save the code when the QR code appears. Check that it picks the login from step 1. If it asks to overwrite a code, cancel, or you lock yourself out of another wallet. This is convenient, but anyone who gets into your 1Password account then has both factors. Use a separate authenticator app if you want to keep them apart.

![Authenticator pairing with an example QR code and an empty six-digit field.](/guides/wallet-pair.png)

Save the setup key as well, in a different place from your access code. If you lose or replace your phone, the setup key is how you get your authenticator back.

You have 15 minutes to finish the setup. If you run out of time, nothing is lost. Remove the entry from your authenticator and start again.

## Step 3: Check your backup

The best time to find out that a backup doesn’t work is while the wallet is still empty. Try it now, before you add credit:

1. Choose **Lock wallet**.
2. Wait for your authenticator to show a new code. Each code works only once.
3. Choose **Unlock wallet** and sign in with the access code from your password manager.

![The unlock screen asks for a saved access code and a fresh authenticator code.](/guides/wallet-unlock.png)

If the wallet opens, your access code and your authenticator both work, and you can safely [add credit](/docs/billing).

## Step 4: Use your wallet

You spend your credit from your terminal or editor, not on this site. Follow the [quickstart](/docs) to install the command line tool and run `gulovar auth login`.

## Delete your wallet

Open the settings icon next to the wallet title and choose **Delete wallet**. This is permanent. It ends all your API keys, and any credit left in the wallet is lost. A voucher that you haven’t redeemed yet isn’t part of the wallet, so you can still use it in another one.
