'use client'; // for Next.js: this component runs in the browser. Other setups ignore the line.

import { useEffect, useState } from 'react';
import { Spinner } from 'opensuite/spinners';
import './loading-states.css';

// These two stand in for your API: they answer after a while.
const PROJECTS = [
  { id: 'site', name: 'Marketing site', about: 'Next.js · main' },
  { id: 'app', name: 'Mobile app', about: 'Expo · release' },
  { id: 'docs', name: 'Documentation', about: 'Astro · main' },
  { id: 'api', name: 'Billing API', about: 'Node · staging' },
];
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const fetchProjects = () => wait(2600).then(() => PROJECTS);
const deployProject = () => wait(2400);

export default function LoadingStates({ design = 'orbit' }) {
  const [projects, setProjects] = useState(null); // null while they are on their way
  const [deploys, setDeploys] = useState({}); // for each project: 'busy' while it deploys, then 'live'

  const load = async () => {
    setProjects(null);
    setDeploys({});
    setProjects(await fetchProjects());
  };
  useEffect(() => {
    load();
  }, []);

  const deploy = async (id) => {
    setDeploys((all) => ({ ...all, [id]: 'busy' }));
    await deployProject(id);
    setDeploys((all) => ({ ...all, [id]: 'live' }));
  };

  const busy = projects?.find((project) => deploys[project.id] === 'busy');

  return (
    <section className="ls" aria-busy={!projects}>
      <header>
        <h4>Projects</h4>
        <button type="button" onClick={load} disabled={!projects || Boolean(busy)}>
          Refresh
        </button>
      </header>

      {/* 1. In place of what is coming: large, with a line that says what it is waiting for. */}
      {!projects && (
        <div className="ls-wait">
          <Spinner design={design} size={72} label="Fetching your projects" />
          <p>Fetching your projects</p>
        </div>
      )}

      {projects && (
        <ul>
          {projects.map(({ id, name, about }) => (
            <li key={id}>
              <div>
                <b>{name}</b>
                <span>{about}</span>
              </div>
              {/* 2. In a button: small, and in the colour of the label without being told. */}
              <button type="button" disabled={Boolean(deploys[id])} data-live={deploys[id] === 'live' || undefined} onClick={() => deploy(id)}>
                {deploys[id] === 'busy' && <Spinner design={design} size={16} label="Deploying" />}
                {deploys[id] === 'busy' ? 'Deploying' : deploys[id] === 'live' ? 'Live' : 'Deploy'}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 3. In a line of text: it sits on the line like a letter. */}
      <footer>
        {busy ? (
          <>
            <Spinner design={design} size={14} /> Deploying {busy.name}
          </>
        ) : projects ? (
          'Everything is up to date'
        ) : (
          'Connecting'
        )}
      </footer>
    </section>
  );
}
