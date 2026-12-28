import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  _id?: string;
  name: string;
  mascot?: string;
  members: string[];
};

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; teams: Team[] };

export default function Teams() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams }) => {
        if (active) setState({ status: 'success', teams });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const detail = error instanceof Error ? `: ${error.message}` : '';
        setState({ status: 'error', message: `Unable to load teams${detail}` });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {state.status === 'loading' && <p role="status">Loading teams...</p>}
        {state.status === 'error' && <p role="alert">{state.message}</p>}
        {state.status === 'success' && state.teams.length === 0 && <p>No teams yet.</p>}
        {state.status === 'success' && state.teams.length > 0 && (
          <ul>
            {state.teams.map((team, index) => (
              <li key={team._id ?? `${team.name}-${index}`}>
                <strong>{team.name}</strong>
                {team.mascot && ` — ${team.mascot}`}
                {team.members.length > 0 && `; members: ${team.members.join(', ')}`}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
