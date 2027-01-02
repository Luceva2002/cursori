'use client'; // for Next.js: this component runs in the browser. Other setups ignore the line.

import { useRef } from 'react';
import 'opensuite/cursors.css'; // every cursor. One alone is 'opensuite/gem.css'
import { useCursors } from 'opensuite/cursors';
import { magnet, sparks, spotlight, useCursorEffect } from 'opensuite/effects';
import './landing.css';

export default function Landing({ pack = 'gem' }) {
  const page = useRef(null);
  // All four stay inside this section. Leave the ref out and they take the whole page.
  useCursors(pack, {}, page); // the cursor: arrow, hand, and the finger that goes down on a click
  useCursorEffect(spotlight, { radius: 280 }, page); // a pool of light follows it
  useCursorEffect(magnet, { pull: 0.4 }, page); // what can be clicked leans toward it
  useCursorEffect(sparks, {}, page); // a click throws sparks

  return (
    <section className="ld" ref={page}>
      <nav>
        <b>Lumen</b>
        <button type="button">Product</button>
        <button type="button">Pricing</button>
        <button type="button">Docs</button>
        <button type="button" className="ld-in">
          Sign in
        </button>
      </nav>
      <div className="ld-hero">
        <p>New · Realtime sync</p>
        <h2>Your team’s notes, always on the same page.</h2>
        <div>
          <button type="button" className="ld-go">
            Start free
          </button>
          <button type="button" className="ld-more">
            See how it works
          </button>
        </div>
      </div>
    </section>
  );
}
