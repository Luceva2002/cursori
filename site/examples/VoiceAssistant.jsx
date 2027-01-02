'use client'; // for Next.js: this component runs in the browser. Other setups ignore the line.

import { useEffect, useRef, useState } from 'react';
import { VoiceOrb } from 'opensuite/orbs';
import './voice-assistant.css';

// A made-up exchange, so the example runs with no speech service behind it.
// In your app the words come from your speech-to-text and from your model: the orb only needs to be told the state.
const ASKED = 'What is the weather like in Rome tomorrow?';
const ANSWER = 'Sunny, with a high of 14 degrees. A light jacket will do.';

const SAYS = { idle: 'Tap to talk', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking' };

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
// a sentence as it arrives, one word more each time
const growing = (text) => text.split(' ').map((_, index, words) => words.slice(0, index + 1).join(' '));

export default function VoiceAssistant({ design = 'glass' }) {
  const [state, setState] = useState('idle');
  const [heard, setHeard] = useState('');
  const [said, setSaid] = useState('');
  const orb = useRef(null);
  // which exchange is running: a new tap, or leaving the page, ends the one before
  const turn = useRef(0);
  useEffect(() => () => void (turn.current += 1), []);

  const talk = async () => {
    const mine = (turn.current += 1);
    const live = () => turn.current === mine;
    orb.current?.poke();
    // a tap while it is busy stops it
    if (state !== 'idle') return setState('idle');

    setHeard('');
    setSaid('');
    setState('listening');
    for (const words of growing(ASKED)) {
      await wait(260);
      if (!live()) return;
      setHeard(words);
    }
    await wait(500);
    if (!live()) return;

    setState('thinking');
    await wait(1800);
    if (!live()) return;

    setState('speaking');
    for (const words of growing(ANSWER)) {
      if (!live()) return;
      setSaid(words);
      await wait(300);
    }
    if (live()) setState('idle');
  };

  return (
    <section className="va" data-state={state}>
      {/* with no `level` and no `mic` the orb makes up a voice; give it `mic={stream}` and it follows the real one */}
      <VoiceOrb ref={orb} className="va-orb" design={design} state={state} size={220} onClick={talk} />
      <p className="va-state" role="status">
        {SAYS[state]}
      </p>
      <div className="va-words">
        <p className="va-heard">{heard}</p>
        <p className="va-said">{said}</p>
      </div>
      <button className="va-talk" type="button" onClick={talk}>
        {state === 'idle' ? 'Talk' : 'Stop'}
      </button>
    </section>
  );
}
