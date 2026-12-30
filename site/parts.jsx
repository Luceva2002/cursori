import { createContext, useContext, useEffect, useRef, useState } from 'react';
import SPOTS from '../dist/packs.js';
import { PACKS } from './catalog.js';

/** The name the snippets import from. One place to change it when the library gets its name. */
export const PKG = 'cursori';

/** What the visitor has chosen for the whole site: the cursor it wears and how that behaves. Lives for the visit only. */
export const Site = createContext(null);
export const useSite = () => useContext(Site);

const PICTURES = import.meta.glob('../packs/*/*@2x.png', { eager: true, query: '?url', import: 'default' });
/** The drawing of one state of one pack. */
export const picture = (state, pack) => PICTURES[`../packs/${pack}/${state}@2x.png`];
export const isMetal = (pack) => PACKS.some((metal) => metal.id === pack);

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
          <button key={name} type="button" aria-pressed={name === file} onClick={() => setFile(name)}>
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

export function Head({ crumb, title, lede, children }) {
  return (
    <div className="head">
      <p className="crumb">{crumb}</p>
      <h1>{title}</h1>
      <p className="lede">{lede}</p>
      {children}
    </div>
  );
}

export function Shelf({ title, note, href, more }) {
  return (
    <h2 className="shelf">
      {title} <span>{note}</span>
      {href && (
        <a className="more" href={href}>
          {more}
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

/** The things every cursor and effect is tried on: two buttons, a card that leans and a square to drag. */
export function Scene({ stage, say, hint }) {
  const puck = useRef(null);
  const [presses, setPresses] = useState(0);
  useDraggable(puck, stage);
  return (
    <>
      <div className="stage-copy">
        <p>{say}</p>
        <div className="row">
          <button className="btn btn-metal" type="button" id="press" data-cursor-label="Press" onClick={() => setPresses(presses + 1)}>
            {presses ? `Pressed ${presses}×` : 'Press me'}
          </button>
          <button className="btn" type="button" data-cursor-label="Hover">
            Hover me
          </button>
        </div>
        <p className="stage-hint">{hint}</p>
      </div>
      <div className="stage-things">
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

export function Mini() {
  return (
    <div className="mini">
      <button className="btn btn-metal" type="button" data-cursor-label="Press">
        Button
      </button>
      <div className="tile cursor-pointer" data-tilt="" data-cursor-label="Open">
        <i />
      </div>
    </div>
  );
}

const HAND = 'a[href], button, .cursor-pointer, [role="button"]';

/**
 * A cursor that moves by itself over a stage, so the effect is seen before anyone touches it, and on a phone too.
 * It gives way to the real one as soon as that comes in.
 */
export function useAutoplay(stage, { pack, clicks = false, phase = 0, on = true }) {
  useEffect(() => {
    const room = stage.current;
    if (!on || QUIET || !room) return;
    const ghost = document.createElement('img');
    ghost.alt = '';
    ghost.style.cssText = 'position:absolute;left:0;top:0;width:40px;height:40px;pointer-events:none;z-index:2147483001;will-change:transform';
    ghost.src = picture('arrow', pack);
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
    // what the page does with real clicks, the cursors of the site included, must not hear these
    const hush = (event) => !event.isTrusted && event.stopPropagation();
    const enter = (event) => event.isTrusted && ((away = false), (ghost.style.opacity = 0));
    const leave = (event) => event.isTrusted && ((away = true), (ghost.style.opacity = 1));
    room.addEventListener('pointerdown', hush);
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
      room.removeEventListener('pointerenter', enter);
      room.removeEventListener('pointerleave', leave);
      ghost.remove();
    };
  }, [stage, pack, clicks, phase, on]);
}
