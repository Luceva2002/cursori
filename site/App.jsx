import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Cursors } from '../src/cursors/index.js';
import { comet, useCursorEffect } from '../src/effects/index.js';
import { CURSORS, EFFECTS, EFFECT_GROUPS, FAMILIES, ITEMS, LISTS, ORBS } from './catalog.js';
import { Code, Lens, PKG, Shelf, Site, TRAIL_PACE, Thumb, isMetal, orbPicture, picture, useAutoplay, useSite } from './parts.jsx';
import { CursorDetail, CursorsPage, CursorsShelf, EffectDetail, EffectsPage, EffectsShelf, SiteEffect } from './cursors.jsx';
import { Orb, OrbDetail, OrbsPage, OrbsShelf } from './orbs.jsx';
import { Search } from './search.jsx';

/** Where an address leads. `#cursors/clay`, `#effects/ring`, `#orbs/glass`; a family alone is its gallery. */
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

const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

function Side({ route, open, onClose }) {
  const here = route.spec ? `${route.family}/${route.spec.id}` : route.family ?? '';
  // a family shows its components when you are in it, or when you unfold it
  const [unfolded, setUnfolded] = useState(() => new Set(route.family ? [route.family] : []));
  useEffect(() => {
    // moving to another family folds the one you left, so the index never grows into one long list
    if (route.family) setUnfolded((before) => (before.has(route.family) ? before : new Set([route.family])));
  }, [route.family]);
  const fold = (family) =>
    setUnfolded((before) => {
      const after = new Set(before);
      after.has(family) ? after.delete(family) : after.add(family);
      return after;
    });
  // the place you are at stays in sight in the long list
  useEffect(() => {
    document.querySelector('.side .items [aria-current]')?.scrollIntoView({ block: 'nearest' });
  }, [here]);

  const item = (family, spec) => (
    <li key={spec.id}>
      <a href={`#${family}/${spec.id}`} aria-current={`${family}/${spec.id}` === here ? 'page' : undefined}>
        {family === 'cursors' && <img src={picture('arrow', spec.id)} alt="" loading="lazy" />}
        {family === 'orbs' && (
          <span className="thumb" data-family="orbs" data-id={spec.id}>
            <img src={orbPicture(spec.id)} alt="" loading="lazy" />
          </span>
        )}
        {spec.name}
      </a>
    </li>
  );
  return (
    <nav className="side" aria-label="The library" data-open={open} onClick={(event) => event.target.closest('a') && onClose()}>
      <ul>
        <li>
          <a href="#" aria-current={here === '' ? 'page' : undefined}>
            Overview
          </a>
        </li>
      </ul>
      {FAMILIES.map((family) => {
        const shown = unfolded.has(family.id);
        return (
          <section key={family.id}>
            <div className="family">
              {/* the name opens the page of the family and, always, its list here: only the arrow folds it */}
              <a href={`#${family.id}`} aria-current={here === family.id ? 'page' : undefined} onClick={() => setUnfolded((before) => new Set(before).add(family.id))}>
                {family.name}
                <span>{family.count}</span>
              </a>
              <button className="fold" type="button" aria-expanded={shown} aria-label={`${shown ? 'Hide' : 'Show'} the ${family.name.toLowerCase()}`} onClick={() => fold(family.id)}>
                <Chevron />
              </button>
            </div>
            {shown && (
              <div className="items">
                {family.id === 'effects' ? (
                  EFFECT_GROUPS.map((group) => (
                    <div key={group}>
                      <h3>{group}</h3>
                      <ul>{EFFECTS.filter((spec) => spec.group === group).map((spec) => item('effects', spec))}</ul>
                    </div>
                  ))
                ) : (
                  <ul>{LISTS[family.id].map((spec) => item(family.id, spec))}</ul>
                )}
              </div>
            )}
          </section>
        );
      })}
    </nav>
  );
}

/* ---- the first page ---- */

