import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import SPOTS from '../dist/packs.js';
import { Spinner } from '../src/spinners/index.js';
import { registryUrl } from '../agents/where.js';
import { PACKS } from './catalog.js';

/** The name the snippets import from. One place to change it when the library gets its name. */
export const PKG = 'opensuite';

/** What the visitor has chosen for the whole site: the cursor it wears and how that behaves. Lives for the visit only. */
export const Site = createContext(null);
export const useSite = () => useContext(Site);

/** The antique rose of the site, as a colour a canvas can take: the detail of every spinner is drawn in it. Lighter on black, deeper on white. */
export const ROSE = { light: '#b9777b', dark: '#d9a19c' };
export const useRose = () => ROSE[useSite().theme] ?? ROSE.dark;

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

/** `wrap` is for words instead of code: the lines fold instead of running off the side. */
export function Code({ text, wrap = false }) {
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
    <div className={wrap ? 'code code-wrap' : 'code'}>
      <button className="copy" type="button" onClick={copy}>
        {said}
      </button>
      <pre>{text}</pre>
    </div>
  );
}

/* ---- install ---- */

const MANAGERS = [
  ['npm', 'npm i'],
  ['pnpm', 'pnpm add'],
  ['yarn', 'yarn add'],
  ['bun', 'bun add'],
  // no package at all: the shadcn CLI copies the source into the project
  ['shadcn', 'npx shadcn@latest add'],
];
const MANAGER_KEY = 'opensuite-manager';

// the package manager picked on one page is the one every page shows, on this visit and the next
let manager = 'npm';
try {
  const kept = localStorage.getItem(MANAGER_KEY);
  if (MANAGERS.some(([name]) => name === kept)) manager = kept;
} catch {
  // a browser that keeps nothing: the choice lasts for the visit
}
const watchers = new Set();
const watch = (tell) => {
  watchers.add(tell);
  return () => watchers.delete(tell);
};
const pick = (name) => {
  manager = name;
  try {
    localStorage.setItem(MANAGER_KEY, name);
  } catch {
    // nothing to keep it in
  }
  watchers.forEach((tell) => tell());
};

/**
 * The one command that puts the library in a project, ready to copy, in the words of the package manager in use.
 * `needs` is what else a family wants beside the package. `plain` leaves the choice of manager out, where there is room for the command alone.
 * `item` is what the shadcn CLI copies for this page: a family, one cursor, an example. It brings what it needs by itself.
 */
export function Install({ needs = '', plain = false, item = 'opensuite' }) {
  const using = useSyncExternalStore(watch, () => manager);
  const [copied, setCopied] = useState(false);
  const verb = MANAGERS.find(([name]) => name === using)[1];
  const what = using === 'shadcn' ? registryUrl(item) : needs ? `${PKG} ${needs}` : PKG;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${verb} ${what}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // no clipboard here: the command can still be selected
    }
  };
  return (
    <div className={plain ? 'install install-plain' : 'install'}>
      {!plain && (
        <div className="seg" role="group" aria-label="Package manager">
          {MANAGERS.map(([name]) => (
            <button key={name} type="button" aria-pressed={name === using} onClick={() => pick(name)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <code>
        <i aria-hidden="true">$</i>
        <span>
          {verb} <b>{what}</b>
        </span>
      </code>
      <button className="copy" type="button" aria-label={`Copy the command: ${verb} ${what}`} onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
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
          <i>›</i>
          {name ? <a href={`#${family.id}`}>{family.name}</a> : <span>{family.name}</span>}
        </>
      )}
      {name && (
        <>
          <i>›</i>
          <span>{name}</span>
        </>
      )}
    </p>
  );
}

/** The top of a page. Under its words goes the command that installs what the page is about: `needs` is what that wants beside the package. */
export function Head({ family, name, title, lede, aside, needs, item, children }) {
  return (
    <div className="head">
      <Crumbs family={family} name={name} />
      <div className="head-row">
        <h1>{title}</h1>
        {aside}
      </div>
      <p className="lede">{lede}</p>
      <Install needs={needs} item={item} />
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
        ‹ {before.name}
      </a>
      <a href={`#${family}/${after.id}`} title="Next (right arrow)">
        {after.name} ›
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

/** The small picture of a component: the arrow of a cursor, the kind of an effect, the orb itself, the spinner as it turns. */
export function Thumb({ family, id, group }) {
  const rose = useRose();
  return (
    <span className="thumb" data-family={family} data-id={id}>
      {family === 'cursors' && <img src={picture('arrow', id)} alt="" loading="lazy" />}
      {family === 'effects' && (
        <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {GLYPHS[group] ?? GLYPHS.Followers}
        </svg>
      )}
      {family === 'orbs' && <img src={orbPicture(id)} alt="" loading="lazy" />}
      {family === 'spinners' && <Spinner design={id} size={24} accent={rose} aria-hidden="true" />}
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
      {/* the title, and what to know about it in the same breath and the same size, a shade quieter */}
      <span>
        {title}. <i>{note[0].toUpperCase() + note.slice(1)}.</i>
      </span>
      {href && (
        <a className="go" href={href}>
          {more} <b aria-hidden="true">›</b>
        </a>
      )}
    </h2>
  );
}

/* ---- what is on a stage where a cursor is tried ---- */

/** The button to drag follows the mouse while it is held, and stays inside the stage. */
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

/**
 * What a cursor or an effect is tried on: one button. A cursor page adds a second one to drag, since the open and the closed hand
 * only show on something that can be moved. The button leans under the tilt (`big` gives it the room to show it) and carries a label
 * for the label effect.
 */
export function Scene({ stage, say, hint, drag = false, big = false }) {
  const handle = useRef(null);
  const [presses, setPresses] = useState(0);
  useDraggable(handle, stage);
  return (
    <div className="stage-copy">
      <p>{say}</p>
      <div className="row">
        <button className={big ? 'btn btn-ink btn-big' : 'btn btn-ink'} type="button" id="press" data-tilt="" data-cursor-label="Press" onClick={() => setPresses(presses + 1)}>
          {presses ? `Pressed ${presses}×` : 'Press me'}
        </button>
        {drag && (
          <div className="btn btn-drag cursor-grab" id="puck" ref={handle} data-cursor-label="Drag">
            Drag me
          </div>
        )}
      </div>
      <p className="stage-hint">{hint}</p>
    </div>
  );
}

/** The same button, small, on the card of an effect. */
export function Mini() {
  return (
    <div className="mini">
      <button className="btn btn-ink" type="button" data-tilt="" data-cursor-label="Press">
        Button
      </button>
    </div>
  );
}

const HAND = 'a[href], button, .cursor-pointer, [role="button"]';

/**
 * A cursor that moves by itself over a stage, so the effect is seen before anyone touches it, and on a phone too.
 * It gives way to the real one as soon as that comes in.
 */
export function useAutoplay(stage, { pack, clicks = false, phase = 0, on = true, drawn = true }) {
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
    const born = performance.now();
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
      if (!away || !seen) return;
      const box = room.getBoundingClientRect();
      const t = (now - born) / 1000 + phase;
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
  }, [stage, pack, clicks, phase, on, drawn]);
}
