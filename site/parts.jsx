import { createContext, useContext, useEffect, useRef, useState } from 'react';
import SPOTS from '../dist/packs.js';
import { PACKS } from './catalog.js';

/** The name the snippets import from. One place to change it when the library gets its name. */
export const PKG = 'opensuite';

/** What the visitor has chosen for the whole site: the cursor it wears and how that behaves. Lives for the visit only. */
export const Site = createContext(null);
export const useSite = () => useContext(Site);

const PICTURES = import.meta.glob('../packs/*/*@2x.png', { eager: true, query: '?url', import: 'default' });
/** The drawing of one state of one pack. */
export const picture = (state, pack) => PICTURES[`../packs/${pack}/${state}@2x.png`];
export const isMetal = (pack) => PACKS.some((metal) => metal.id === pack);

// still pictures of the orbs, made by tools/thumbs.mjs: the search and the index show these, the pages show the live ones
const ORB_PICTURES = import.meta.glob('./thumbs/orbs/*.webp', { eager: true, query: '?url', import: 'default' });
export const orbPicture = (id) => ORB_PICTURES[`./thumbs/orbs/${id}.webp`];

const SOURCES = import.meta.glob('../src/**/*.{js,jsx}', { query: '?raw', import: 'default' });
const source = (file) => SOURCES[`../${file}`]?.() ?? Promise.reject(new Error(file));

export const QUIET = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOUCH = matchMedia('(hover: none)').matches;

/* ---- code ---- */

export function Code({ text }) {
  const [said, setSaid] = useState('Copy');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Copied');
    } catch {
      setSaid('Select the text to copy');
    }
    setTimeout(() => setSaid('Copy'), 1600);
  };
  return (
    <div className="code">
      <button className="copy" type="button" onClick={copy}>
        {said}
      </button>
      <pre>{text}</pre>
    </div>
  );
}

/** The files to copy for one component, one at a time. */
export function Sources({ files, note }) {
  const [file, setFile] = useState(files[0]);
  const [text, setText] = useState('Loading the source…');
  useEffect(() => {
    let live = true;
    setText('Loading the source…');
    source(file).then(
      (code) => live && setText(code),
      () => live && setText('The source could not be loaded here. Reload the page and try again.'),
    );
    return () => {
      live = false;
    };
  }, [file]);
  return (
    <>
      <p className="note">{note}</p>
      <div className="files" role="group" aria-label="Files to copy">
        {files.map((name) => (
          <button key={name} className="chip" type="button" aria-pressed={name === file} onClick={() => setFile(name)}>
            {name}
          </button>
        ))}
      </div>
      <Code text={text} />
    </>
  );
}

export function Tabs({ preview, code }) {
  const [tab, setTab] = useState('preview');
  return (
    <>
      <div className="tabs" role="tablist">
        {['preview', 'code'].map((name) => (
          <button key={name} className="tab" type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>
            {name === 'preview' ? 'Preview' : 'Code'}
          </button>
        ))}
      </div>
      <div className="block" role="tabpanel" hidden={tab !== 'preview'}>
        {preview}
      </div>
      {tab === 'code' && (
        <div className="block" role="tabpanel">
          {code}
        </div>
      )}
    </>
  );
}

