import { useRef, useState } from 'react';
import { useCursors } from '../src/cursors/index.js';
import * as library from '../src/effects/index.js';

const { useCursorEffect } = library;
import { CURSORS, CURSOR_STATES, EFFECTS, PACKS } from './catalog.js';
import { Check, Code, Head, Mini, PKG, Range, Scene, Shelf, Sources, TOUCH, Table, Tabs, isMetal, picture, useAutoplay, useSite } from './parts.jsx';

const SHOWN = ['arrow', 'pointer', 'grab', 'grabbing'];
/** The effects that answer a click: on their stage the cursor that moves by itself also clicks. */
const CLICKERS = ['sparks', 'ripple', 'ring', 'confetti'];

/** The pack a page shows: its own, or for the chrome page the metal that was picked. */
const usePackOf = (spec) => {
  const { pack } = useSite();
  return spec.pack === 'chrome' && isMetal(pack) ? pack : spec.pack;
};

/* ---- cards ---- */

export function CursorCard({ spec }) {
  const { pack, wear } = useSite();
  const worn = pack === spec.pack;
  return (
    <article className="card card-skin">
      <a className="stage skin-stage" href={`#cursors/${spec.id}`} data-cursors={spec.pack} aria-label={`${spec.name} cursor`}>
        {SHOWN.map((state) => (
          <img key={state} src={picture(state, spec.pack)} alt="" loading="lazy" />
        ))}
      </a>
      <div className="card-foot">
        <a href={`#cursors/${spec.id}`}>{spec.name}</a>
        <button className="wear" type="button" aria-pressed={worn} onClick={() => wear(spec.pack)}>
          {worn ? 'Wearing' : 'Wear it'}
        </button>
        <p>{spec.say}</p>
      </div>
    </article>
  );
}

export function EffectCard({ spec, index = 0 }) {
  const { pack } = useSite();
  const stage = useRef(null);
  // the trail wears the arrow of the chosen cursor
  useCursorEffect(library[spec.id], spec.id === 'trail' ? { image: picture('arrow', pack) } : {}, stage);
  useAutoplay(stage, { pack, clicks: CLICKERS.includes(spec.id), phase: index * 0.8 });
  return (
    <article className="card">
      <div className="stage" ref={stage}>
        <Mini />
      </div>
      <div className="card-foot">
        <a href={`#effects/${spec.id}`}>{spec.name}</a>
        <span>{spec.group}</span>
        <p>{spec.blurb.split('. ')[0].replace(/\.$/, '')}.</p>
      </div>
    </article>
  );
}

/* ---- the two families ---- */

export function CursorsPage() {
  return (
    <>
      <Head
        crumb="Cursors"
        title={
          <>
            {CURSORS.length} cursors, <em>seven states each</em>.
          </>
        }
        lede={`Custom cursors in ${CURSORS.length} materials, from chrome to clay, slime and pixels. Every one is a full set: an arrow, a pointing hand whose finger goes down in two steps, an open hand that closes on a drag, and an answer for clicks on nothing. Hover a card to try its cursor, wear it on the whole site, open it to copy the code.`}
      />
      <div className="grid grid-skins">
        {CURSORS.map((spec) => (
          <CursorCard key={spec.id} spec={spec} />
        ))}
      </div>
    </>
  );
}

export function EffectsPage() {
  return (
    <>
      <Head
        crumb="Cursor effects"
        title={
          <>
            {EFFECTS.length} cursor effects, <em>any cursor</em>.
          </>
        }
        lede="The cursor moves that good sites keep reinventing, rebuilt our way: trails, followers, lights, fields and clicks. Each one is a component that works on the whole page or only inside what it wraps, with a small script and no dependencies under it."
      />
      <div className="grid">
        {EFFECTS.map((spec, index) => (
          <EffectCard key={spec.id} spec={spec} index={index} />
        ))}
      </div>
    </>
  );
}

/* ---- one cursor ---- */

const cursorUsage = (pack, press, rude) => {
  const props = [!press && 'press={false}', rude && 'rude'].filter(Boolean).join(' ');
  const options = [!press && 'press: false', rude && 'rude: true'].filter(Boolean).join(', ');
  const other = pack === 'gold' ? 'clay' : 'gold';
  return `import '${PKG}/${pack}.css';
import { Cursors } from '${PKG}/cursors';

// the whole page wears it
<Cursors pack="${pack}"${props ? ` ${props}` : ''} />

// only what it wraps
<Cursors pack="${pack}"${props ? ` ${props}` : ''}>
  <Card />
</Cursors>

// without React: the plain script
import { cursors } from '${PKG}/cursors';

const skin = cursors('${pack}'${options ? `, { ${options} }` : ''});
skin.set('${other}'); // another pack: its stylesheet must be on the page
skin.destroy(); // the system cursors come back

// no script at all: add the stylesheet and <html data-cursors="${pack}">`;
};

