import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt?: string;
};

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; activities: Activity[] };

export default function Activities() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities }) => {
        if (active) setState({ status: 'success', activities });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const detail = error instanceof Error ? `: ${error.message}` : '';
        setState({ status: 'error', message: `Unable to load activities${detail}` });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        <p>Track student activity minutes and points.</p>
        {state.status === 'loading' && <p role="status">Loading activities...</p>}
        {state.status === 'error' && <p role="alert">{state.message}</p>}
        {state.status === 'success' && state.activities.length === 0 && <p>No activities yet.</p>}
        {state.status === 'success' && state.activities.length > 0 && (
          <ul>
            {state.activities.map((activity, index) => (
              <li key={activity._id ?? `${activity.type}-${activity.occurredAt ?? index}`}>
                {activity.type} — {activity.minutes} minutes, {activity.points} points
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
