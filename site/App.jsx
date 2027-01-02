import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Cursors } from '../src/cursors/index.js';
import { blob, useCursorEffect } from '../src/effects/index.js';
import { CURSORS, EFFECTS, FAMILIES, ITEMS, LISTS, ORBS, SPINNERS } from './catalog.js';
import { EXAMPLES } from './examples.js';
import { Code, Install, Lens, PKG, Shelf, Site, Thumb, isMetal, picture, useAutoplay, useSite, useRose } from './parts.jsx';
import { CursorDetail, CursorsPage, CursorsShelf, EffectDetail, EffectsPage, EffectsShelf, SiteEffect } from './cursors.jsx';
import { Orb, OrbDetail, OrbsPage, OrbsShelf } from './orbs.jsx';
import { Search } from './search.jsx';
import { AppSidebar } from './sidebar.jsx';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { SpinnerDetail, SpinnersPage, SpinnersShelf } from './spinners.jsx';
import { Spinner } from '../src/spinners/index.js';

// the examples bring three.js with them, for the orb of the assistant: they load when their page is opened
const ExamplesPage = lazy(() => import('./examples.jsx'));
const AiPage = lazy(() => import('./ai.jsx'));

/** Where an address leads. `#cursors/clay`, `#effects/ring`, `#orbs/glass`, `#spinners/eyes`; a family alone is its gallery. `#examples/voice` is the page of the examples, at that one. */
const read = (hash) => {
  const path = decodeURIComponent(hash.replace(/^#\/?/, ''));
  const [family, id] = path.split('/');
  if (family === 'ai') return { family };
  if (family === 'examples') return { family, example: EXAMPLES.find((example) => example.id === id)?.id };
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
  { id: 'light', name: 'Light', swatch: 'linear-gradient(135deg, #f5f5f7 50%, #b9777b 50%)' },
  { id: 'dark', name: 'Dark', swatch: 'linear-gradient(135deg, #000000 50%, #d9a19c 50%)' },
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

/** The switch between the two themes: one round key. It shows the theme the site is in, and a press goes to the other. */
function Themes({ theme, onChange }) {
  const other = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? Moon : Sun;
  return (
    <button className="themes" type="button" data-theme-now={theme} aria-label={`Switch to the ${other} theme`} title={`Switch to the ${other} theme`} onClick={() => onChange(other)}>
      <Icon key={theme} size={16} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

/* ---- the frame around the pages ---- */

const MAC = /Mac|iPhone|iPad/.test(navigator.platform);

// the cursor the site wears until another is picked: the chrome one, in rose
const FIRST_PACK = 'rose';

// the sidebar remembers in a cookie whether it was left folded
const SIDEBAR_OPEN = !/(^|; )sidebar_state=false/.test(document.cookie);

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

const TRY = ['cursors/gem', 'cursors/origami', 'effects/comet', 'effects/confetti', 'orbs/glass', 'orbs/fur', 'spinners/eyes', 'spinners/hourglass'];

/** What a family looks like, alive, on its door. */
function Trail() {
  const { pack } = useSite();
  const stage = useRef(null);
  useCursorEffect(blob, { colors: ['#b9777b', '#d9a19c', '#f1d3cd'] }, stage);
  useAutoplay(stage, { pack, drawn: false });
  return <div className="case" ref={stage} />;
}

function Preview({ family }) {
  const rose = useRose();
  if (family === 'effects') return <Trail />;
  return (
    <div className="case" data-family={family}>
      {family === 'cursors' && ['rose', 'fur', 'gold', 'gem', 'holo'].map((id) => <img key={id} src={picture('arrow', id)} alt="" />)}
      {family === 'orbs' && ['glass', 'fur', 'buddy'].map((id, index) => <Orb key={id} design={id} state={['idle', 'speaking', 'listening'][index]} size={148} />)}
      {family === 'spinners' && ['eyes', 'hourglass', 'orbit', 'sprout'].map((id) => <Spinner key={id} design={id} size={84} accent={rose} />)}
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
        <Install plain />
        {/* who it works with: each name leads to how */}
        <p className="works">
          Works with
          {['shadcn', 'Claude Code', 'Codex', 'Grok Build'].map((name) => (
            <a key={name} href="#ai">
              {name}
            </a>
          ))}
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
      <Shelf title="Start" note="one command, then one import per family" />
      <Install />
      <Code text={START} />
      <p className="note">Each family has a door of its own, so a page loads only what it shows: three.js comes along for the voice orbs and stays out of every page without one. Under each component there is also a plain script, for the sites that have no React.</p>
      <Shelf title="Examples" note="three real screens, ready to copy" href="#examples" more="All the examples" />
      <div className="grid grid-examples">
        {EXAMPLES.map((example) => (
          <article key={example.id} className="card card-example">
            <div className="stage case" data-example={example.id}>
              {example.id === 'voice' && <Orb design="glass" state="speaking" size={124} />}
              {example.id === 'loading' && (
                <span className="btn btn-ink">
                  <Spinner design="orbit" size={18} /> Deploying
                </span>
              )}
              {example.id === 'landing' && (
                <>
                  <span className="btn btn-ink">Start free</span>
                  <img src={picture('pointer', 'gem')} alt="" />
                </>
              )}
            </div>
            <div className="card-foot">
              <a href={`#examples/${example.id}`}>{example.name}</a>
              <p>{example.card}</p>
            </div>
          </article>
        ))}
      </div>
      <CursorsShelf count={8} />
      <EffectsShelf ids={EFFECTS.slice(0, 8).map((spec) => spec.id)} />
      <OrbsShelf ids={['voxel', 'cloud', 'urchin', 'holo', 'buddy', 'beads', 'fur', 'glass']} />
      <SpinnersShelf ids={SPINNERS.slice(0, 8).map((spec) => spec.id)} />
    </>
  );
}

const PAGES = { cursors: CursorsPage, effects: EffectsPage, orbs: OrbsPage, spinners: SpinnersPage, examples: ExamplesPage, ai: AiPage };
const DETAILS = { cursors: CursorDetail, effects: EffectDetail, orbs: OrbDetail, spinners: SpinnerDetail };

export function App() {
  const route = useRoute();
  const [pack, setPack] = useState(FIRST_PACK); // the cursor the site opens with
  const [press, setPress] = useState(true);
  const [rude, setRude] = useState(true); // a click on nothing gets its answer from the first visit
  const [effect, setEffect] = useState(null); // the effect tried on the whole site, or null
  const [theme, setTheme] = useState(firstTheme);
  const [finding, setFinding] = useState(null); // what the search opens with, or null while it is closed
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
      wear: (name) => setPack((worn) => (worn === name ? FIRST_PACK : name)),
      tryOn: (id) => setEffect((running) => (running === id ? null : id)),
    }),
    [pack, press, rude, theme, effect, find],
  );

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
    document.title = route.spec ? `${route.spec.name} · ${family.name} · opensuite` : family ? `${family.name} · opensuite` : route.family === 'examples' ? 'Examples · opensuite' : route.family === 'ai' ? 'Use with AI · opensuite' : 'opensuite · open React components';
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
      {/* the frame is the sidebar of shadcn/ui: the index on the left, folded to icons or open, and the page beside it */}
      <SidebarProvider defaultOpen={SIDEBAR_OPEN} style={{ '--sidebar-width': '15rem' }}>
        <AppSidebar route={route} pack={isMetal(pack) ? pack : FIRST_PACK} />
        <SidebarInset className="min-w-0">
          <header className="bar">
            <div className="bar-start">
              <SidebarTrigger title="Fold or open the index (⌘B, Ctrl B)" />
              <a className="mark" href="#" aria-label="opensuite, the whole library">
                open<b>suite</b>
              </a>
            </div>
            <div className="bar-end">
              {/* an effect tried on the whole site shows here, with the way to turn it off */}
              {tried && (
                <button className="trying" type="button" title="Turn the effect off (Esc)" aria-label={`${tried.name} is running on the whole site: turn it off`} onClick={() => setEffect(null)}>
                  <i>Effect</i>
                  <span>{tried.name}</span>
                  <b aria-hidden="true">×</b>
                </button>
              )}
              {/* a cursor worn on the whole site shows here, with the way back to its page */}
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
          <div className="page">
            {(route.family === 'cursors' || route.family === 'effects') && <p className="touch-note">The cursors need a mouse: open this page on a computer to try them. Here a cursor moves by itself to show them, and taps still fire the click effects.</p>}
            <Suspense fallback={null}>
              <Page key={route.spec ? `${route.family}/${route.spec.id}` : route.family ?? 'home'} spec={route.spec} at={route.example} />
            </Suspense>
            <footer className="foot">
              <span>
                open<b>suite</b>
              </span>
              <span>
                {ITEMS.length} components in {FAMILIES.length} families
              </span>
              <span>React, and a plain script under every piece</span>
              <a href="#" onClick={() => window.scrollTo(0, 0)}>
                Back to the top ↑
              </a>
            </footer>
          </div>
        </SidebarInset>
      </SidebarProvider>
      {finding != null && <Search start={finding} onClose={() => setFinding(null)} />}
    </Site.Provider>
  );
}
