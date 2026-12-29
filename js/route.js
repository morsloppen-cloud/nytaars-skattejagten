// Real GPS positions. The map picture is drawn from the same coordinates,
// so no calibration is needed. [latitude, longitude]
export const BOUNDS = { north: 56.1757, south: 56.1682, west: 9.3585, east: 9.3685 };

export const START = [56.171879, 9.361979];

export const POSTS_AT = [
  [56.17476, 9.36477], // 1 where the wooden pier at Bølling Sø begins (the pier itself reaches 56.17492)
  [56.17250, 9.36310], // 2 the green with the picnic table
  [56.17188, 9.36467], // 3 entrance to the forest
  [56.17075, 9.36530], // 4 bend in the forest clearing
  [56.16943, 9.36353], // 5 deepest in the forest, at the forest track
  [56.17009, 9.36182], // 6 forest edge
];
export const TREASURE_AT = [56.171937, 9.361831];

// Walking lines between the stops, following roads and tracks.
export const LEGS = [
  [START, [56.17209, 9.36223], [56.17257, 9.36260], [56.17370, 9.36376], [56.17387, 9.36394], [56.17439, 9.36445], [56.17446, 9.36453], [56.17463, 9.36471], POSTS_AT[0]],
  [POSTS_AT[0], [56.17463, 9.36471], [56.17446, 9.36453], [56.17439, 9.36445], [56.17387, 9.36394], [56.17370, 9.36376], [56.17257, 9.36260], [56.17256, 9.36282], POSTS_AT[1]],
  [POSTS_AT[1], [56.17248, 9.36317], [56.17232, 9.36369], [56.17225, 9.36384], POSTS_AT[2]],
  [POSTS_AT[2], [56.17143, 9.36493], [56.17104, 9.36516], POSTS_AT[3]],
  [POSTS_AT[3], [56.17072, 9.36481], [56.17021, 9.36429], [56.16985, 9.36385], POSTS_AT[4]],
  [POSTS_AT[4], [56.16939, 9.36353], [56.17008, 9.36188], POSTS_AT[5]],
  [POSTS_AT[5], [56.17008, 9.36160], [56.17037, 9.36067], [56.17090, 9.36117], [56.17140, 9.36163], [56.17171, 9.36190], START, TREASURE_AT],
];
