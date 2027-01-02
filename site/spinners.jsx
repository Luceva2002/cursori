import { useMemo, useState } from 'react';
import { Spinner } from '../src/spinners/index.js';
import { FAMILIES, SPINNERS } from './catalog.js';
import { Check, Code, Empty, Head, More, PKG, Pager, Range, Shelf, Sources, Table, Tabs, Toolbar, matches, useRose } from './parts.jsx';

const FAMILY = FAMILIES[3];

const INKS = [
  ['accent', 'Accent'],
  ['ink', 'Ink'],
];

function Inks({ ink, onChange }) {
  return (
    <div className="seg" role="group" aria-label="Colours of the spinners">
      {INKS.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={ink === id} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}

/* ---- cards ---- */

/** A spinner on its card. The one detail that may take a second colour wears the rose of the site, unless `ink` asks for one colour. */
export function SpinnerCard({ spec, ink = 'accent' }) {
  const rose = useRose();
  return (
    <article className="card card-spin">
      <div className="stage spin-cell case">
        <Spinner design={spec.id} size={92} accent={ink === 'accent' ? rose : ''} />
      </div>
      <div className="card-foot">
        <a href={`#spinners/${spec.id}`}>{spec.name}</a>
        <p>{spec.say}</p>
      </div>
    </article>
  );
}

export function SpinnersShelf({ ids }) {
  return (
    <>
      <Shelf title="Loading spinners" note={`${SPINNERS.length} drawings, any size, any colour`} href="#spinners" more={`All ${SPINNERS.length} spinners`} />
      <div className="grid grid-orbs">
        {ids.map((id) => (
          <SpinnerCard key={id} spec={SPINNERS.find((spec) => spec.id === id)} />
        ))}
      </div>
    </>
  );
}

/* ---- the family ---- */

export function SpinnersPage() {
  const [ink, setInk] = useState('accent');
  const [query, setQuery] = useState('');
  const shown = useMemo(() => SPINNERS.filter((spec) => matches(spec, query)), [query]);
  return (
    <>
      <Head
        family={FAMILY}
        item="spinners"
        title={
          <>
            {SPINNERS.length} loading spinners, <em>each with an idea</em>.
          </>
        }
        lede="Not one more ring that turns. Small drawings that say wait: an hourglass, a moon on its round, a pair of eyes. They take the colour of the text around them, stay sharp at any size and need nothing but a canvas."
      />
      <Toolbar query={query} onQuery={setQuery} placeholder="Filter: moon, pixel, sand…" shown={shown.length} total={SPINNERS.length}>
        <Inks ink={ink} onChange={setInk} />
      </Toolbar>
      {shown.length ? (
        <div className="grid grid-orbs">
          {shown.map((spec) => (
            <SpinnerCard key={spec.id} spec={spec} ink={ink} />
          ))}
        </div>
      ) : (
        <Empty query={query} />
      )}
    </>
  );
}

/* ---- one spinner ---- */

const spinnerUsage = (design, size, speed, accent) => {
  const extra = [speed !== 1 && `speed={${speed}}`, accent && `accent="${accent}"`].filter(Boolean).join(' ');
  return `import { Spinner } from '${PKG}/spinners';

<Spinner design="${design}" size={${size}}${extra ? ` ${extra}` : ''} />

// it takes the colour of the text around it: inside a button it matches the label
<button disabled>
  <Spinner design="${design}" size={18} /> Saving
</button>

// without React: the plain script
import { spinner } from '${PKG}/spinners';

const wait = spinner(element, { design: '${design}', size: ${size} });
wait.stop();`;
};

const SIZE = { key: 'size', label: 'Size', min: 16, max: 280, step: 4 };
const SPEED = { key: 'speed', label: 'Speed', min: 0.25, max: 2, step: 0.05 };

export function SpinnerDetail({ spec }) {
  const [size, setSize] = useState(200);
  const [speed, setSpeed] = useState(1);
  const rose = useRose();
  const [accent, setAccent] = useState(true); // the detail opens in the rose of the site
  const second = accent ? rose : '';
  return (
    <>
      <Head family={FAMILY} name={spec.name} title={spec.name} lede={spec.blurb} item="spinners" aside={<Pager family="spinners" list={SPINNERS} spec={spec} />} />
      <Tabs
        preview={
          <>
            <div className="stage orb-stage spin-stage case">
              <div className="orb-big" style={{ minHeight: Math.max(280, size + 40) }}>
                <Spinner design={spec.id} size={size} speed={speed} accent={second} />
              </div>
              <div className="stage-copy">
                <p>{spec.say}</p>
                <Inks ink={accent ? 'accent' : 'ink'} onChange={(id) => setAccent(id === 'accent')} />
                <p className="stage-hint">{spec.accent ? `The accent colours ${spec.accent}.` : 'This one is a single colour: it has no detail to set apart.'}</p>
              </div>
            </div>
            <h3>Where it goes</h3>
            <div className="uses">
              <div className="use case">
                <button className="btn btn-ink" type="button" disabled>
                  <Spinner design={spec.id} size={20} speed={speed} /> Saving
                </button>
                <span>In a button</span>
              </div>
              <div className="use case">
                <p>
                  <Spinner design={spec.id} size={22} speed={speed} accent={second} /> Fetching your files
                </p>
                <span>In a line of text</span>
              </div>
              <div className="use case">
                <div className="use-card">
                  <Spinner design={spec.id} size={48} speed={speed} accent={second} />
                </div>
                <span>In place of what is coming</span>
              </div>
            </div>
            <h3>Any size</h3>
            <div className="sizes case">
              {[96, 64, 40, 24, 16].map((side) => (
                <figure key={side}>
                  <Spinner design={spec.id} size={side} speed={speed} accent={second} />
                  <figcaption>{side}</figcaption>
                </figure>
              ))}
            </div>
            <h3>Customize</h3>
            <div className="controls">
              <Range option={SIZE} value={size} onChange={setSize} />
              <Range option={SPEED} value={speed} onChange={setSpeed} />
              <Check id="opt-accent" label="A second colour on its detail" checked={accent} onChange={setAccent} />
            </div>
            <h3>Usage</h3>
            <Code text={spinnerUsage(spec.id, size, speed, second)} />
            <h3>Props</h3>
            <Table
              head={['Prop', 'Default', 'What it does']}
              rows={[
                ['design', "'orbit'", `What it draws: ${SPINNERS.map((item) => item.id).join(', ')}.`],
                ['size', '32', 'Side in pixels.'],
                ['color', 'the text colour', 'Any CSS colour. Left out, the spinner takes the colour of the text around it, and follows it when the theme changes.'],
                ['accent', 'none', 'The colour of the one detail that may differ: the moon, the sand, the pupils. Left out, everything is one colour.'],
                ['speed', '1', 'How fast it goes: 0.5 is half as fast. Where the system asks for less motion it already goes at half speed.'],
                ['label', "'Loading'", 'What a screen reader says in its place.'],
                ['ref', 'none', 'Gives the canvas.'],
              ]}
            />
          </>
        }
        code={
          <Sources
            files={['src/spinners/Spinner.jsx', 'src/spinners/spinners.js']}
            note="With the package installed you need none of this. To own the code instead, copy these two files into your project: they need nothing else. All the designs live in spinners.js."
          />
        }
      />
      <More family={FAMILY} list={SPINNERS} spec={spec} />
    </>
  );
}
