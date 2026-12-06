'use client';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-[#DCE1E5] bg-[#FFFFFF] p-6">
      <h2 className="text-lg font-semibold text-[#B9473E]">
        Something went wrong
      </h2>
      <p className="mt-2 text-sm text-[#64748B]">
        {error.message || 'An unexpected error occurred while loading this view.'}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-md bg-[#263746] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#202B35]"
      >
        Try again
      </button>
    </div>
  );
}
