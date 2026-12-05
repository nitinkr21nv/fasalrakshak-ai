import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta('Page Not Found');
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="font-mono-data text-xs font-semibold uppercase tracking-widest text-[#647D42]">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[#183B29]">Page not found</h1>
      <p className="mt-2 text-sm text-[#202820]/75">
        The page you requested does not exist. Return to the homepage or open Crop Doctor.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[#183B29] px-5 py-2.5 text-sm font-semibold text-[#F7F5EC]"
        >
          Back to Home
        </Link>
        <Link
          to="/diagnose"
          className="inline-flex min-h-[44px] items-center rounded-md border border-[#D5DEC6] bg-white px-5 py-2.5 text-sm font-semibold text-[#183B29]"
        >
          Open Crop Doctor
        </Link>
      </div>
    </div>
  );
}
