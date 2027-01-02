import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { FAMILIES, ORBS, ORB_STATES } from './catalog.js';
import { Check, Code, Empty, Head, More, PKG, Pager, Range, Shelf, Sources, Table, Tabs, Toolbar, matches } from './parts.jsx';

const FAMILY = FAMILIES[2];

// three.js comes with the orbs and only when one is shown: the cursors and their effects never pay for it
const VoiceOrb = lazy(() => import('../src/orbs/VoiceOrb.jsx'));

export function Orb({ size, ...props }) {
  return (
    // the wrapper is not a box: it only names the design, so the page can restyle the few that are made of light alone
    <span className="orb" data-design={props.design}>
      <Suspense fallback={<span className="orb-wait" style={{ width: size, height: size }} />}>
        <VoiceOrb size={size} {...props} />
      </Suspense>
    </span>
  );
}

const TURN = [
  ['listening', 4.5],
  ['thinking', 4.5],
  ['speaking', 6],
];

/**
 * With no one driving, an orb goes through its four states by itself, unhurried: it rests idle for `rest` seconds, then listens, thinks and speaks.
 * On a shelf the rest is long and `offset` spreads the turns, so most orbs are quietly idle and only a few are busy at a time.
 */
function useAutoState(on, offset = 0, rest = 5) {
  const [state, setState] = useState('idle');
  useEffect(() => {
    if (!on) return;
    let timer = 0;
    const cycle = [['idle', rest], ...TURN];
    const round = cycle.reduce((sum, [, seconds]) => sum + seconds, 0);
    const tick = () => {
      const now = (performance.now() / 1000 + offset * round) % round;
      let passed = 0;
      for (const [name, seconds] of cycle) {
        passed += seconds;
        if (now < passed) {
          setState(name);
          timer = setTimeout(tick, (passed - now) * 1000 + 30);
          return;
        }
      }
    };
    tick();
    return () => clearTimeout(timer);
  }, [on, offset, rest]);
  return state;
}

const MODES = ['auto', ...ORB_STATES.map((state) => state.id)];

function Modes({ mode, onChange }) {
  return (
    <div className="seg" role="group" aria-label="State of the orbs">
      {MODES.map((name) => (
        <button key={name} type="button" aria-pressed={mode === name} onClick={() => onChange(name)}>
          {name}
        </button>
      ))}
    </div>
  );
}

/* ---- cards ---- */

export function OrbCard({ spec, mode = 'auto', index = 0 }) {
  const [over, setOver] = useState(false);
  const orb = useRef(null);
  // each card takes its turn at a different moment of a long round: the golden ratio keeps neighbours apart
  const auto = useAutoState(mode === 'auto', (index * 0.618) % 1, 30);
  const state = over ? 'speaking' : mode === 'auto' ? auto : mode;
  return (
    <article
      className="card card-orb"
      onPointerEnter={() => {
        setOver(true);
        orb.current?.poke(0.6);
      }}
      onPointerLeave={() => setOver(false)}
    >
      <div className="stage orb-cell case">
        <Orb ref={orb} design={spec.id} state={state} size={148} />
        <span className="orb-state">{state}</span>
      </div>
      <div className="card-foot">
        <a href={`#orbs/${spec.id}`}>{spec.name}</a>
        <p>{spec.say}</p>
      </div>
    </article>
  );
}

export function OrbsShelf({ ids }) {
  return (
    <>
      <Shelf title="Voice orbs" note={`${ORBS.length} designs, four states each`} href="#orbs" more={`All ${ORBS.length} orbs`} />
      <div className="grid grid-orbs">
        {ids.map((id, index) => (
          <OrbCard key={id} spec={ORBS.find((spec) => spec.id === id)} index={index} />
        ))}
      </div>
    </>
  );
}

/* ---- the family ---- */

export function OrbsPage() {
  const [mode, setMode] = useState('auto');
  const [query, setQuery] = useState('');
  const shown = useMemo(() => ORBS.filter((spec) => matches(spec, query)), [query]);
  return (
    <>
      <Head
        family={FAMILY}
        item="orbs"
        needs="three"
        title={
          <>
            {ORBS.length} voice orbs, <em>made of real stuff</em>.
          </>
        }
        lede="Glass, fur, jelly, light. Small assistants made of things you want to touch. Each one shows when it is idle, listening, thinking or speaking, and moves with the voice it hears. Point at one and it talks."
      />
      <Toolbar query={query} onQuery={setQuery} placeholder="Filter: glass, fur, candy…" shown={shown.length} total={ORBS.length}>
        <Modes mode={mode} onChange={setMode} />
      </Toolbar>
      {shown.length ? (
        <div className="grid grid-orbs">
          {shown.map((spec, index) => (
            <OrbCard key={spec.id} spec={spec} mode={mode} index={index} />
          ))}
        </div>
      ) : (
        <Empty query={query} />
      )}
    </>
  );
}

/* ---- one orb ---- */

