# Confidential computing

How we protect your request while a model is reading it, and where that protection ends.

## The problem

HTTPS protects your request while it travels to us, but a model can’t read encrypted text. At some point, a server has to decrypt your request to answer it. Normally, whoever controls the hardware could look into the server’s memory at that moment and read it.

## Our design

We don’t want your privacy to depend on one lock. Gulovar is made up of several machines, and we design each one as if the network, the disk, and the host it runs on could be in someone else’s hands.

The gateway runs in protected virtual machines using AMD SEV-SNP, a feature of the processor that encrypts the private memory of a virtual machine. The software that manages the physical server can start and stop our machine, but if it reads that memory, it only sees encrypted data.

If you want to know how the processor does this, AMD explains it in its [SEV documentation](https://www.amd.com/en/developer/sev.html).

## A machine has to prove itself first

Encrypted memory doesn’t help much if the machine is running the wrong software. So before we trust a machine with anything secret, we ask it to prove what it is. This is called remote attestation.

The processor measures the software a virtual machine starts from and puts the result in a signed report. The signature shows that the report comes from a genuine AMD processor, and the measurement works like a fingerprint. If someone changes the software that was measured, the fingerprint changes too. We check the report from outside the machine and compare it with what we expect.

If you’d like to see the general model behind this, it’s described in [RFC 9334](https://www.rfc-editor.org/rfc/rfc9334.html).

## The disk stays locked until then

The whole disk of the virtual machine is encrypted, and the encryption happens inside the machine itself. The host only ever stores encrypted blocks. Someone who copies the disk, or takes the drive out of the server, can’t read it without the key.

The machine can’t unlock its own disk, because the key isn’t stored with it. A start goes like this:

1. The processor starts the virtual machine in encrypted memory and measures it.
2. The machine asks the processor for a signed report and sends it to us.
3. We check the signature and compare the measurement with the software we meant to run.
4. Only if both are right do we release the key, and the machine unlocks its disk.

If the check fails, there is no key. The machine stays locked, and it can’t serve requests. We’d rather have a machine that doesn’t start than one we can’t vouch for.

## Machines don’t trust the network

Inside Gulovar, every connection between services uses mutual TLS. With the TLS your browser uses, only the server proves who it is. With mutual TLS, both sides do, and everything they send each other is encrypted.

Being on our internal network therefore doesn’t get you anything by itself. Someone who taps a cable between two machines sees encrypted traffic. Someone who connects a machine of their own can’t talk to our services, because it has no certificate they accept.

## What each layer is for

Each layer covers something the others don’t:

| If someone                         | What stands in the way                    |
| ---------------------------------- | ----------------------------------------- |
| Reads memory from the host         | Memory encryption in the processor        |
| Copies or removes a disk           | Disk encryption inside the machine        |
| Starts a modified machine          | Attestation, which withholds the disk key |
| Listens on the internal network    | Mutual TLS between services               |
| Pretends to be one of our services | Certificates, checked on both sides       |

And if all of that fails, there should still be little to find. We [don’t store your prompts or answers](/docs/retention), so an unlocked disk doesn’t hold a history of what you asked.

## What we’re working towards

These are goals. We’ll move them up this page when they’re true:

- **Checks you can do yourself.** Today we check the attestation report, and you have to trust that we do. We want your own computer to check it before it sends a request.
- **Software you can compare.** A fingerprint only means something if you know what it belongs to. We want to publish the measurements we expect, and make our builds reproducible so others can arrive at the same ones.
- **Certificates tied to attestation.** A service should only get its certificate after its machine has passed the check, and that certificate should expire quickly.
- **No way in for us.** A running machine shouldn’t have a remote login, for us or anyone else. To change something, we should have to start a new machine that passes the check again.
- **Only the access it needs.** Each service should reach only the services it depends on, so breaking into one doesn’t open the rest.

## The hard parts

Encrypted memory is meant to keep your request from the data center operator and from our own staff. It doesn’t protect it from everything, and four problems need more than that.

The first is our own software. The gateway and the model have to read your request to answer it, and encryption can’t change that. Someone who breaks into that software could read requests while they’re being answered, and you have to trust us to run the software we describe. What we can do is give them as little as possible to hold on to. Read more about our [privacy principles](/docs/principles).

The second is everything in front of the machine. Large services usually decrypt traffic at a load balancer and pass it on from there, which gives your request one more place to leak. In our design, the connection stays encrypted until it’s inside the protected machine. Anything in front of it can pass the traffic along, but can’t read it.

The third is someone who can open the server and attach their own hardware. Researchers have broken SEV-SNP by placing a small device between the processor and its memory, in attacks called [Battering RAM](https://batteringram.eu/) and [TEE.fail](https://tee.fail/). These attacks can also undermine attestation, which our disk keys depend on. They need physical access, so who can reach the server still matters.

The fourth is the GPU, and this one isn’t solved yet. SEV-SNP protects the memory of the processor, while a GPU has memory of its own. Some newer GPUs can protect that memory too, and NVIDIA describes how in its [confidential computing documentation](https://docs.nvidia.com/confidential-computing/index.html). We don’t claim that protection today. When we can, this page will say so.
