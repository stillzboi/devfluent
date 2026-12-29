import { Skeleton } from '../ui'

/** Stands in for a page inside the app, under the navigation bar. */
export function PageLoading() {
  return (
    <div
      className="skeleton-page mx-auto flex w-full max-w-7xl flex-col gap-gutter-lg px-gutter-md py-gutter-lg sm:px-page-margin"
      role="status"
    >
      <span className="sr-only">Loading page</span>
      <div className="flex flex-col gap-gutter-sm">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-8 w-64 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <Skeleton className="h-80 rounded-default lg:col-span-8" />
        <Skeleton className="h-48 rounded-default lg:col-span-4" />
      </div>
    </div>
  )
}
