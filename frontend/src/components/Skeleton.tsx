/** Base animated shimmer block */
function Bone({ className = '' }: { className?: string }) {
  return (
    <div
      className={`bg-gray-200 rounded animate-pulse ${className}`}
    />
  )
}

/** Single text line placeholder */
export function SkeletonLine({ className = '' }: { className?: string }) {
  return <Bone className={`h-4 ${className}`} />
}

/** Card-shaped skeleton */
export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-white border border-gray-200 rounded-xl p-4 space-y-3 ${className}`}>
      <Bone className="h-3 w-1/3" />
      <Bone className="h-4 w-full" />
      <Bone className="h-4 w-5/6" />
      <div className="flex gap-2 pt-1">
        <Bone className="h-5 w-16 rounded-full" />
        <Bone className="h-5 w-14 rounded-full" />
      </div>
    </div>
  )
}

/** Dashboard stat card skeleton */
export function SkeletonStat({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-white border border-gray-200 rounded-xl p-5 space-y-3 ${className}`}>
      <Bone className="h-3 w-28" />
      <Bone className="h-8 w-16" />
    </div>
  )
}

/** Table row skeleton */
export function SkeletonTableRow({ cols = 4 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-5 py-3">
          <Bone className={`h-4 ${i === 0 ? 'w-36' : i === cols - 1 ? 'w-16' : 'w-full'}`} />
        </td>
      ))}
    </tr>
  )
}

/** Full page panel skeleton for detail views */
export function SkeletonDetailPanel() {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
            <div className="flex gap-2">
              <Bone className="h-5 w-16 rounded-full" />
              <Bone className="h-5 w-20 rounded-full" />
            </div>
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-5/6" />
            <Bone className="h-4 w-4/6" />
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
            <Bone className="h-4 w-24" />
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-3/4" />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
          <Bone className="h-3 w-16" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-full" />
        </div>
      </div>
    </div>
  )
}

/** Grid of card skeletons */
export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

/** Kanban board skeleton */
export function SkeletonBoard() {
  return (
    <div className="flex gap-4">
      {Array.from({ length: 4 }).map((_, col) => (
        <div key={col} className="flex-shrink-0 w-[272px] space-y-2">
          <Bone className="h-8 rounded-lg" />
          {Array.from({ length: col === 0 ? 3 : col === 1 ? 2 : 1 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Dashboard skeleton */
export function SkeletonDashboard() {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SkeletonStat />
        <SkeletonStat />
        <SkeletonStat />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="px-5 py-4 border-b border-gray-100">
            <Bone className="h-4 w-32" />
          </div>
          <div className="divide-y divide-gray-100">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Bone className="w-8 h-8 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Bone className="h-3 w-3/4" />
                  <Bone className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="px-5 py-4 border-b border-gray-100">
            <Bone className="h-4 w-24" />
          </div>
          <div className="divide-y divide-gray-100">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <div className="flex-1 space-y-2">
                  <Bone className="h-3 w-2/3" />
                  <Bone className="h-3 w-1/3" />
                </div>
                <Bone className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
