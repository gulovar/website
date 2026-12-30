# Confidential computing

How we plan to protect your request while a model is reading it.

## The problem

HTTPS protects your request while it travels to us, but a model can’t read encrypted text. At some point, a server has to decrypt your request to answer it. Normally, whoever controls the hardware could look into the server’s memory at that moment and read it.

## Our design

We plan to run the gateway in protected virtual machines using AMD SEV-SNP, a feature of the processor that encrypts the private memory of a virtual machine. If someone with access to the physical server looks at that memory, they only see encrypted data.

If you want to know how the processor does this, AMD explains it in its [SEV documentation](https://www.amd.com/en/developer/sev.html).

## The hard parts

Encrypted memory protects your request from the data center operator, from our own staff, and from anyone who breaks into the physical server. It doesn’t protect it from everything, and three problems need more than that.

The first is our own software. The gateway and the model have to read your request to answer it, and encryption can’t change that. Someone who breaks into that software could read requests while they’re being answered, and you have to trust us to run the software we describe. What we can do is give them as little as possible to hold on to. Read more about our [privacy principles](/docs/principles).

The second is everything in front of the machine. Large services usually decrypt traffic at a load balancer and pass it on from there, which gives your request one more place to leak. In our design, the connection stays encrypted until it’s inside the protected machine. Anything in front of it can pass the traffic along, but can’t read it.

The third is the GPU, and this one isn’t solved yet. SEV-SNP protects the memory of the processor, while a GPU has memory of its own. Some newer GPUs can protect that memory too, and NVIDIA describes how in its [confidential computing documentation](https://docs.nvidia.com/confidential-computing/index.html). We don’t claim that protection today. When we can, this page will say so.
