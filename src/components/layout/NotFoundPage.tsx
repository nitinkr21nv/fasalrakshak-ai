import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageBanner } from '../ui/Primitives';

export function NotFoundPage() {
  usePageMeta('Page Not Found');
  return (
    <div>
      <PageBanner
        eyebrow="404"
        title="Page Not Found"
        description="The page you requested does not exist. Return to the homepage or open Guided Crop Doctor."
      />
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#D4F45B] px-6 py-2.5 text-sm font-semibold text-[#101810] hover:bg-[#c8eb43]"
          >
            Back to Home
          </Link>
          <Link
            to="/diagnose"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#D9DFCE] bg-white px-6 py-2.5 text-sm font-semibold text-[#183B29]"
          >
            Open Crop Doctor
          </Link>
        </div>
      </div>
    </div>
  );
}
