export default function LoadingSkeleton() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center px-4">
      <div className="w-full max-w-3xl space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 rounded-lg w-1/3" />
        <div className="h-32 bg-gray-200 rounded-xl" />
        <div className="h-32 bg-gray-200 rounded-xl" />
      </div>
    </div>
  );
}