const orbUsage = (design, state, size, speed, floor) => {
  const extra = [speed !== 1 && `speed={${speed}}`, !floor && 'floor={false}'].filter(Boolean).join(' ');
  return `import { VoiceOrb } from '${PKG}/orbs';

<VoiceOrb design="${design}" state="${state}" size={${size}}${extra ? ` ${extra}` : ''} />

// with your own audio: its loudness from 0 to 1, or the microphone itself
<VoiceOrb design="${design}" state="speaking" level={loudness} />
<VoiceOrb design="${design}" state="listening" mic={stream} />

// without React: the plain script
import { voiceOrb } from '${PKG}/orbs';

const orb = voiceOrb(element, { design: '${design}' });
orb.state('thinking');
orb.level(0.6);
orb.stop();`;
};

const SIZE = { key: 'size', label: 'Size', min: 48, max: 320, step: 4 };
const SPEED = { key: 'speed', label: 'Speed', min: 0.25, max: 2, step: 0.05 };

export function OrbDetail({ spec }) {
  const [mode, setMode] = useState('auto');
  const [size, setSize] = useState(240);
  const [speed, setSpeed] = useState(1);
  const [floor, setFloor] = useState(true);
  const [mic, setMic] = useState(null);
  const [micSays, setMicSays] = useState('');
  const orb = useRef(null);
  const auto = useAutoState(mode === 'auto' && !mic);
  const state = mic ? 'listening' : mode === 'auto' ? auto : mode;

  const stopMic = () => {
    mic?.getTracks().forEach((track) => track.stop());
    setMic(null);
  };
  // the microphone is let go when the page is left
  useEffect(() => () => mic?.getTracks().forEach((track) => track.stop()), [mic]);
  const toggleMic = async () => {
    if (mic) return stopMic();
    try {
      setMic(await navigator.mediaDevices.getUserMedia({ audio: true }));
      setMicSays('');
    } catch {
      setMicSays('The microphone is not available here.');
    }
  };

  return (
    <>
      <Head family={FAMILY} name={spec.name} title={spec.name} lede={spec.blurb} item="orbs" needs="three" aside={<Pager family="orbs" list={ORBS} spec={spec} />} />
      <Tabs
        preview={
          <>
            <div className="stage orb-stage case">
              <div className="orb-big" style={{ minHeight: Math.max(280, size + 40) }} onPointerDown={() => orb.current?.poke(1.5)}>
                <Orb ref={orb} design={spec.id} state={state} size={size} speed={speed} floor={floor} mic={mic} />
              </div>
              <div className="stage-copy">
                <p>{spec.say}</p>
                <Modes
                  mode={mic ? 'listening' : mode}
                  onChange={(name) => {
                    stopMic();
                    setMode(name);
                  }}
                />
                <div className="row">
                  <button className="btn" type="button" aria-pressed={Boolean(mic)} onClick={toggleMic}>
                    {mic ? 'Stop the microphone' : 'Use my microphone'}
                  </button>
                </div>
                <p className="stage-hint">{micSays || (mic ? 'Say something: it follows your voice.' : 'Change its state, tap it, or let it hear you.')}</p>
              </div>
            </div>
            <div className="states">
              {ORB_STATES.map((item) => (
                <div className="state case" key={item.id}>
                  <Orb design={spec.id} state={item.id} size={88} />
                  <b>{item.id}</b>
                  <span>{item.when}</span>
                </div>
              ))}
            </div>
            <h3>Any size</h3>
            <div className="sizes case">
              {[96, 64, 40, 24].map((side) => (
                <figure key={side}>
                  <Orb design={spec.id} state={state} size={side} />
                  <figcaption>{side}</figcaption>
                </figure>
              ))}
              <p className="line">
                Small enough for a line of text <Orb design={spec.id} state={state} size={20} floor={false} /> <span>{state}</span>
              </p>
            </div>
            <h3>Customize</h3>
            <div className="controls">
              <Range option={SIZE} value={size} onChange={setSize} />
              <Range option={SPEED} value={speed} onChange={setSpeed} />
              <Check id="opt-floor" label="Light and shadow on the floor" checked={floor} onChange={setFloor} />
            </div>
            <h3>Usage</h3>
            <Code text={orbUsage(spec.id, state, size, speed, floor)} />
            <h3>Props</h3>
            <Table
              head={['Prop', 'Default', 'What it does']}
              rows={[
                ['design', "'glass'", `What it is made of: ${ORBS.map((item) => item.id).join(', ')}.`],
                ['state', "'idle'", 'What the assistant is doing: idle, listening, thinking or speaking.'],
                ['size', 'its box', 'Side in pixels. Left out, the orb fills the element it is in.'],
                ['level', 'made up', 'Loudness of your own audio, from 0 to 1. Left out, the orb makes up a voice while it listens and speaks.'],
                ['mic', 'none', 'A MediaStream, such as the microphone: the orb follows its loudness by itself.'],
                ['speed', '1', 'How fast it lives: 0.5 is half as fast.'],
                ['floor', 'true', 'The pool of light and the shadow under it. They go away by themselves below about 44 pixels.'],
                ['ref', 'none', 'Gives poke(), a little jump for a tap or a hover, and the canvas.'],
              ]}
            />
          </>
        }
        code={
          <Sources
            files={['src/orbs/VoiceOrb.jsx', 'src/orbs/orbs.js']}
            note="With the package installed you need none of this. To own the code instead, copy these two files into your project and install three, the only thing they need. All the designs live in orbs.js."
          />
        }
      />
      <More family={FAMILY} list={ORBS} spec={spec} />
    </>
  );
}
