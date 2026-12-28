import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = {
  _id?: string;
  title: string;
  focus?: string;
  reason?: string;
};

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; suggestions: Workout[] };

const userEmail = 'mona@example.com';

export default function Workouts() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
      .then(({ suggestions }) => {
        if (active) setState({ status: 'success', suggestions });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const detail = error instanceof Error ? `: ${error.message}` : '';
        setState({ status: 'error', message: `Unable to load workout suggestions${detail}` });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {state.status === 'loading' && <p role="status">Loading workout suggestions...</p>}
        {state.status === 'error' && <p role="alert">{state.message}</p>}
        {state.status === 'success' && state.suggestions.length === 0 && <p>No workout suggestions yet.</p>}
        {state.status === 'success' && state.suggestions.length > 0 && (
          <ul>
            {state.suggestions.map((workout, index) => (
              <li key={workout._id ?? `${workout.title}-${index}`}>
                <strong>{workout.title}</strong>
                {workout.focus && ` — ${workout.focus}`}
                {workout.reason && `: ${workout.reason}`}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
