import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Cursors } from '../src/cursors/index.js';
import { blob, useCursorEffect } from '../src/effects/index.js';
import { CURSORS, EFFECTS, FAMILIES, ITEMS, LISTS, ORBS, SPINNERS } from './catalog.js';
import { Code, Lens, PKG, Shelf, Site, Thumb, isMetal, picture, useAutoplay, useSite } from './parts.jsx';
import { CursorDetail, CursorsPage, CursorsShelf, EffectDetail, EffectsPage, EffectsShelf, SiteEffect } from './cursors.jsx';
import { Orb, OrbDetail, OrbsPage, OrbsShelf } from './orbs.jsx';
import { Search } from './search.jsx';
import { SpinnerDetail, SpinnersPage, SpinnersShelf } from './spinners.jsx';
import { Spinner } from '../src/spinners/index.js';

/** Where an address leads. `#cursors/clay`, `#effects/ring`, `#orbs/glass`, `#spinners/eyes`; a family alone is its gallery. */
const read = (hash) => {
  const path = decodeURIComponent(hash.replace(/^#\/?/, ''));
  const [family, id] = path.split('/');
  if (LISTS[family]) {
    const spec = LISTS[family].find((item) => item.id === id);
    return spec ? { family, spec } : { family };
  }
  // addresses from before the library had families: #chrome, #ring
  for (const old of ['cursors', 'effects']) {
    const spec = LISTS[old].find((item) => item.id === path);
    if (spec) return { family: old, spec };
  }
  return {};
};

const useRoute = () => {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const change = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  return useMemo(() => read(hash), [hash]);
};

/* ---- themes ---- */

const THEMES = [
  { id: 'light', name: 'Light', swatch: 'linear-gradient(135deg, #f8f6f1 50%, #f0441f 50%)' },
  { id: 'dark', name: 'Dark', swatch: 'linear-gradient(135deg, #060607 50%, #f0441f 50%)' },
];

// only a theme picked with the switch is kept, so a visit that never touched it follows the default
const THEME_KEY = 'opensuite-theme-picked';

/** The theme of the visit: the one in the address (?theme=dark), else the one picked last time, else dark. */
const firstTheme = () => {
  const asked = new URLSearchParams(location.search).get('theme');
  let kept = null;
  try {
    kept = localStorage.getItem(THEME_KEY);
  } catch {
    // a browser that keeps nothing: the theme lasts for the visit
  }
  return THEMES.find((theme) => theme.id === (asked ?? kept))?.id ?? 'dark';
};

function Themes({ theme, onChange }) {
  return (
    <div className="themes" role="group" aria-label="Theme">
      {THEMES.map((item) => (
        <button key={item.id} type="button" style={{ '--swatch': item.swatch }} aria-pressed={item.id === theme} aria-label={`${item.name} theme`} title={`${item.name} theme`} onClick={() => onChange(item.id)}>
          <i />
          <span>{item.name}</span>
        </button>
      ))}
    </div>
  );
}

/* ---- the frame around the pages ---- */

const MAC = /Mac|iPhone|iPad/.test(navigator.platform);

function Find({ big }) {
  const { find } = useSite();
  return (
    <button className={big ? 'find find-big' : 'find'} type="button" onClick={() => find('')}>
      <Lens size={big ? 18 : 16} />
      <span>
        {big ? `Search ${ITEMS.length} components` : 'Search'}
        <i>{big ? ': clay, trail, glass…' : ' components'}</i>
      </span>
      <kbd>{MAC ? '⌘K' : 'Ctrl K'}</kbd>
    </button>
  );
}

function Side({ route, open, onClose }) {
  const here = route.spec ? `${route.family}/${route.spec.id}` : route.family ?? '';
  // a click with the mouse does not leave the link holding the focus: the ring is for who moves with the keyboard
  const leave = (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    if (event.detail > 0) link.blur();
    onClose();
  };
  return (
    <nav className="side" aria-label="The library" data-open={open} onClick={leave}>
      <ul>
        <li>
          <a href="#" aria-current={here === '' ? 'page' : undefined}>
            Overview
          </a>
        </li>
        {/* a family is one line that goes straight to its page: the components are found there, and in the search */}
        {FAMILIES.map((family) => (
          <li key={family.id} className="family">
            <a href={`#${family.id}`} aria-current={here === family.id ? 'page' : route.family === family.id ? 'true' : undefined}>
              {family.name}
              <span>{family.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The families, in the bar of a wide screen. On a phone they are in the drawer. */
function Top({ route }) {
  return (
    <nav className="top" aria-label="Families">
      {FAMILIES.map((family) => (
        <a key={family.id} href={`#${family.id}`} aria-current={route.family === family.id ? (route.spec ? 'true' : 'page') : undefined} onClick={(event) => event.detail > 0 && event.currentTarget.blur()}>
          {family.name}
        </a>
      ))}
    </nav>
  );
}

/* ---- the first page ---- */

const START = `import '${PKG}/chrome.css';
import { Cursors } from '${PKG}/cursors';
import { RingCursor } from '${PKG}/effects';
import { VoiceOrb } from '${PKG}/orbs';
import { Spinner } from '${PKG}/spinners';

export default function App() {
  return (
    <>
      <Cursors pack="chrome" />
      <RingCursor />
      <VoiceOrb design="glass" state="listening" size={160} />
      <Spinner design="hourglass" size={32} />
    </>
  );
}`;

const TRY = ['cursors/clay', 'cursors/pixel', 'effects/comet', 'effects/confetti', 'orbs/glass', 'orbs/fur', 'spinners/eyes', 'spinners/hourglass'];

/** What a family looks like, alive, on its door. */
function Trail() {
  const { pack } = useSite();
  const stage = useRef(null);
  useCursorEffect(blob, {}, stage);
  useAutoplay(stage, { pack, drawn: false });
  return <div className="case" ref={stage} />;
}

function Preview({ family }) {
  if (family === 'effects') return <Trail />;
  return (
    <div className="case" data-family={family}>
      {family === 'cursors' && ['chrome', 'clay', 'neon', 'gummy', 'pixel'].map((id) => <img key={id} src={picture('arrow', id)} alt="" />)}
      {family === 'orbs' && ['glass', 'fur', 'buddy'].map((id, index) => <Orb key={id} design={id} state={['idle', 'speaking', 'listening'][index]} size={148} />)}
      {family === 'spinners' && ['eyes', 'hourglass', 'orbit', 'sprout'].map((id) => <Spinner key={id} design={id} size={84} />)}
    </div>
  );
}

function Home() {
  return (
    <>
      <div className="hero">
        <p className="crumb">Open React components</p>
        <h1>
          The parts that make an interface <em>feel alive</em>.
        </h1>
        <p className="lede">
          {CURSORS.length} custom cursors, {EFFECTS.length} cursor effects, {ORBS.length} voice orbs and {SPINNERS.length} loading spinners, with more families on the way. Every piece runs live on its page, has controls to tune it and the code to copy.
        </p>
        <Find big />
        <div className="chips">
          Try
          {TRY.map((href) => {
            const item = ITEMS.find((found) => found.href === `#${href}`);
            return (
              <a key={href} className="chip" href={item.href}>
                <Thumb family={item.family} id={item.id} group={item.group} />
                {item.name}
              </a>
            );
          })}
        </div>
      </div>
      {/* a family is a tile: what it is called, what it is, and the thing itself, large */}
      <div className="doors">
        {FAMILIES.map((family) => (
          <a key={family.id} className="door" href={`#${family.id}`}>
            <div className="door-copy">
              <h2>{family.name}</h2>
              <p>{family.say}</p>
              <span className="go">
                See all {family.count} <b aria-hidden="true">›</b>
              </span>
            </div>
            <Preview family={family.id} />
          </a>
        ))}
      </div>
      <Shelf title="Start" note="one import per family" />
      <Code text={START} />
      <p className="note">The package is not on npm yet. Until it is, the Code tab of every component shows the files to copy into your project. Under each component there is also a plain script, for the sites that have no React.</p>
      <CursorsShelf count={8} />
      <EffectsShelf ids={EFFECTS.slice(0, 8).map((spec) => spec.id)} />
      <OrbsShelf ids={['voxel', 'cloud', 'urchin', 'holo', 'buddy', 'beads', 'fur', 'glass']} />
      <SpinnersShelf ids={SPINNERS.slice(0, 8).map((spec) => spec.id)} />
    </>
  );
}

const PAGES = { cursors: CursorsPage, effects: EffectsPage, orbs: OrbsPage, spinners: SpinnersPage };
const DETAILS = { cursors: CursorDetail, effects: EffectDetail, orbs: OrbDetail, spinners: SpinnerDetail };

export function App() {
  const route = useRoute();
  const [pack, setPack] = useState('gummy'); // the cursor the site opens with
  const [press, setPress] = useState(true);
  const [rude, setRude] = useState(true); // a click on nothing gets its answer from the first visit
  const [effect, setEffect] = useState(null); // the effect tried on the whole site, or null
  const [theme, setTheme] = useState(firstTheme);
  const [finding, setFinding] = useState(null); // what the search opens with, or null while it is closed
  const [menu, setMenu] = useState(false);
  const find = useCallback((query = '') => setFinding(query), []);
  const site = useMemo(
    () => ({
      pack,
      press,
      rude,
      theme,
      effect,
      setPack,
      setPress,
      setRude,
      find,
      wear: (name) => setPack((worn) => (worn === name ? 'chrome' : name)),
      tryOn: (id) => setEffect((running) => (running === id ? null : id)),
    }),
    [pack, press, rude, theme, effect, find],
  );

  // the site keeps its metal look under a cursor that is not a metal
  useEffect(() => {
    document.documentElement.dataset.metal = isMetal(pack) ? pack : 'chrome';
  }, [pack]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const pickTheme = useCallback((picked) => {
    setTheme(picked);
    try {
      localStorage.setItem(THEME_KEY, picked);
    } catch {
      // nothing to keep it in: the theme lasts for the visit
    }
  }, []);

  useEffect(() => {
    const family = FAMILIES.find((item) => item.id === route.family);
    document.title = route.spec ? `${route.spec.name} · ${family.name} · opensuite` : family ? `${family.name} · opensuite` : 'opensuite · open React components';
    setMenu(false);
  }, [route]);

  // the search is one key away from anywhere: ⌘K or Ctrl K, or a slash when nothing is being typed
  useEffect(() => {
    const key = (event) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName);
      if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
        event.preventDefault();
        setFinding((now) => (now == null ? '' : null));
      }
      if (event.key === 'Escape') {
        setMenu(false);
        // Esc turns off the effect tried on the whole site, unless it is closing the search
        if (!document.querySelector('.search')) setEffect(null);
      }
    };
    // heard on the way down, before the search closes itself on the same Esc
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, []);

  const worn = !isMetal(pack) && CURSORS.find((spec) => spec.pack === pack);
  const tried = EFFECTS.find((spec) => spec.id === effect);
  const Page = route.spec ? DETAILS[route.family] : PAGES[route.family] ?? Home;
  return (
    <Site.Provider value={site}>
      <Cursors pack={pack} press={press} rude={rude} />
      {effect && <SiteEffect key={effect} id={effect} />}
      <header className="bar">
        <div className="bar-start">
          <button className="menu" type="button" aria-label="Index of the library" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M3 6h12M3 12h12" />
            </svg>
          </button>
          <a className="mark" href="#" aria-label="opensuite, the whole library">
            open<b>suite</b>
          </a>
          <span className="version">v0.3</span>
        </div>
        <Top route={route} />
        <div className="bar-end">
          {/* a cursor worn on the whole site shows here, with the way back to its page */}
          {/* an effect tried on the whole site shows here, with the way to turn it off */}
          {tried && (
            <button className="trying" type="button" title="Turn the effect off (Esc)" aria-label={`${tried.name} is running on the whole site: turn it off`} onClick={() => setEffect(null)}>
              <i>Effect</i>
              <span>{tried.name}</span>
              <b aria-hidden="true">×</b>
            </button>
          )}
          {worn && (
            <a className="wearing" href={`#cursors/${worn.id}`} title="The cursor this site is wearing">
              <img src={picture('arrow', pack)} alt="" />
              <span>{worn.name}</span>
            </a>
          )}
          <Find />
          <Themes theme={theme} onChange={pickTheme} />
        </div>
      </header>
      <div className="shell">
        <Side route={route} open={menu} onClose={() => setMenu(false)} />
        <div className="veil" data-open={menu} onClick={() => setMenu(false)} />
        <main>
          {(route.family === 'cursors' || route.family === 'effects') && <p className="touch-note">The cursors need a mouse: open this page on a computer to try them. Here a cursor moves by itself to show them, and taps still fire the click effects.</p>}
          <Page key={route.spec ? `${route.family}/${route.spec.id}` : route.family ?? 'home'} spec={route.spec} />
          <footer className="foot">
            <span>
              open<b>suite</b> v0.3
            </span>
            <span>
              {ITEMS.length} components in {FAMILIES.length} families
            </span>
            <span>React, and a plain script under every piece</span>
            <a href="#" onClick={() => window.scrollTo(0, 0)}>
              Back to the top ↑
            </a>
          </footer>
        </main>
      </div>
      {finding != null && <Search start={finding} onClose={() => setFinding(null)} />}
    </Site.Provider>
  );
}
