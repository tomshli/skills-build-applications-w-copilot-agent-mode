import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Entry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; leaderboard: Entry[] };

export default function Leaderboard() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: Entry[] }>('/api/leaderboard')
      .then(({ leaderboard }) => {
        if (active) setState({ status: 'success', leaderboard });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const detail = error instanceof Error ? `: ${error.message}` : '';
        setState({ status: 'error', message: `Unable to load leaderboard${detail}` });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {state.status === 'loading' && <p role="status">Loading leaderboard...</p>}
        {state.status === 'error' && <p role="alert">{state.message}</p>}
        {state.status === 'success' && state.leaderboard.length === 0 && <p>No leaderboard scores yet.</p>}
        {state.status === 'success' && state.leaderboard.length > 0 && (
          <ol>
            {state.leaderboard.map((entry) => (
              <li key={entry.rank}>
                {entry.teamName} — {entry.totalPoints} points
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
