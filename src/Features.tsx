import { ShieldCheck, BookOpen, Calculator } from 'lucide-react'

const features = [
  {
    title: 'Private inference',
    text: 'Our gateway design keeps prompts and replies in memory only.',
    icon: ShieldCheck,
  },
  {
    title: 'Open weights',
    text: 'Check model cards and licenses from the original publishers.',
    icon: BookOpen,
  },
  {
    title: 'Token pricing',
    text: 'Compare sample input and output costs across models.',
    icon: Calculator,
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
