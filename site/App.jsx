import { useEffect, useMemo, useState } from 'react';
import { Cursors } from '../src/cursors/index.js';
import { CURSORS, EFFECTS, EFFECT_GROUPS, FAMILIES, ORBS, PACKS } from './catalog.js';
import { Code, Head, PKG, Site, isMetal, picture, useSite } from './parts.jsx';
import { CursorDetail, CursorsPage, CursorsShelf, EffectDetail, EffectsPage, EffectsShelf } from './cursors.jsx';
import { OrbDetail, OrbsPage, OrbsShelf } from './orbs.jsx';

const LISTS = { cursors: CURSORS, effects: EFFECTS, orbs: ORBS };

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

/* ---- the frame around the pages ---- */

function Metals() {
  const { pack, setPack } = useSite();
  const worn = !isMetal(pack) && CURSORS.find((spec) => spec.pack === pack);
  return (
    <div className="metals" role="group" aria-label="Metal of the cursor on this site">
      {/* a cursor that is not a metal shows next to them, with the way back to its page */}
      {worn && (
        <a className="wearing" href={`#cursors/${worn.id}`}>
          <img src={picture('arrow', pack)} alt="" />
          {worn.name}
        </a>
      )}
      {PACKS.map((metal) => (
        <button key={metal.id} className="metal" type="button" style={{ '--swatch': metal.swatch }} aria-pressed={metal.id === pack} aria-label={metal.name} title={metal.name} onClick={() => setPack(metal.id)} />
      ))}
    </div>
  );
}
function Side({ route }) {
  const here = route.spec ? `${route.family}/${route.spec.id}` : route.family ?? '';
  const link = (to, name, count) => (
    <li key={to}>
      <a href={`#${to}`} aria-current={to === here ? 'page' : undefined}>
        {name}
        {count != null && <span>{count}</span>}
      </a>
    </li>
  );
  const section = (title, family, items) => (
    <section key={title}>
      <h2>{title}</h2>
      <ul>{items.map((spec) => link(`${family}/${spec.id}`, spec.name))}</ul>
    </section>
  );
  // the place you are at stays in sight in the long list
  useEffect(() => {
    document.querySelector('.side [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [here]);
  return (
    <nav className="side" aria-label="The library">
      <section>
        <h2>Library</h2>
        <ul>
          {link('', 'Overview')}
          {FAMILIES.map((family) => link(family.id, family.name, family.count))}
        </ul>
      </section>
      {section('Cursors', 'cursors', CURSORS)}
      {EFFECT_GROUPS.map((group) => section(group, 'effects', EFFECTS.filter((spec) => spec.group === group)))}
      {section('Voice orbs', 'orbs', ORBS)}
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

function Home() {
  return (
    <>
      <Head
        crumb="Library"
        title={
          <>
            {CURSORS.length} cursors, {EFFECTS.length} effects, <em>{ORBS.length} voice orbs</em>.
          </>
        }
        lede="A React component library that grows one family at a time. Every piece runs live on this page, has controls to tune it and shows the code to copy. Under each component there is a plain script, for the sites that have no React."
      >
        <div className="doors">
          {FAMILIES.map((family) => (
            <a key={family.id} className="door" href={`#${family.id}`}>
              <b>
                {family.count} <span>{family.name}</span>
              </b>
              <p>{family.say}</p>
            </a>
          ))}
        </div>
      </Head>
      <Code text={START} />
      <CursorsShelf count={8} />
      <EffectsShelf ids={['trail', 'comet', 'ring', 'target', 'dots', 'confetti']} />
      <OrbsShelf ids={['glass', 'fur', 'beads', 'buddy', 'holo', 'urchin', 'cloud', 'voxel']} />
    </>
  );
}

const PAGES = { cursors: CursorsPage, effects: EffectsPage, orbs: OrbsPage };
const DETAILS = { cursors: CursorDetail, effects: EffectDetail, orbs: OrbDetail };

export function App() {
  const route = useRoute();
  const [pack, setPack] = useState('chrome');
  const [press, setPress] = useState(true);
  const [rude, setRude] = useState(false);
  const site = useMemo(
    () => ({ pack, press, rude, setPack, setPress, setRude, wear: (name) => setPack((worn) => (worn === name ? 'chrome' : name)) }),
    [pack, press, rude],
  );

  // the site keeps its metal look under a cursor that is not a metal
  useEffect(() => {
    document.documentElement.dataset.metal = isMetal(pack) ? pack : 'chrome';
  }, [pack]);

  useEffect(() => {
    const family = FAMILIES.find((item) => item.id === route.family);
    document.title = route.spec ? `${route.spec.name} · ${family.name} · Cursori` : family ? `${family.name} · Cursori` : 'Cursori';
  }, [route]);

  const Page = route.spec ? DETAILS[route.family] : PAGES[route.family] ?? Home;
  return (
    <Site.Provider value={site}>
      <Cursors pack={pack} press={press} rude={rude} />
      <header className="bar">
        <a className="mark" href="#" aria-label="Cursori, the whole library">
          cursori
        </a>
        <span className="version">v0.2</span>
        <nav className="families" aria-label="Families">
          {FAMILIES.map((family) => (
            <a key={family.id} href={`#${family.id}`} aria-current={route.family === family.id ? 'page' : undefined}>
              {family.name}
            </a>
          ))}
        </nav>
        <Metals />
      </header>
      <div className="shell">
        <Side route={route} />
        <main>
          <Page key={route.spec ? `${route.family}/${route.spec.id}` : route.family ?? 'home'} spec={route.spec} />
        </main>
      </div>
      {route.family !== 'orbs' && <p className="touch-note">The cursors need a mouse: open this page on a computer to try them. Taps still fire the click effects.</p>}
    </Site.Provider>
  );
}
