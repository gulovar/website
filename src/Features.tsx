import { ShieldCheck, KeyRound, Wallet } from 'lucide-react'

const features = [
  {
    title: 'Zero data retention',
    text: 'We never store your prompts or model responses.',
    icon: ShieldCheck,
  },
  {
    title: 'Anonymous access',
    text: 'Just a secret code and an authenticator app.',
    icon: KeyRound,
  },
  {
    title: 'Pay as you go',
    text: 'Only pay for the tokens you use. No monthly subscription.',
    icon: Wallet,
  },
]

export function Features() {
  return (
    <section className="benefits" aria-label="Our principles">
      <div className="wrap">
        {features.map(({ title, text, icon: Icon }) => (
          <article key={title}>
            <Icon size={28} strokeWidth={1.7} aria-hidden="true" />
            <div>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