export function Table({ head = ['Option', 'Default', 'What it does'], rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell}>{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) => (
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Range({ option, value, onChange }) {
  const id = `opt-${option.key}`;
  return (
    <label className="control" htmlFor={id}>
      <span>{option.label}</span>
      <output>{value}</output>
      <input type="range" id={id} min={option.min} max={option.max} step={option.step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export function Check({ id, label, checked, onChange }) {
  return (
    <label className="control" htmlFor={id}>
      <span>{label}</span>
      <input type="checkbox" id={id} checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

/** Where you are: Library / family / component, each step a way back. */
export function Crumbs({ family, name }) {
  return (
    <p className="crumb">
      <a href="#">Library</a>
      {family && (
        <>
          <i>/</i>
          {name ? <a href={`#${family.id}`}>{family.name}</a> : <span>{family.name}</span>}
        </>
      )}
      {name && (
        <>
          <i>/</i>
          <span>{name}</span>
        </>
      )}
    </p>
  );
}

export function Head({ family, name, title, lede, aside, children }) {
  return (
    <div className="head">
      <Crumbs family={family} name={name} />
      <div className="head-row">
        <h1>{title}</h1>
        {aside}
      </div>
      <p className="lede">{lede}</p>
      {children}
    </div>
  );
}

/** The component before and the one after, in the order of the index. The arrow keys do the same. */
export function Pager({ family, list, spec }) {
  const at = list.indexOf(spec);
  const before = list[(at - 1 + list.length) % list.length];
  const after = list[(at + 1) % list.length];
  useEffect(() => {
    const key = (event) => {
      if (event.target !== document.body || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowLeft') location.hash = `${family}/${before.id}`;
      if (event.key === 'ArrowRight') location.hash = `${family}/${after.id}`;
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [family, before, after]);
  return (
    <nav className="pager" aria-label="Previous and next">
      <a href={`#${family}/${before.id}`} title="Previous (left arrow)">
        ← {before.name}
      </a>
      <a href={`#${family}/${after.id}`} title="Next (right arrow)">
        {after.name} →
      </a>
    </nav>
  );
}

export const Lens = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="7" cy="7" r="4.6" />
    <path d="M10.6 10.6 14 14" />
  </svg>
);

/** The bar over a gallery: a filter that works while you type, what else narrows it down, and how many are left. */
export function Toolbar({ query, onQuery, placeholder, shown, total, children }) {
  return (
    <div className="toolbar">
      <label className="filter">
        <Lens />
        <input type="search" value={query} placeholder={placeholder} aria-label={placeholder} onChange={(event) => onQuery(event.target.value)} />
      </label>
      {children}
      <span className="tally">{shown === total ? `${total} in all` : `${shown} of ${total}`}</span>
    </div>
  );
}

/** True when every word that was typed is somewhere in what is written about the component. */
export const matches = (spec, query, extra = '') => {
  const words = `${spec.name} ${spec.id} ${spec.say} ${spec.blurb} ${spec.component ?? ''} ${extra}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => words.includes(word));
};

export function Empty({ query }) {
  const { find } = useSite();
  return (
    <div className="empty">
      <p>Nothing here is called “{query}”.</p>
      <button className="chip" type="button" onClick={() => find(query)}>
        Search the whole library
      </button>
    </div>
  );
}

/** A drawing for each kind of effect, where a cursor has its arrow and an orb its own picture. */
const GLYPHS = {
  Trails: <path d="M3 15c2-6 5-8 8-6s4 3 7-4" />,
  Light: (
    <>
      <circle cx="10" cy="10" r="3.2" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />
    </>
  ),
  Followers: (
    <>
      <circle cx="10" cy="10" r="6" />
      <circle cx="10" cy="10" r="1" fill="currentColor" />
    </>
  ),
  Fields: <path d="M4 4h.01M10 4h.01M16 4h.01M4 10h.01M10 10h.01M16 10h.01M4 16h.01M10 16h.01M16 16h.01" strokeWidth="2.4" />,
  Clicks: <path d="M10 3v3M10 14v3M3 10h3M14 10h3M5 5l2 2M13 13l2 2M5 15l2-2M13 7l2-2" />,
  Hover: <rect x="4" y="6" width="12" height="8" rx="2" transform="rotate(-8 10 10)" />,
};

/** The small picture of a component: the arrow of a cursor, the kind of an effect, the orb itself. */
export function Thumb({ family, id, group }) {
  return (
    <span className="thumb" data-family={family} data-id={id}>
      {family === 'cursors' && <img src={picture('arrow', id)} alt="" loading="lazy" />}
      {family === 'effects' && (
        <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {GLYPHS[group] ?? GLYPHS.Followers}
        </svg>
      )}
      {family === 'orbs' && <img src={orbPicture(id)} alt="" loading="lazy" />}
    </span>
  );
}

/** At the foot of a component, the ones that come after it: one click to keep looking. */
export function More({ family, list, spec }) {
  const at = list.indexOf(spec);
  const next = Array.from({ length: Math.min(8, list.length - 1) }, (_, step) => list[(at + 1 + step) % list.length]);
  return (
    <>
      <h3>Keep looking</h3>
      <div className="more">
        {next.map((item) => (
          <a key={item.id} className="chip" href={`#${family.id}/${item.id}`}>
            <Thumb family={family.id} id={item.id} group={item.group} />
            {item.name}
          </a>
        ))}
        <a className="chip" href={`#${family.id}`}>
          All {family.count} →
        </a>
      </div>
    </>
  );
}

export function Shelf({ title, note, href, more }) {
  return (
    <h2 className="shelf">
      {title} <span>{note}</span>
      {href && (
        <a className="chip" href={href}>
          {more} →
        </a>
      )}
    </h2>
  );
}

/* ---- what is on a stage where a cursor is tried ---- */

/** The square on a stage follows the mouse while it is held, and stays inside the stage. */
function useDraggable(puck, stage) {
  useEffect(() => {
    const node = puck.current;
    const room = stage.current;
    if (!node || !room) return;
    let from = null;
    let at = { x: 0, y: 0 };
    const down = (event) => {
      node.setPointerCapture(event.pointerId);
      from = { x: event.clientX - at.x, y: event.clientY - at.y };
    };
    const move = (event) => {
      if (!from) return;
      const walls = room.getBoundingClientRect();
      const box = node.getBoundingClientRect();
      const want = { x: event.clientX - from.x, y: event.clientY - from.y };
      at = {
        x: Math.max(at.x + walls.left - box.left + 8, Math.min(at.x + walls.right - box.right - 8, want.x)),
        y: Math.max(at.y + walls.top - box.top + 8, Math.min(at.y + walls.bottom - box.bottom - 8, want.y)),
      };
      node.style.translate = `${at.x}px ${at.y}px`;
    };
    const up = () => (from = null);
    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
    return () => {
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', up);
    };
  }, [puck, stage]);
}

/** The things every cursor and effect is tried on: two buttons, a card that leans and a square to drag. `plain` leaves the metal out of them. */
export function Scene({ stage, say, hint, plain = false }) {
  const puck = useRef(null);
  const [presses, setPresses] = useState(0);
  useDraggable(puck, stage);
  return (
    <>
      <div className="stage-copy">
        <p>{say}</p>
        <div className="row">
          <button className={plain ? 'btn btn-ink' : 'btn btn-metal'} type="button" id="press" data-cursor-label="Press" onClick={() => setPresses(presses + 1)}>
            {presses ? `Pressed ${presses}×` : 'Press me'}
          </button>
          <button className="btn" type="button" data-cursor-label="Hover">
            Hover me
          </button>
        </div>
        <p className="stage-hint">{hint}</p>
      </div>
      <div className={plain ? 'stage-things plain' : 'stage-things'}>
        <div className="plate cursor-pointer" data-tilt="" data-cursor-label="Open" role="button" tabIndex={0}>
          <div>
            <b>A card</b>
            <br />
            <span>leans, locks, labels</span>
          </div>
          <i />
        </div>
        <div className="puck cursor-grab" id="puck" ref={puck} data-cursor-label="Drag">
          drag
        </div>
      </div>
    </>
  );
}

export function Mini({ plain = false }) {
  return (
    <div className={plain ? 'mini plain' : 'mini'}>
      <button className={plain ? 'btn btn-ink' : 'btn btn-metal'} type="button" data-cursor-label="Press">
        Button
      </button>
      <div className="tile cursor-pointer" data-tilt="" data-cursor-label="Open">
        <i />
      </div>
    </div>
  );
}

const HAND = 'a[href], button, .cursor-pointer, [role="button"]';
/** How fast the cursor that moves by itself goes along its path (1 was hurried), and how often, in seconds, it comes to rest. A trail needs some speed to be seen at all. */
const PACE = 0.42;
export const TRAIL_PACE = 0.78;
const REST_EVERY = 13;

/**
 * A cursor that moves by itself over a stage, so the effect is seen before anyone touches it, and on a phone too.
 * It gives way to the real one as soon as that comes in.
 */
export function useAutoplay(stage, { pack, clicks = false, phase = 0, on = true, drawn = true, pace: top = PACE }) {
  useEffect(() => {
    const room = stage.current;
    if (!on || QUIET || !room) return;
    const ghost = document.createElement('img');
    ghost.alt = '';
    ghost.style.cssText = 'position:absolute;left:0;top:0;width:40px;height:40px;pointer-events:none;z-index:2147483001;will-change:transform';
    ghost.src = picture('arrow', pack);
    // an effect that is its own pointer moves by itself with no cursor drawn over it
    if (!drawn) ghost.style.display = 'none';
    room.append(ghost);
    let frame = 0;
    let away = true; // the real cursor is somewhere else
    let seen = false;
    let wearing = '';
    let nextClick = 1.2;
    let downUntil = 0;
    let clock = 0; // the time of the path: it runs slower than the real one, and stands still while the cursor rests
    let last = performance.now();
    let placed = false;
    const watcher = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
    watcher.observe(room);
    // what the page does with real moves and clicks, the cursors and an effect tried on the whole site included, must not hear these
    const hush = (event) => !event.isTrusted && event.stopPropagation();
    const enter = (event) => event.isTrusted && ((away = false), (ghost.style.opacity = 0));
    const leave = (event) => event.isTrusted && ((away = true), (ghost.style.opacity = 1));
    room.addEventListener('pointerdown', hush);
    room.addEventListener('pointermove', hush);
    room.addEventListener('pointerenter', enter);
    room.addEventListener('pointerleave', leave);
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const passed = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!away || !seen) return;
      // an unhurried hand: it drifts, slows to a stop, rests a few seconds and sets off again. Each stage rests at its own time, so a page of them is never all in motion.
      const breath = 0.5 + 0.5 * Math.sin((now / 1000) * ((2 * Math.PI) / REST_EVERY) + phase * 1.7);
      const going = Math.min(1, Math.max(0, (breath - 0.3) / 0.3));
      const pace = top * going * going * (3 - 2 * going);
      if (!pace && placed) return;
      placed = true;
      clock += passed * pace;
      const box = room.getBoundingClientRect();
      const t = clock + phase;
      const x = box.width / 2 + box.width * 0.34 * Math.sin(t * 0.9);
      const y = box.height / 2 + box.height * 0.24 * Math.sin(t * 1.9 + 0.6);
      const under = document.elementFromPoint(box.left + x, box.top + y);
      const target = under && room.contains(under) ? under : room;
      const where = { bubbles: true, clientX: box.left + x, clientY: box.top + y, pointerType: 'mouse', button: 0 };
      target.dispatchEvent(new PointerEvent('pointermove', where));
      if (clicks && t > nextClick) {
        nextClick = t + 1.3;
        downUntil = t + 0.16;
        target.dispatchEvent(new PointerEvent('pointerdown', where));
        setTimeout(() => window.dispatchEvent(new PointerEvent('pointerup', where)), 160);
      }
      const state = target.closest(HAND) ? (t < downUntil ? 'press-2' : 'pointer') : 'arrow';
      if (wearing !== state) {
        wearing = state;
        ghost.src = picture(state, pack);
      }
      const [hotX, hotY] = SPOTS[pack][state];
      ghost.style.transform = `translate(${x - hotX}px, ${y - hotY}px)`;
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      room.removeEventListener('pointerdown', hush);
      room.removeEventListener('pointermove', hush);
      room.removeEventListener('pointerenter', enter);
      room.removeEventListener('pointerleave', leave);
      ghost.remove();
    };
  }, [stage, pack, clicks, phase, on, drawn, top]);
}
