import { useEffect, useMemo, useRef, useState } from 'react';
import { FAMILIES, ITEMS } from './catalog.js';
import { Lens, Thumb } from './parts.jsx';

const FAMILY = Object.fromEntries(FAMILIES.map((family) => [family.id, family]));

const STARTERS = ['cursors/chrome', 'cursors/clay', 'cursors/pixel', 'effects/ring', 'effects/comet', 'effects/confetti', 'orbs/glass', 'orbs/fur', 'orbs/buddy', 'spinners/eyes', 'spinners/hourglass', 'spinners/orbit'];

/** What a search finds, best first: a name that begins with what was typed, then a name that holds it, then the rest. */
const search = (typed) => {
  const query = typed.trim().toLowerCase();
  if (!query) return STARTERS.map((href) => ITEMS.find((item) => item.href === `#${href}`)).filter(Boolean);
  const words = query.split(/\s+/);
  const has = (item, word) => item.words.includes(word) || FAMILY[item.family].name.toLowerCase().includes(word);
  const rank = (item) => {
    const name = item.name.toLowerCase();
    return name.startsWith(query) ? 0 : name.includes(query) ? 1 : item.id.toLowerCase().includes(query) ? 2 : 3;
  };
  // every word first; when that finds nothing, any of them, so a search of several words never comes back empty for one that is off
  let found = ITEMS.filter((item) => words.every((word) => has(item, word)));
  if (!found.length && words.length > 1) found = ITEMS.filter((item) => words.some((word) => has(item, word)));
  return found
    .map((item) => ({ item, score: rank(item) - words.filter((word) => has(item, word)).length }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 40)
    .map((entry) => entry.item);
};

/** The search over the whole library: type, move with the arrows, Enter opens. */
export function Search({ start = '', onClose }) {
  const [query, setQuery] = useState(start);
  const [at, setAt] = useState(0);
  const list = useRef(null);
  const hits = useMemo(() => search(query), [query]);
  // the families in the order of their best hit, each with its own
  const groups = useMemo(() => {
    const order = [...new Set(hits.map((item) => item.family))];
    return order.map((family) => ({ family: FAMILY[family], items: hits.filter((item) => item.family === family) }));
  }, [hits]);
  const flat = groups.flatMap((group) => group.items);

  useEffect(() => setAt(0), [query]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at]);

  const open = (item) => {
    location.hash = item.href.slice(1);
    onClose();
  };
  const key = (event) => {
    if (event.key === 'Escape') onClose();
    if (event.key === 'ArrowDown') (event.preventDefault(), setAt((at + 1) % Math.max(1, flat.length)));
    if (event.key === 'ArrowUp') (event.preventDefault(), setAt((at - 1 + flat.length) % Math.max(1, flat.length)));
    if (event.key === 'Enter' && flat[at]) open(flat[at]);
  };

  return (
    <div className="search-veil" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="search" role="dialog" aria-label="Search the library" onKeyDown={key}>
        <label className="search-field">
          <Lens size={18} />
          <input autoFocus type="text" value={query} placeholder={`Search ${ITEMS.length} components`} aria-label="Search" onChange={(event) => setQuery(event.target.value)} />
          <kbd>esc</kbd>
        </label>
        {flat.length ? (
          <div className="search-list" ref={list} role="listbox">
            {groups.map((group) => (
              <div key={group.family.id}>
                <h4>{query.trim() ? group.family.name : `Start with · ${group.family.name}`}</h4>
                {group.items.map((item) => (
                  <a
                    key={item.href}
                    className="hit"
                    href={item.href}
                    role="option"
                    aria-selected={flat[at] === item}
                    onPointerMove={() => setAt(flat.indexOf(item))}
                    onClick={(event) => {
                      event.preventDefault();
                      open(item);
                    }}
                  >
                    <Thumb family={item.family} id={item.id} group={item.group} />
                    <b>{item.name}</b>
                    <p>{item.say}</p>
                    <small>{item.group}</small>
                  </a>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p className="search-none">Nothing is called “{query}” yet. Try a material, such as clay or glass, or what it does, such as trail, click or wait.</p>
        )}
        <div className="search-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            {flat.length} {query.trim() ? 'found' : 'to start with'}
          </span>
        </div>
      </div>
    </div>
  );
}
