'use client';
import { useEffect, useRef } from 'react';
import { trail } from './trail.js';
import { pixels } from './pixels.js';
import { comet } from './comet.js';
import { stardust } from './stardust.js';
import { bubbles } from './bubbles.js';
import { textTrail } from './textTrail.js';
import { spotlight } from './spotlight.js';
import { flashlight } from './flashlight.js';
import { ring } from './ring.js';
import { invert } from './invert.js';
import { target } from './target.js';
import { label } from './label.js';
import { blob } from './blob.js';
import { jelly } from './jelly.js';
import { crosshair } from './crosshair.js';
import { dots } from './dots.js';
import { compass } from './compass.js';
import { sparks } from './sparks.js';
import { ripple } from './ripple.js';
import { confetti } from './confetti.js';
import { magnet } from './magnet.js';
import { tilt } from './tilt.js';

/**
 * Runs a cursor effect for as long as the component lives, and again when its options change.
 * `target` is the ref of the element the effect stays inside; left out, it is the whole page.
 *
 *   useCursorEffect(ring, { size: 44 }, ref);
 */
export function useCursorEffect(effect, options = {}, target) {
  const key = JSON.stringify(options);
  useEffect(() => effect(target ? target.current : undefined, JSON.parse(key)), [effect, key, target]);
}

/** One component per effect: alone it works on the whole page, with children only inside what it wraps. */
const component = (effect, name) => {
  function Effect({ as: Tag = 'div', className, style, children, ...options }) {
    const box = useRef(null);
    const inside = children != null;
    useCursorEffect(effect, options, inside ? box : undefined);
    return inside ? (
      <Tag ref={box} className={className} style={style}>
        {children}
      </Tag>
    ) : null;
  }
  Effect.displayName = name;
  return Effect;
};

// trails
export const GhostTrail = component(trail, 'GhostTrail');
export const PixelTrail = component(pixels, 'PixelTrail');
export const CometTrail = component(comet, 'CometTrail');
export const StardustTrail = component(stardust, 'StardustTrail');
export const BubbleTrail = component(bubbles, 'BubbleTrail');
export const TextTrail = component(textTrail, 'TextTrail');
// light
export const Spotlight = component(spotlight, 'Spotlight');
export const Flashlight = component(flashlight, 'Flashlight');
// followers
export const RingCursor = component(ring, 'RingCursor');
export const InvertCursor = component(invert, 'InvertCursor');
export const TargetCursor = component(target, 'TargetCursor');
export const LabelCursor = component(label, 'LabelCursor');
export const BlobCursor = component(blob, 'BlobCursor');
export const JellyCursor = component(jelly, 'JellyCursor');
export const CrosshairCursor = component(crosshair, 'CrosshairCursor');
// fields
export const DotGrid = component(dots, 'DotGrid');
export const CompassField = component(compass, 'CompassField');
// clicks
export const ClickSparks = component(sparks, 'ClickSparks');
export const ClickRipple = component(ripple, 'ClickRipple');
export const ClickConfetti = component(confetti, 'ClickConfetti');
// hover
export const Magnet = component(magnet, 'Magnet');
export const Tilt = component(tilt, 'Tilt');
