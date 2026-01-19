import { Link } from 'react-router-dom';
import type { Dream } from '../lib/api';

interface DreamCardProps {
  dream: Dream;
}

export function DreamCard({ dream }: DreamCardProps) {
  const formattedDate = new Date(dream.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link to={`/dreams/${dream.id}`} className="block group">
      <div className="card-hover">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-white group-hover:text-dream-300 transition-colors truncate">
              {dream.title}
            </h3>
            <p className="mt-2 text-white/60 text-sm line-clamp-2">
              {dream.content}
            </p>
            {dream.tags && dream.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {dream.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-dream-500/20 text-dream-300 border border-dream-500/30"
                  >
                    {tag}
                  </span>
                ))}
                {dream.tags.length > 3 && (
                  <span className="text-xs text-white/40">
                    +{dream.tags.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dream-500/20 to-dream-600/20 flex items-center justify-center border border-dream-500/20">
              <svg className="w-5 h-5 text-dream-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
          <span className="text-xs text-white/40">{formattedDate}</span>
          <span className="text-xs text-dream-400 group-hover:text-dream-300 flex items-center gap-1">
            View details
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
