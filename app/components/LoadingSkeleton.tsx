export function LoadingSkeleton() {
  return (
    <div className="space-y-3 animate-fade-in">
      <div className="shimmer h-5 rounded-lg w-3/4" />
      <div className="shimmer h-4 rounded-lg w-full" />
      <div className="shimmer h-4 rounded-lg w-5/6" />
      <div className="shimmer h-4 rounded-lg w-full" />
      <div className="shimmer h-4 rounded-lg w-2/3" />
      <div className="shimmer h-5 rounded-lg w-1/2 mt-4" />
      <div className="shimmer h-4 rounded-lg w-full" />
      <div className="shimmer h-4 rounded-lg w-4/5" />
      <div className="shimmer h-4 rounded-lg w-full" />
    </div>
  );
}
