/** Inline activity mark. Its container must name what is loading. */
export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="spinner size-3.5 shrink-0 rounded-full border-2 border-current border-r-transparent"
    />
  )
}
