import { Card, Skeleton } from '../ui'

export function PathSkeleton() {
  return (
    <div className="flex flex-col gap-gutter-lg" role="status">
      <span className="sr-only">Loading study path</span>
      <Card className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-8 w-96 max-w-full" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </Card>
      <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-7">
          <Skeleton className="h-10 w-72 max-w-full rounded-md" />
          {[0, 1, 2].map((unit) => (
            <Card className="flex flex-col gap-gutter-sm" key={unit}>
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-3/5" />
            </Card>
          ))}
        </div>
        <Card className="flex flex-col gap-gutter-md lg:col-span-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-24 w-full rounded-default" />
          <Skeleton className="h-10 w-full rounded-md" />
        </Card>
      </div>
    </div>
  )
}
