
"use client";

export default function ErrorUI({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="space-y-3 p-8">
      <p className="text-red-600">Có lỗi: {error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="rounded border px-3 py-1 text-sm"
      >
        Thử lại
      </button>
    </div>
  );
}