export function CursorDetail({ spec }) {
  const { pack: wornPack, press, rude, wear, setPack, setPress, setRude } = useSite();
  const pack = usePackOf(spec);
  const stage = useRef(null);
  // the stage wears the pack of its page, whatever the rest of the site wears
  useCursors(pack, { press, rude }, stage);
  useAutoplay(stage, { pack, clicks: true, on: TOUCH });
  const worn = wornPack === pack;
  return (
    <>
      <Head crumb="Cursors" title={spec.name} lede={spec.blurb} />
      <Tabs
        preview={
          <>
            <div className="stage" id="stage" ref={stage}>
              <Scene stage={stage} say={spec.say} hint={spec.hint} />
            </div>
            <div className="states">
              {CURSOR_STATES.map((state) => (
                <div className="state" key={state.id}>
                  <img src={picture(state.id, pack)} alt="" />
                  <b>{state.id}</b>
                  <span>{state.when}</span>
                </div>
              ))}
            </div>
            <h3>Customize</h3>
            <div className="controls">
              {spec.pack === 'chrome' && (
                <label className="control" htmlFor="opt-pack">
                  <span>Metal</span>
                  <select id="opt-pack" value={pack} onChange={(event) => setPack(event.target.value)}>
                    {PACKS.map((metal) => (
                      <option key={metal.id} value={metal.id}>
                        {metal.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="control">
                <span>On the whole site</span>
                <button className="wear" type="button" aria-pressed={worn} onClick={() => wear(pack)}>
                  {worn ? 'Wearing' : 'Wear it'}
                </button>
              </div>
              <Check id="opt-press" label="Finger goes down in two steps" checked={press} onChange={setPress} />
              <Check id="opt-rude" label="Answer a click on nothing" checked={rude} onChange={setRude} />
            </div>
            <h3>Usage</h3>
            <Code text={cursorUsage(pack, press, rude)} />
            <h3>Props</h3>
            <Table
              head={['Prop', 'Default', 'What it does']}
              rows={[
                ['pack', "'chrome'", `The pack: ${CURSORS.map((item) => item.id).join(', ')}, and the metals gold, black, rose and holo.`],
                ['press', 'true', 'The finger of the hand goes down in two steps on a click.'],
                ['rude', 'false', 'A click on nothing changes the cursor for a moment.'],
                ['children', 'none', 'Left out, the whole page wears the pack. Given, only what the component wraps.'],
                ['as', "'div'", 'The element that wraps the children.'],
              ]}
            />
          </>
        }
        code={
          <Sources
            files={['src/cursors/Cursors.jsx', 'src/cursors/cursors.js']}
            note="The package is not on npm yet. Until it is, copy these two files into your project, with the stylesheet and the drawings of the pack you want."
          />
        }
      />
    </>
  );
}

/* ---- one effect ---- */

const effectUsage = (spec, values) => {
  const set = spec.options.filter((option) => values[option.key] !== option.value).map((option) => [option.key, values[option.key]]);
  const props = set.map(([key, value]) => ` ${key}={${value}}`).join('');
  const options = set.map(([key, value]) => `${key}: ${value}`).join(', ');
  const name = spec.component;
  return `import { ${name} } from '${PKG}/effects';

// on the whole page
<${name}${props} />

// only inside what it wraps
<${name}${props}>
  <section>…</section>
</${name}>

// without React: the plain script, which returns the function that stops it
import { ${spec.id} } from '${PKG}/effects';

const stop = ${spec.id}(document.body${options ? `, { ${options} }` : ''});
stop();`;
};

export function EffectDetail({ spec }) {
  const { pack } = useSite();
  const stage = useRef(null);
  const [values, setValues] = useState(() => Object.fromEntries(spec.options.map((option) => [option.key, option.value])));
  useCursorEffect(library[spec.id], spec.id === 'trail' ? { ...values, image: picture('arrow', pack) } : values, stage);
  useAutoplay(stage, { pack, clicks: CLICKERS.includes(spec.id), on: TOUCH });
  return (
    <>
      <Head crumb={`Cursor effects · ${spec.group}`} title={spec.name} lede={spec.blurb} />
      <Tabs
        preview={
          <>
            <div className="stage" id="stage" ref={stage}>
              <Scene stage={stage} say={spec.say} hint={spec.hint} />
            </div>
            <h3>Customize</h3>
            <div className="controls">
              {spec.options.map((option) => (
                <Range key={option.key} option={option} value={values[option.key]} onChange={(value) => setValues({ ...values, [option.key]: value })} />
              ))}
            </div>
            <h3>Usage</h3>
            <Code text={effectUsage(spec, values)} />
            <h3>Props</h3>
            <Table
              head={['Prop', 'Default', 'What it does']}
              rows={[
                ...spec.options.map((option) => [option.key, String(option.value), option.about]),
                ['children', 'none', 'Left out, the effect works on the whole page. Given, only inside what the component wraps.'],
              ]}
            />
          </>
        }
        code={
          <Sources
            files={[`src/effects/${spec.id}.js`, 'src/effects/shared.js', 'src/effects/react.jsx']}
            note={`The package is not on npm yet. Until it is, copy ${spec.id}.js into your project together with shared.js, the small helper it imports. The component ${spec.component} is a few lines in react.jsx.`}
          />
        }
      />
    </>
  );
}

export function CursorsShelf({ count }) {
  return (
    <>
      <Shelf title="Cursors" note={`${CURSORS.length} sets, seven states each`} href="#cursors" more={`All ${CURSORS.length} cursors`} />
      <div className="grid grid-skins">
        {CURSORS.slice(0, count).map((spec) => (
          <CursorCard key={spec.id} spec={spec} />
        ))}
      </div>
    </>
  );
}

export function EffectsShelf({ ids }) {
  return (
    <>
      <Shelf title="Cursor effects" note={`${EFFECTS.length}, they work with any cursor`} href="#effects" more={`All ${EFFECTS.length} effects`} />
      <div className="grid">
        {ids.map((id, index) => (
          <EffectCard key={id} spec={EFFECTS.find((spec) => spec.id === id)} index={index} />
        ))}
      </div>
    </>
  );
}
