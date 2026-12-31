// The chorus of ฉ่ำ (CHARM), from the official dance practice (spec §52). Each pose says on which beat it is reached.
// Right (R) and left (L) are the screen's. Missing entries count as zero (paws: along the body):
//   hR hL = where the paw goes: [x towards its side (negative: in front of the body, to the other side), y height, z forward, elbow up + or down -]
//   fR fL = foot outwards (negative: towards the other), kR kL = knee up
//   side = whole body sideways, hips = hips only, pelvis = pelvis forward (+) or back (-), down = how much he crouches,
//   lean = torso tilted (+ to the left), bend = torso forward, turn = body turned, tX tY tZ = head,
//   hop = small jump during the move, happy, wink, sharp = angular elbows (1) instead of soft ones (0)
const CHEEK = [3.5, 5.3, 2, -1], HIGH = [4, 6.7, 1.5, -.6], OUT = [4.5, 3.9, .8, -.5], HIP = [2.1, 1.7, 1.3, .1];
const CHEST = [-.3, 3.1, 2.3, -.3], BELLY = [.45, 2.1, 2.3, 0];
const POSE = { hR: BELLY, hL: BELLY, fR: .7, fL: .7, down: .24 };
const MID = [3.3, 4.7, 2, -1], HEAD = [3.6, 6.7, 1.8, -.4];
const EAR = [2.7, 8.3, 1.6, .5], SQUARE = { hR: [3.4, 1.5, .6, .6], hL: [3.3, 1.4, .7, .6], sharp: 1 }; // elbows out at the shoulders, forearms straight down
const FOLDED = { hR: [-.9, 3.1, 2.4, -.2], hL: [-.9, 2.5, 2.6, -.2], turn: .65, fR: .4, fL: .4, tY: -.25 };
const ON_HEAD = { hR: [2.3, 8.5, 1.7, 1], hL: [2.3, 8.5, 1.7, 1], fR: .3, fL: .3, down: .12 };
const SWAY = { turn: .7, tY: -.2, hR: [2.6, 2.3, -.4, -.5], hL: [1.6, 2.6, 2.1, -.5] }, SWAY2 = { ...SWAY, hR: [1.6, 2.6, 2.1, -.5], hL: [2.6, 2.3, -.4, -.5] };
const FINALE = { hR: CHEEK, hL: HIP, lean: -.1, side: .3, hips: .8, tZ: -.18, fR: .5, fL: .7, down: .12, wink: 1 };
// walk: where the body is and where the two feet are, all in the same unit (0 = in place, + to the right)
const step = (body, footR, footL, other) => ({ side: body, fR: footR, fL: -footL, ...other });
const facing = (v, hop) => ({ turn: .38 * v, tY: .1 * v, happy: 1, hR: hop ? HEAD : MID, hL: hop ? MID : HEAD });

