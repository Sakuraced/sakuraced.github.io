"use strict";

// Drawing coordinates for a moving slice of a high-dimensional space.
// The two anchors stage the camera's before/after views. They are neither
// model data nor measurements of performance.
const decisionGeometry = (() => {
  const initial = [-1.18, .64];
  const updated = [.72, -.89];

  // A smooth chart of the open disk for the illustration. The embedding
  // in journey.js bends this chart into the visible constraint surface.
  function map([x,y]) {
    const scale = Math.hypot(1,x,y);
    return [x/scale, y/scale];
  }
  function geometry(change) {
    const output = initial.map((v,i) => v + (updated[i]-v)*change);
    const proposal = map(output);
    const [a,b] = proposal;
    const decision = [.16*a - .18*b, .18*a + .16*b];
    return {output,proposal,decision};
  }

  // A curved path within the same chart. Its radius about the final
  // decision shrinks continuously as the light crosses the surface.
  function refine({proposal,decision}, s) {
    const dx = proposal[0]-decision[0], dy = proposal[1]-decision[1];
    const angle = s*1.48, r = (1-s)**1.4;
    return [decision[0]+r*(dx*Math.cos(angle)-dy*Math.sin(angle)),
            decision[1]+r*(dy*Math.cos(angle)+dx*Math.sin(angle))];
  }
  return {map, geometry, refine};
})();
