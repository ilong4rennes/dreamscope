import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDreams, type Dream, ApiError } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import { DreamCard } from '../components/DreamCard';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function DreamsPage() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDreams = async () => {
      try {
        const data = await getDreams();
        setDreams(data);
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          logout();
          navigate('/login');
        } else if (err instanceof Error) {
          setError(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDreams();
  }, [logout, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Your Dreams</h1>
          <p className="mt-1 text-white/60">Record and analyze your dream experiences</p>
        </div>
        <Link to="/dreams/new" className="btn-primary inline-flex items-center gap-2 self-start">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Dream
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 mb-6">
          {error}
        </div>
      )}

      {/* Dreams Grid */}
      {dreams.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dreams.map((dream) => (
            <DreamCard key={dream.id} dream={dream} />
          ))}
        </div>
      ) : (
        <div className="card text-center py-16">
          <div className="w-20 h-20 mx-auto rounded-full bg-dream-500/10 flex items-center justify-center mb-6">
            <svg className="w-10 h-10 text-dream-400/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No dreams yet</h3>
          <p className="text-white/60 mb-6 max-w-sm mx-auto">
            Start recording your dreams to uncover patterns and gain insights into your subconscious mind.
          </p>
          <Link to="/dreams/new" className="btn-primary inline-flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Record Your First Dream
          </Link>
        </div>
      )}
    </div>
  );
}
