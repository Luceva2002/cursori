import { useEffect, useRef, useState } from 'react';
import VoiceAssistant from './examples/VoiceAssistant.jsx';
import LoadingStates from './examples/LoadingStates.jsx';
import Landing from './examples/Landing.jsx';
import voiceCode from './examples/VoiceAssistant.jsx?raw';
import voiceStyle from './examples/voice-assistant.css?raw';
import loadingCode from './examples/LoadingStates.jsx?raw';
import loadingStyle from './examples/loading-states.css?raw';
import landingCode from './examples/Landing.jsx?raw';
import landingStyle from './examples/landing.css?raw';
import { CURSORS, ORBS, SPINNERS } from './catalog.js';
import { exampleParts, shadcnAdd } from '../agents/docs.js';
import { EXAMPLES } from './examples.js';
import { Code, Crumbs, Install, QUIET, Tabs, Thumb, useAutoplay } from './parts.jsx';

/** What each example is made of: the thing itself, the files to copy, and what can be swapped on it with one prop. */
const MADE = {
  voice: {
    Piece: VoiceAssistant,
    prop: 'design',
    picks: ['glass', 'fur', 'buddy', 'holo', 'beads', 'voxel'].map((id) => ORBS.find((spec) => spec.id === id)),
    family: 'orbs',
    files: [
      ['VoiceAssistant.jsx', voiceCode],
      ['voice-assistant.css', voiceStyle],
    ],
  },
  loading: {
    Piece: LoadingStates,
    prop: 'design',
    picks: ['orbit', 'eyes', 'hourglass', 'sprout', 'cradle', 'puzzle'].map((id) => SPINNERS.find((spec) => spec.id === id)),
    family: 'spinners',
    files: [
      ['LoadingStates.jsx', loadingCode],
      ['loading-states.css', loadingStyle],
    ],
  },
  landing: {
    Piece: Landing,
    prop: 'pack',
    picks: ['gem', 'fur', 'gold', 'holo', 'slime', 'lava'].map((id) => CURSORS.find((spec) => spec.id === id) ?? { id, name: id[0].toUpperCase() + id.slice(1) }),
    family: 'cursors',
    files: [
      ['Landing.jsx', landingCode],
      ['landing.css', landingStyle],
    ],
  },
};

/** True from the first time the element comes near the screen: an example starts when it is reached, not before. */
function useReached(where) {
  const [reached, setReached] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setReached(true), { threshold: 0.2 });
    watcher.observe(where.current);
    return () => watcher.disconnect();
  }, [where]);
  return reached;
}

/**
 * Until someone touches an example it shows itself: the button that starts it is pressed for them, again every `every` seconds.
 * `steps` are the presses of one round: after how many seconds, and on what.
 */
function useSelfStart(stage, on, steps, every) {
  useEffect(() => {
    const room = stage.current;
    if (!on || QUIET || !room) return undefined;
    let timers = [];
    const round = () => {
      timers = steps.map(([seconds, selector]) =>
        setTimeout(() => {
          const button = room.querySelector(selector);
          if (button && !button.disabled) button.click();
        }, seconds * 1000),
      );
    };
    round();
    const again = setInterval(round, every * 1000);
    const hands = (event) => {
      if (!event.isTrusted) return;
      timers.forEach(clearTimeout);
      clearInterval(again);
    };
    room.addEventListener('pointerdown', hands);
    room.addEventListener('keydown', hands);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(again);
      room.removeEventListener('pointerdown', hands);
      room.removeEventListener('keydown', hands);
    };
  }, [stage, on, steps, every]);
}

const STARTS = {
  // one exchange lasts about ten seconds: it rests before the next
  voice: { every: 18, steps: [[1.4, '.va-talk']] },
  // the projects arrive by themselves; then two deploys, and a refresh that starts the round again
  loading: {
    every: 15,
    steps: [
      [4, 'li:nth-child(1) button'],
      [7.6, 'li:nth-child(3) button'],
      [12.4, 'header button'],
    ],
  },
  landing: { every: 60, steps: [] },
};

function Files({ files }) {
  const [at, setAt] = useState(0);
  return (
    <>
      <p className="note">Two files. Put them side by side in your project: they run as they are.</p>
      <div className="files" role="group" aria-label="Files to copy">
        {files.map(([name], index) => (
          <button key={name} className="chip" type="button" aria-pressed={index === at} onClick={() => setAt(index)}>
            {name}
          </button>
        ))}
      </div>
      <Code text={files[at][1]} />
    </>
  );
}

function Example({ example }) {
  const { Piece, prop, picks, family, files } = MADE[example.id];
  const [pick, setPick] = useState(picks[0].id);
  const stage = useRef(null);
  const reached = useReached(stage);
  const start = STARTS[example.id];
  useSelfStart(stage, reached, start.steps, start.every);
  // on the landing a cursor moves and clicks by itself until the real one comes in, so it is alive on a phone too
  useAutoplay(stage, { pack: pick, clicks: true, on: example.id === 'landing' && reached });
  return (
    <section className="example" id={`example-${example.id}`}>
      <h2 className="shelf">
        <span>
          {example.name}. <i>{example.note}</i>
        </span>
      </h2>
      <Tabs
        preview={
          <>
            <div className={`stage example-stage case example-${example.id}`} ref={stage}>
              {/* it starts when it is reached: what it does on arrival is part of the example */}
              {reached && <Piece {...{ [prop]: pick }} />}
              {example.say && (
                <div className="stage-copy">
                  <p>{example.say}</p>
                  <p className="stage-hint">{example.hint}</p>
                </div>
              )}
            </div>
            <div className="example-foot">
              <span>{example.swap}</span>
              {picks.map((spec) => (
                <button key={spec.id} className="chip" type="button" aria-pressed={spec.id === pick} onClick={() => setPick(spec.id)}>
                  <Thumb family={family} id={spec.id} />
                  {spec.name}
                </button>
              ))}
              <a className="go" href={`#${family}`}>
                {example.more} <b aria-hidden="true">›</b>
              </a>
            </div>
          </>
        }
        code={
          <>
            <p className="note">Copy the two files below, or let the shadcn CLI bring them with what they need:</p>
            <Code text={shadcnAdd(exampleParts(example.id).item)} />
            <Files files={files} />
          </>
        }
      />
    </section>
  );
}

/** The examples: three screens a real product has, each built with the pieces of the library and ready to copy. */
export default function ExamplesPage({ at }) {
  // an address like #examples/loading opens the page at that example
  useEffect(() => {
    if (at) document.getElementById(`example-${at}`)?.scrollIntoView();
  }, [at]);
  return (
    <>
      <div className="head">
        <Crumbs family={{ id: 'examples', name: 'Examples' }} />
        <div className="head-row">
          <h1>
            Three real screens, <em>ready to copy</em>.
          </h1>
        </div>
        <p className="lede">What the pieces are for, put to work: a voice assistant, a list that loads, the top of a landing page. Each one is a component and a stylesheet. Install the package, copy the two files, and it runs.</p>
        <Install needs="three" />
      </div>
      {EXAMPLES.map((example) => (
        <Example key={example.id} example={example} />
      ))}
    </>
  );
}