export const CHARM = {
  name: "ฉ่ำ (CHARM)", video: "tffNejYFJH0", startAt: 109.5, bpm: 112, beats: 32,
  // steps corrected one by one watching the video; from 1:55 (10) he really walks, from 1:58 (16) the second half starts
  poses: [
    [.3, { hR: [3.7, 6.03, 2, -1], hL: [-.82, 2.89, 2.2, -.2], down: .5, lean: -.12, bend: .16, side: .85, hips: .75, tX: .1, tZ: -.2, fR: 1.93, fL: -.95 }], // Down to the right, one paw crosses
    [1, { hR: [3.5, 5.3, 2, -1], hL: [2.1, 1.7, 1.3, .1], down: -.11, lean: .04, side: 1.41, hips: -.5, fL: .14, fR: 1.05 }], // Wide step, paw on the hip
    [1.4, { hR: [3.5, 5.3, 2, -1], hL: [3.42, 1.31, .8, -.5], down: -.01, lean: .08, side: 1.46, hips: -.95, fL: 1, fR: .54, tZ: .14, happy: 1 }], // The paw opens
    [1.8, { hR: [3.5, 5.3, 2, -1], hL: [2.04, 5.8, 1.5, -.6], down: -.22, lean: .08, side: .51, hips: .5, fL: .95, fR: 1.05, tZ: .02, happy: 1 }], // The paw goes up
    [2.3, { hR: [3.5, 5.3, 2, -1], hL: [-.78, 2.49, 2.2, -.2], down: .5, lean: -.12, bend: .16, side: .85, hips: .75, tX: .1, tZ: -.2, fR: 1.05, fL: -.95 }], // Down to the right, second time
    [3, { hR: [3.5, 5.3, 2, -1], hL: [2.1, 1.7, 1.3, .1], down: -.11, lean: .04, side: 1.07, hips: -.5, fL: 1, fR: 1.05 }], // Wide step
    [3.4, { hR: [3.14, 6.51, 2, -1], hL: [2.98, .93, .8, -.5], down: .04, lean: .08, side: 1.35, hips: -.95, fL: 1, fR: 1.05, tZ: .14, happy: 1 }], // The paw opens
    [3.8, { hR: [3.5, 5.3, 2, -1], hL: [2.49, 6.18, 1.5, -.6], down: -.3, lean: .08, side: .78, hips: .5, fL: -.32, fR: 1.05, tZ: .02, happy: 1 }], // The paw goes up
    [4.2, { hR: [3.5, 5.3, 2, -1], hL: [-.77, 2.21, 2.2, -.2], down: .5, lean: -.12, bend: .16, side: .85, hips: .75, tX: .1, tZ: -.2, fR: 1.05, fL: -.95 }], // Down to the right, third time
    [4.8, { hR: [3.5, 5.3, 2, -1], hL: [2.1, 1.7, 1.3, .1], down: -.03, lean: .04, side: .89, hips: -.5, fL: 1, fR: 1.05 }], // Wide step
    [5.2, { hR: [1.25, 3.95, 2.6, -.8], hL: [2.81, 3.24, .5, -.65], down: -.3, lean: .08, side: .85, hips: -.95, fL: 1, fR: .35, tZ: .14, happy: 1 }], // The paw opens
    [5.4, { hR: [1.14, 2.53, 2.45, -1.5], hL: [1.43, 2.06, .9, -1.5], down: -.15, lean: .04, side: .43, hips: -.32, fL: .5, fR: .18, tZ: .07, happy: 1 }], // The paw comes down
    [5.6, { hR: [1.98, 3.33, 2.3, -.3], hL: [2.08, 2.67, 1.3, .1], hips: .3 }], // Paw in front of the chest
    [6.05, { kR: 1, hR: [1.87, 3.06, 1.3, .1], hL: [-.3, 3.1, 2.3, -.3], side: -.35, hips: -.5, lean: .07, hop: .1 }], // Knee up
    [6.5, { hR: [1.53, 1.59, -.5, -1.5], hL: [1.8, 3.39, 2, -1], hips: .5, tX: .06, side: .05, down: -.47 }], // Paw to the head
    [7.2, { hR: [3.6, 4.74, .8, -.5], hL: [3.37, 3.97, 3.1, .4], lean: -.06, side: .66, hips: -.7, tY: .3, tZ: -.1, down: -.16 }], // One to the head, one to the side
    [7.7, { hR: HIGH, hL: HIGH, hips: .3, hop: .15 }], // Both up
    [8.2, { ...POSE, hips: 1.05 }], // Paws on the belly, to the right
    [8.7, { ...POSE, hips: -1.05 }], // Paws on the belly, to the left
    [9.15, { ...POSE, fR: 0, fL: 0, down: .08, hips: .8 }], // Closes the feet
    [9.55, { hR: [1.15, 2.72, .8, -.5], hL: [1.38, 2.78, .8, -.5], down: .1, hips: -.4 }], // Arms open
    [10, { side: 1.1, fR: 1.6, turn: .38, tY: .1, happy: 1, hR: [3.6, 6.7, 1.8, -.4], hL: [3.68, 5.9, 2, -1], down: .24, lean: -.13 }], // Walks to the right 1
    [10.5, { side: 1.6, fR: 1.6, fL: -1.5, turn: .38, tY: .1, happy: 1, hR: [2.73, 5.98, 2, -1], hL: [3.6, 6.7, 1.8, -.4], lean: .04 }], // Walks to the right 2
    [11, { side: 2.6, fR: 3, fL: -1.5, turn: .38, tY: .1, happy: 1, hR: [3.6, 6.7, 1.8, -.4], hL: [3.5, 6.08, 2, -1], down: .24, lean: -.13 }], // Walks to the right 3
    [11.5, step(2.95, 3, 3, { ...facing(1, 0), down: 0, lean: .04 })], // Walks to the right 4
    [12, { side: 1.2, fR: 3, fL: -.4, turn: -.38, tY: -.1, happy: 1, hR: [3.72, 6.16, 2, -1], hL: [3.6, 6.7, 1.8, -.4], down: .3, lean: .13 }], // Walks to the left 1
    [12.5, { side: .3, fR: .4, fL: -.4, turn: -.38, tY: -.1, happy: 1, hR: [3.6, 6.7, 1.8, -.4], hL: [3.14, 6.21, 2, -1], lean: -.04 }], // Walks to the left 2
    [13, { side: -1.5, fR: .4, fL: 2.4, turn: -.38, tY: -.1, happy: 1, hR: [3.31, 5.27, 2, -1], hL: [2.39, 5.55, 1.8, -.4], down: .3, lean: .13 }], // Walks to the left 3
    [13.5, { side: -2.21, fR: -2.4, fL: 2.4, hR: [1.71, 2.36, 2.3, -.3], hL: [-.39, 2.21, 2.3, -.3], turn: -.9, down: -.11 }], // Walks to the left 4
    [14, { side: -1.8, fR: -1.1, fL: 2.4, turn: -.85, hR: [1.4, 3.4, 2.5, -.5], hL: [.45, 2.1, 2.3, 0], down: .2, pelvis: -.8, tY: -.35 }], // Sideways 1
    [14.5, { side: -1.1, fR: -1.1, fL: 1.1, turn: -1.4, hR: [.45, 2.1, 2.3, 0], hL: [1.4, 3.4, 2.5, -.5], down: .04, pelvis: .5, tY: -.35 }], // Sideways 2
    [15, { side: -.5, fL: 1.1, turn: -1.55, hR: [1.4, 3.4, 2.5, -.5], hL: [.45, 2.1, 2.3, 0], down: .2, pelvis: -.8, tY: -.35 }], // Sideways 3
    [15.5, { turn: -.45, hR: [4, 6.7, 1.5, -.6], hL: [4.5, 3.9, .8, -.5], down: .1, hips: -.7, tY: -.2, tZ: -.1, wink: 1 }], // Wink
    [16.1, { hL: [2.7, 8.3, 1.6, .5], hR: [4.5, 3.9, .8, -.5], kL: .55, fL: 1.99, lean: -.16, side: .35, tZ: -.08, fR: .47, down: -.24 }], // Side kick
    [16.6, { hL: [2.9, 6.8, 2, .2], hR: [4.5, 3.9, .8, -.5], kL: .85, fL: .86, lean: -.13, side: .15, tZ: -.08, down: -.11 }], // Keeps the leg up
    [17.1, { ...SQUARE, hR: [4.3, 3, .6, .6], down: .42, bend: .28, side: .5, fR: 1.1, fL: -1.2, tX: .14 }], // Comes down and crosses the feet
    [17.6, { ...SQUARE, down: .2, bend: .16, side: .6, hips: .5, fR: 1.2, fL: -.5, tX: .08 }], // Bounces to the right
    [18.1, { ...SQUARE, down: .36, bend: .16, side: -.3, hips: -.6, fR: .5, fL: 1.1, tX: .08 }], // Step to the left
    [18.6, { ...SQUARE, down: .12, side: -.1, hips: .5, fR: .5, fL: 1.1 }], // Bounces to the left
    [19.1, { ...SQUARE, down: .32, bend: .16, side: .9, hips: .5, fR: 1.4, fL: -1.4 }], // Crosses the feet to the right
    [19.6, { hL: [-1.7, 2, 2.4, .3], hR: [3.3, 1.9, 1.5, .6], sharp: 1, down: .1, side: .6, hips: -.4, fR: .9, fL: -.8 }], // Paws in front, towards the right
    [20.05, { hL: [2, 4.9, 3, -.8], hR: [3, 2, -.3, .8], sharp: 1, turn: -.7, side: .2, hips: .4, fR: .3, tY: .15 }], // Paw to the head, the other down
    [20.5, { hL: [1.6, 4.9, 3.2, -.9], hR: [.2, 2.9, 2.6, .2], sharp: 1, turn: -.95, kR: .45, tY: .25 }], // Turns around, paw in front
    [21, { hL: [1.3, 1.9, 2.4, .5], hR: [1, 2.1, 2.5, .5], sharp: 1, turn: -.95, down: .28, pelvis: -.4, fR: .3, tY: .25 }], // Sideways, paws down in front
    [21.4, { hR: EAR, hL: EAR, turn: .3, hop: .45, happy: 1 }], // Paws up with a hop
    [21.9, { hR: [-.5, 4.5, 3.2, -.2], hL: [-.5, 5, 3.4, .2], turn: .4, down: .1 }], // Paws crossed in front of the muzzle
    [22.35, { ...FOLDED, down: .28, pelvis: -.5 }], // Paws crossed on the chest
    [22.85, { ...FOLDED, down: 0, pelvis: .4 }], // Arms folded, up
    [23.35, { ...FOLDED, down: .28, pelvis: -.5 }], // Arms folded, down
    [23.95, { hR: [4.5, 4.4, .8, -.3], hL: [4.5, 4.4, .8, -.3], down: .08, lean: .07, hips: -.5, fR: .5, fL: .5, happy: 1 }], // Throws the paws open
    [24.5, { hR: [.9, 1.8, 2.2, -.3], hL: [.9, 1.8, 2.2, -.3], down: .3, bend: .2, tX: .12 }], // Paws down in front
    [25, { ...ON_HEAD, down: 0 }], // Paws on the head
    [25.5, { hR: [1.94, 7.09, 1.7, 1], hL: [.18, 7.81, 1.7, 1], fR: .3, fL: .3, down: .12, hips: 1 }], // Paws on the head, hips to the right
    [26, { hR: [.42, 7.69, 1.7, 1], hL: [2.27, 6.61, 1.7, 1], fR: .3, fL: .3, down: .12, hips: -1 }], // Paws on the head, hips to the left
    [26.5, { hR: [2.02, 6.09, 1.7, 1], hL: [.63, 6.99, 1.7, 1], fR: .3, fL: .3, down: .12, hips: 1 }], // Paws on the head, hips to the right
    [27, { hR: [.86, 6.6, 1.7, 1], hL: [1.91, 5.78, 1.7, 1], fR: .3, fL: .3, down: .12, hips: -1 }], // Paws on the head, hips to the left
    [27.5, { hR: [1.97, 5.75, 1.7, 1], hL: [.93, 6.4, 1.7, 1], fR: .3, fL: .3, down: .12, hips: 1 }], // Paws on the head, hips to the right
    [28.1, { hR: [1.23, 6.37, 1.4, -.3], hL: [1.95, 5.79, 1.4, -.3], hips: -.5, happy: 1 }], // Opens the paws up high
    [28.6, { hR: CHEST, hL: CHEST, down: .15 }], // Paws down to the chest
    [29.05, step(1, 1.5, 0, { ...SWAY, down: .22, lean: -.1 })], // Walks towards the right 1
    [29.55, step(1.5, 1.5, 1.4, { ...SWAY2, down: 0, lean: .04 })], // Walks towards the right 2
    [30.05, step(2.3, 2.8, 1.4, { ...SWAY, down: .22, lean: -.1 })], // Walks towards the right 3
    [30.55, step(2.7, 2.8, 2.7, { ...SWAY2, down: 0, lean: .04 })], // Walks towards the right 4
    [31.1, step(1.5, 2.8, .7, { hL: HIGH, hR: HIP, turn: -.2, down: .26, lean: .1, happy: 1 })], // Comes back, paw circling up high
    [31.6, step(.7, .7, .7, { hL: CHEST, hR: OUT, hips: .6, down: .05 })], // Paw to the chest, the other opens
  ],
  // a jump and the final pose
  end: { beats: 3.5, poses: [
    [.6, { down: .3, hR: CHEST, hL: CHEST }], // Finale: gathers himself
    [1.3, { hR: [-1.17, 4.08, 1.5, -.6], hL: [-.56, 4.07, 1.5, -.6], fR: .85, fL: .85, down: .1, happy: 1, hop: .7 }], // Finale: jump
    [2, FINALE], // Finale: pose
    [3.1, FINALE], // Finale: holds the pose
  ] },
};