const START = `import '${PKG}/chrome.css';
import { Cursors } from '${PKG}/cursors';
import { RingCursor } from '${PKG}/effects';
import { VoiceOrb } from '${PKG}/orbs';

export default function App() {
  return (
    <>
      <Cursors pack="chrome" />
      <RingCursor />
      <VoiceOrb design="glass" state="listening" size={160} />
    </>
  );
}`;

const TRY = ['cursors/clay', 'cursors/pixel', 'effects/comet', 'effects/confetti', 'orbs/glass', 'orbs/fur'];

/** What a family looks like, alive, on its door. */
function Trail() {
  const { pack } = useSite();
  const stage = useRef(null);
  useCursorEffect(comet, {}, stage);
  useAutoplay(stage, { pack, drawn: false, pace: TRAIL_PACE });
  return <div className="case" ref={stage} />;
}

function Preview({ family }) {
  if (family === 'effects') return <Trail />;
  return (
    <div className="case">
      {family === 'cursors' && ['chrome', 'clay', 'neon', 'gummy', 'pixel'].map((id) => <img key={id} src={picture('arrow', id)} alt="" />)}
      {family === 'orbs' && ['glass', 'fur', 'buddy'].map((id, index) => <Orb key={id} design={id} state={['idle', 'speaking', 'listening'][index]} size={104} />)}
    </div>
  );
}

function Home() {
  return (
    <>
      <div className="hero">
        <p className="crumb">
          <span>Open React components</span>
          <i>/</i>
          <span>{ITEMS.length} so far</span>
        </p>
        <h1>
          The parts that make an interface <em>feel alive</em>.
        </h1>
        <p className="lede">
          {CURSORS.length} custom cursors, {EFFECTS.length} cursor effects and {ORBS.length} voice orbs, with more families on the way. Every piece runs live on its page, has controls to tune it and the code to copy.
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
      <div className="doors">
        {FAMILIES.map((family) => (
          <a key={family.id} className="door" href={`#${family.id}`}>
            <Preview family={family.id} />
            <div className="door-foot">
              <b>
                {family.name} <span>{family.count}</span> <u>Open →</u>
              </b>
              <p>{family.say}</p>
            </div>
          </a>
        ))}
      </div>
      <Shelf title="Start" note="one import per family" />
      <Code text={START} />
      <p className="note">The package is not on npm yet. Until it is, the Code tab of every component shows the files to copy into your project. Under each component there is also a plain script, for the sites that have no React.</p>
      <CursorsShelf count={8} />
      <EffectsShelf ids={EFFECTS.slice(0, 6).map((spec) => spec.id)} />
      <OrbsShelf ids={['glass', 'fur', 'beads', 'buddy', 'holo', 'urchin', 'cloud', 'voxel']} />
    </>
  );
}

const PAGES = { cursors: CursorsPage, effects: EffectsPage, orbs: OrbsPage };
const DETAILS = { cursors: CursorDetail, effects: EffectDetail, orbs: OrbDetail };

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
        <button className="menu" type="button" aria-label="Index of the library" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M3 5h12M3 9h12M3 13h12" />
          </svg>
        </button>
        <a className="mark" href="#" aria-label="opensuite, the whole library">
          open<b>suite</b>
        </a>
        <span className="version">v0.2</span>
        <Find />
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
              {worn.name}
            </a>
          )}
          <Themes theme={theme} onChange={pickTheme} />
        </div>
      </header>
      <div className="shell">
        <Side route={route} open={menu} onClose={() => setMenu(false)} />
        <div className="veil" data-open={menu} onClick={() => setMenu(false)} />
        <main>
          {route.family && route.family !== 'orbs' && <p className="touch-note">The cursors need a mouse: open this page on a computer to try them. Here a cursor moves by itself to show them, and taps still fire the click effects.</p>}
          <Page key={route.spec ? `${route.family}/${route.spec.id}` : route.family ?? 'home'} spec={route.spec} />
          <footer className="foot">
            <span>
              open<b>suite</b> v0.2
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
