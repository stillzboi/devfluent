import { Link } from 'react-router-dom'

const sections = [
  {
    title: 'Study Path',
    description: 'Follow your A2-to-B2 roadmap with short, practical activities.',
    to: '/path',
    label: 'View study path',
  },
  {
    title: 'AI Tutor Chat',
    description: 'Practice conversations and get clear feedback tailored to your level.',
    to: '/chat',
    label: 'Start a conversation',
  },
  {
    title: 'Vocabulary',
    description: 'Build your vocabulary with focused reviews and useful new words.',
    to: '/vocabulary',
    label: 'Review words',
  },
  {
    title: 'Exercises',
    description: 'Strengthen grammar and reading skills with targeted practice.',
    to: '/exercises',
    label: 'Practice now',
  },
  {
    title: 'Speaking',
    description: 'Work on speaking with confidence, one short session at a time.',
    to: '/speaking',
    label: 'Practice speaking',
  },
  {
    title: 'Writing Mock',
    description: 'Practice timed writing tasks and get clear feedback on your response.',
    to: '/mock/writing',
    label: 'Start a writing mock',
  },
  {
    title: 'Interview',
    description: 'Practice common engineering interview questions in English.',
    to: '/interview',
    label: 'Practice an interview',
  },
  {
    title: 'Progress',
    description: 'Keep track of your learning and your next steps toward B2.',
    to: '/progress',
    label: 'View progress',
  },
]

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-gutter-lg px-gutter-md py-gutter-lg sm:px-page-margin sm:py-gutter-xl">
      <section className="flex flex-col gap-gutter-xs">
        <p className="font-mono text-label-sm uppercase tracking-wider text-light-secondary">Your B1 to B2 learning path</p>
        <h1 className="font-headline text-display-lg-mobile text-light-on-surface md:text-headline-lg">
          Small steps. Stronger English.
        </h1>
        <p className="max-w-2xl font-body text-body-md text-light-on-surface-variant">
          Choose a section to build your English skills and keep moving toward B2.
        </p>
      </section>

      <section aria-label="Learning sections" className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ title, description, to, label }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col gap-gutter-sm rounded-default border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg transition-colors duration-state-change hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <h2 className="font-title text-title-md text-light-on-surface">{title}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>
            <span className="mt-auto inline-flex items-center gap-2 pt-gutter-sm font-label text-label-lg text-light-primary">
              {label}
              <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  )
}
