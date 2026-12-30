export function SkeletonCard() {
  return (
    <div className="bg-white border border-line overflow-hidden animate-pulse">
      <div className="h-52 bg-surface-contrast" />
      <div className="p-5 space-y-3">
        <div className="h-5 bg-surface-contrast w-2/3" />
        <div className="h-3.5 bg-surface-alt w-1/2" />
        <div className="border-t border-line pt-3 space-y-2">
          <div className="h-3 bg-surface-alt w-full" />
          <div className="h-3 bg-surface-alt w-full" />
          <div className="h-3 bg-surface-alt w-3/4" />
        </div>
        <div className="h-6 bg-surface-contrast w-1/2 mt-3" />
        <div className="flex gap-2.5 pt-2">
          <div className="h-10 bg-surface-contrast rounded-[24px] flex-1" />
          <div className="h-10 bg-surface-alt rounded-[24px] w-28" />
        </div>
      </div>
    </div>
  );
}
