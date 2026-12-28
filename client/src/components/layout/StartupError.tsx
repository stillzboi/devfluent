interface StartupErrorProps {
  title: string
  message: string
  details?: string[]
}

export function StartupError({ title, message, details = [] }: StartupErrorProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-light-surface px-gutter-md py-gutter-xl text-light-on-surface">
      <div
        className="flex w-full max-w-md flex-col gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg"
        role="alert"
      >
        <h1 className="font-headline text-headline-md">{title}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">{message}</p>
        {details.length > 0 && (
          <ul className="flex flex-col gap-1 font-mono text-mono-md">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
