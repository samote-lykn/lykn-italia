// Reads a choreography: gives LYKYOU's pose at every instant (spec §52). Each song has its own file.
const CHANNELS = ["fR", "fL", "kR", "kL", "side", "hips", "pelvis", "down", "lean", "bend", "turn", "tX", "tY", "tZ", "happy", "wink", "sharp"];
const MOVE = .5; // beats: snaps to the pose, then holds it
const REST = [2.75, 2.6, .2, -.5]; // paw along the body: x towards its side, y, z forward, elbow (up +, down -)

export function dance(song, calm) {
  const beat = 60 / song.bpm, beats = song.beats + song.end.beats;
  const all = [[0, {}], ...song.poses, ...song.end.poses.map(([b, p]) => [b + song.beats, p])];
  all.push([beats, {}]);
  // with reduced motion: only paws and head, slowly
  const K = calm ? { lean: .3, hips: .35, tX: .4, tY: .4, tZ: .4, happy: 1, wink: 1, sharp: 1 } : null, KM = calm ? .5 : 1;
  const paw = (a = REST, z = REST, k) => REST.map((r, i) => { const da = a[i] ?? r, al = z[i] ?? r; return r + (da + (al - da) * k - r) * (i < 3 ? KM : 1); });
  return {
    beat, duration: beats * beat,
    pose(t) {
      const b = t / beat, out = {};
      let i = 1;
      while (i < all.length - 1 && all[i][0] < b) i++;
      const [ta, a] = all[i - 1], [tb, z] = all[i], m = Math.min(tb - ta, calm ? 1 : MOVE);
      const x = Math.min(1, Math.max(0, (b - tb + m) / m)), k = x * x * (3 - 2 * x);
      for (const v of CHANNELS) out[v] = ((a[v] || 0) * (1 - k) + (z[v] || 0) * k) * (K ? K[v] || 0 : 1);
      out.hR = paw(a.hR, z.hR, k); out.hL = paw(a.hL, z.hL, k);
      out.leap = calm ? 0 : (z.hop || 0) * 4 * x * (1 - x);
      // the foot that changes place leaves the ground
      const arch = calm ? 0 : 4 * x * (1 - x), lift = (v) => arch * Math.min(.75, Math.abs((z[v] || 0) - (a[v] || 0)) * .5);
      out.raiseR = lift("fR"); out.raiseL = lift("fL");
      return out;
    },
  };
}
