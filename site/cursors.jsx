import { useEffect, useMemo, useRef, useState } from 'react';
import { useCursors } from '../src/cursors/index.js';
import * as library from '../src/effects/index.js';

const { useCursorEffect } = library;
import { CURSORS, CURSOR_STATES, EFFECTS, EFFECT_GROUPS, FAMILIES, PACKS } from './catalog.js';
import { Check, Code, Empty, Head, Mini, More, PKG, Pager, Range, Scene, Shelf, Sources, TOUCH, Table, Tabs, Toolbar, isMetal, matches, picture, useAutoplay, useSite } from './parts.jsx';

const [CURSORS_FAMILY, EFFECTS_FAMILY] = FAMILIES;

const SHOWN = ['arrow', 'pointer', 'grab', 'grabbing'];
/** The effects that answer a click: on their stage the cursor that moves by itself also clicks. */
const CLICKERS = ['sparks', 'ripple', 'ring', 'confetti'];

/** On the white of the light theme, the effects that draw in white take the ink of the page instead. In your own project it is their `color` option. */
const ON_PAPER = {
  spotlight: { color: 'rgba(255, 170, 40, 0.42)' },
  sparks: { color: '#15140f' },
  target: { color: '#15140f' },
  pixels: { color: '#c3bdae' },
};
const usePaper = (id) => {
  const { theme } = useSite();
  return theme === 'light' ? ON_PAPER[id] : undefined;
};

/**
 * Does what an effect asks of the cursor over an element: 'none' hides it, 'rest' hides it while it moves and gives it back when it stops.
 * `where` is a ref of the element, `attribute` the one the stylesheet reads.
 */
function useCursorManner(where, attribute, manner) {
  useEffect(() => {
    const element = where.current;
    if (!element || !manner) return undefined;
    if (manner === 'none') {
      element.setAttribute(attribute, 'none');
      return () => element.removeAttribute(attribute);
    }
    let timer = 0;
    const move = (event) => {
      if (!event.isTrusted) return;
      element.setAttribute(attribute, 'none');
      clearTimeout(timer);
      timer = setTimeout(() => element.removeAttribute(attribute), 450);
    };
    element.addEventListener('pointermove', move, { passive: true });
    return () => {
      clearTimeout(timer);
      element.removeEventListener('pointermove', move);
      element.removeAttribute(attribute);
    };
  }, [where, attribute, manner]);
}

/** While an effect is tried on the whole site, a stage keeps to its own: the one of the site lets go of the pointer at its edge. */
function useOwnStage(stage, on) {
  useEffect(() => {
    const room = stage.current;
    if (!on || !room) return undefined;
    const keep = (event) => event.isTrusted && event.stopPropagation();
    const enter = (event) => event.isTrusted && document.body.dispatchEvent(new PointerEvent('pointerleave'));
    room.addEventListener('pointermove', keep);
    room.addEventListener('pointerenter', enter);
    return () => {
      room.removeEventListener('pointermove', keep);
      room.removeEventListener('pointerenter', enter);
    };
  }, [stage, on]);
}

const PAGE = { current: document.documentElement };

/** What can be tried on the whole site: on a touch screen only what answers a tap, because nothing there follows a finger that scrolls. */
const canTry = (spec) => spec.sitewide && (!TOUCH || spec.group === 'Clicks');

/** An effect tried on the whole site, the way a cursor is worn: it runs on every page until it is turned off. */
export function SiteEffect({ id }) {
  const { pack } = useSite();
  const paper = usePaper(id);
  useCursorEffect(library[id], id === 'trail' ? { image: picture('arrow', pack) } : { ...paper });
  useCursorManner(PAGE, 'data-fx-cursor', EFFECTS.find((spec) => spec.id === id).cursor);
  return null;
}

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
    <article className="card card-skin" data-cursors={spec.pack}>
      {/* the whole card wears its cursor and opens its page: the link is the name below, stretched over the card */}
      <div className="stage skin-stage case">
        {SHOWN.map((state) => (
          <img key={state} src={picture(state, spec.pack)} alt="" loading="lazy" />
        ))}
      </div>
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
  const { pack, effect, tryOn } = useSite();
  const stage = useRef(null);
  const running = effect === spec.id;
  // the trail wears the arrow of the chosen cursor
  const paper = usePaper(spec.id);
  useCursorEffect(library[spec.id], spec.id === 'trail' ? { image: picture('arrow', pack) } : { ...paper }, stage);
  useAutoplay(stage, { pack, clicks: CLICKERS.includes(spec.id), phase: index * 0.8, drawn: !spec.cursor });
  useCursorManner(stage, 'data-cursor', spec.cursor);
  useOwnStage(stage, Boolean(effect));
  return (
    <article className="card card-fx">
      <div className="stage stage-fx case" ref={stage}>
        <Mini />
      </div>
      <div className="card-foot">
        <a href={`#effects/${spec.id}`}>{spec.name}</a>
        <span>{spec.group}</span>
        {canTry(spec) && (
          <button className="wear" type="button" aria-pressed={running} title={running ? 'Running on the whole site: turn it off' : 'Run it on the whole site'} onClick={() => tryOn(spec.id)}>
            {running ? 'Running' : 'Try on site'}
          </button>
        )}
        <p>{spec.blurb.split('. ')[0].replace(/\.$/, '')}.</p>
      </div>
    </article>
  );
}

