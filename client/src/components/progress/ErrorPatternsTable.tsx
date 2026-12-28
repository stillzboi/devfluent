import { Link } from 'react-router-dom'
import { formatCount } from '../../lib/plural'
import { Card } from '../ui'
import type { ErrorPattern } from '../../types/progress'

const emptyMessage = 'No error patterns yet. Tutor and evaluation corrections will appear here.'

interface ErrorPatternsTableProps {
  patterns: ErrorPattern[]
}

export function ErrorPatternsTable({ patterns }: ErrorPatternsTableProps) {
  return (
    <Card
      aria-labelledby="error-patterns-title"
      className="overflow-hidden"
      padding="none"
      role="region"
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant px-gutter-md sm:px-gutter-lg py-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface" id="error-patterns-title">
          Frequent Error Patterns
        </h2>
        <Link
          className="inline-flex items-center justify-center rounded-md pointer-coarse:min-h-11 bg-light-primary px-3 py-1.5 font-label text-label-md text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          to="/exercises"
        >
          Train All
        </Link>
      </header>

      <ul className="divide-y divide-light-outline-variant sm:hidden">
        {patterns.length === 0 ? (
          <li className="p-gutter-md font-body text-body-sm text-light-on-surface-variant">
            {emptyMessage}
          </li>
        ) : patterns.map((pattern) => (
          <li className="flex flex-col gap-1 p-gutter-md" key={pattern.id}>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface">{pattern.pattern}</span>
              <span className="font-mono text-label-sm tabular-nums text-light-on-surface-variant">
                {formatCount(pattern.count, 'time')}
              </span>
            </div>
            <p className="font-mono text-label-sm text-light-error">
              <span className="sr-only">Example: </span>{pattern.example}
            </p>
            <p className="font-mono text-label-sm text-light-primary">
              <span className="sr-only">B2 correction: </span>{pattern.correction}
            </p>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <caption className="sr-only">Frequent English error patterns and their B2 corrections</caption>
          <thead className="bg-light-surface-container-low">
            <tr className="border-b border-light-outline-variant">
              <th className="px-gutter-lg py-3 font-mono text-label-sm text-light-on-surface-variant" scope="col">
                Pattern
              </th>
              <th className="px-gutter-lg py-3 font-mono text-label-sm text-light-on-surface-variant" scope="col">
                Example
              </th>
              <th className="px-gutter-lg py-3 font-mono text-label-sm text-light-on-surface-variant" scope="col">
                B2 Correction
              </th>
              <th className="px-gutter-lg py-3 text-right font-mono text-label-sm text-light-on-surface-variant" scope="col">
                Count
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant tabular-nums">
            {patterns.length === 0 ? (
              <tr>
                <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant" colSpan={4}>
                  {emptyMessage}
                </td>
              </tr>
            ) : patterns.map((pattern) => (
              <tr key={pattern.id}>
                <th
                  className="px-gutter-lg py-3 text-left font-label text-label-md text-light-on-surface"
                  scope="row"
                >
                  {pattern.pattern}
                </th>
                <td className="px-gutter-lg py-3 font-mono text-label-sm text-light-error">
                  {pattern.example}
                </td>
                <td className="px-gutter-lg py-3 font-mono text-label-sm text-light-primary">
                  {pattern.correction}
                </td>
                <td className="px-gutter-lg py-3 text-right font-mono text-label-sm text-light-on-surface">
                  {pattern.count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