/* ---- the two families ---- */

export function CursorsPage() {
  const { pack, setPack } = useSite();
  const [query, setQuery] = useState('');
  const shown = useMemo(() => CURSORS.filter((spec) => matches(spec, query)), [query]);
  return (
    <>
      <Head
        family={CURSORS_FAMILY}
        item="cursors-chrome"
        title={
          <>
            {CURSORS.length} cursors, <em>seven states each</em>.
          </>
        }
        lede="Custom cursors in real materials, from chrome to clay, slime and pixels. Move over a card and your cursor becomes that one. Wear it on the whole site, or open it for the code."
      />
      <Toolbar query={query} onQuery={setQuery} placeholder="Filter: wood, neon, paper…" shown={shown.length} total={CURSORS.length}>
        <div className="metals" role="group" aria-label="Metal of the chrome cursor">
          Chrome in
          {PACKS.map((metal) => (
            <button key={metal.id} className="metal" type="button" style={{ '--swatch': metal.swatch }} aria-pressed={metal.id === pack} aria-label={metal.name} title={metal.name} onClick={() => setPack(metal.id)} />
          ))}
        </div>
      </Toolbar>
      {shown.length ? (
        <div className="grid grid-skins">
          {shown.map((spec) => (
            <CursorCard key={spec.id} spec={spec} />
          ))}
        </div>
      ) : (
        <Empty query={query} />
      )}
    </>
  );
}

export function EffectsPage() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All');
  const shown = useMemo(() => EFFECTS.filter((spec) => (group === 'All' || spec.group === group) && matches(spec, query, spec.group)), [query, group]);
  return (
    <>
      <Head
        family={EFFECTS_FAMILY}
        item="effects"
        title={
          <>
            {EFFECTS.length} cursor effects, <em>any cursor</em>.
          </>
        }
        lede="The cursor moves that good sites keep reinventing: trails, followers, lights, fields and clicks. Every card is live: move over it, or watch the cursor that moves by itself."
      />
      <Toolbar query={query} onQuery={setQuery} placeholder="Filter: trail, click, light…" shown={shown.length} total={EFFECTS.length}>
        <div className="chips" role="group" aria-label="Kind of effect">
          {['All', ...EFFECT_GROUPS].map((name) => (
            <button key={name} className="chip" type="button" aria-pressed={group === name} onClick={() => setGroup(name)}>
              {name} <span>{name === 'All' ? EFFECTS.length : EFFECTS.filter((spec) => spec.group === name).length}</span>
            </button>
          ))}
        </div>
      </Toolbar>
      {shown.length ? (
        <div className="grid">
          {shown.map((spec, index) => (
            <EffectCard key={spec.id} spec={spec} index={index} />
          ))}
        </div>
      ) : (
        <Empty query={query} />
      )}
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
      <Head family={CURSORS_FAMILY} name={spec.name} title={spec.name} lede={spec.blurb} item={`cursors-${spec.id}`} aside={<Pager family="cursors" list={CURSORS} spec={spec} />} />
      <Tabs
        preview={
          <>
            <div className="stage stage-try case" id="stage" ref={stage}>
              <Scene stage={stage} say={spec.say} hint={spec.hint} drag />
            </div>
            <div className="states">
              {CURSOR_STATES.map((state) => (
                <div className="state case" key={state.id}>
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
            note="With the package installed you need none of this. To own the code instead, copy these two files into your project, with the stylesheet and the drawings of the pack you want."
          />
        }
      />
      <More family={CURSORS_FAMILY} list={CURSORS} spec={spec} />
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
  const { pack, effect, tryOn } = useSite();
  const stage = useRef(null);
  const running = effect === spec.id;
  const [values, setValues] = useState(() => Object.fromEntries(spec.options.map((option) => [option.key, option.value])));
  const paper = usePaper(spec.id);
  useCursorEffect(library[spec.id], spec.id === 'trail' ? { ...values, image: picture('arrow', pack) } : { ...paper, ...values }, stage);
  useAutoplay(stage, { pack, clicks: CLICKERS.includes(spec.id), on: TOUCH, drawn: !spec.cursor });
  useCursorManner(stage, 'data-cursor', spec.cursor);
  useOwnStage(stage, Boolean(effect));
  return (
    <>
      <Head family={EFFECTS_FAMILY} name={`${spec.group} · ${spec.name}`} title={spec.name} lede={spec.blurb} item="effects" aside={<Pager family="effects" list={EFFECTS} spec={spec} />} />
      <Tabs
        preview={
          <>
            <div className="stage stage-try stage-fx case" id="stage" ref={stage}>
              <Scene stage={stage} say={spec.say} hint={spec.hint} big={spec.id === 'tilt'} />
            </div>
            <h3>Customize</h3>
            <div className="controls">
              {canTry(spec) && (
                <div className="control">
                  <span>On the whole site</span>
                  <button className="wear" type="button" aria-pressed={running} onClick={() => tryOn(spec.id)}>
                    {running ? 'Running' : 'Try on site'}
                  </button>
                </div>
              )}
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
            note={`With the package installed you need none of this. To own the code instead, copy ${spec.id}.js into your project together with shared.js, the small helper it imports. The component ${spec.component} is a few lines in react.jsx.`}
          />
        }
      />
      <More family={EFFECTS_FAMILY} list={EFFECTS} spec={spec} />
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
