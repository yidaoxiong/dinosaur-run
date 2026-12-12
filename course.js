"use strict";

// Coordinates are in world pixels relative to the runner's feet. All hit
// boxes use height above the track, so resizing never changes a landing.
const Course = (() => {
  const scenes = [
    ["desert", "赤岩沙漠"], ["city", "霓虹都市"],
    ["sea", "鲸跃海湾"], ["air", "云端航线"]
  ];
  const length = 5000; // 750 metres
  const seaJump = 146;
  const dt = 1 / 120;
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const range = (a, b) => a + Math.random() * (b - a);
  const overlap = (a, b, c, d) => a < d && b > c;

  function makeBoats() {
    const boats = [];
    let start = -300;
    let end = Math.round(range(273, 340));
    // With 146px of travel, a takeoff 16..84px before the edge always
    // reaches the next deck. Whales occupy only the middle of their gap.
    while (end < length - 400) {
      const gap = Math.round(range(40, 51));
      const whale = boats.length % 3 === 1 || (boats.length > 1 && Math.random() < 0.32);
      boats.push({ start, end, gap, whale });
      start = end + gap;
      end = start + Math.round(range(186, 251));
    }
    boats.push({ start, end: length + 500, gap: 0, whale: false });
    return boats;
  }

  function makeHazards(index, cycle) {
    const hazards = [];
    const air = index === 3;
    let x = Math.round(index ? range(288, 353) : range(286, 385));
    const difficulty = Math.min(1, cycle * 0.22 + index * 0.23);
    while (x < length - 145) {
      const n = hazards.length;
      let type;
      if (air) {
        type = "balloon";
      } else {
        const recent = hazards.slice(-3);
        const doubleBird = n >= 2 && recent.slice(-2).every(o => o.type === "bird");
        const fly = (n >= 3 && recent.every(o => o.type !== "bird")) ||
          (!doubleBird && (index || n > 0) && Math.random() < 0.4);
        const pair = (index || n > 0) && Math.random() < 0.42;
        if (fly) type = "bird";
        else if (index === 1) type = pair ? "bins" : "bin";
        else type = pair ? "cluster" : "cactus";
      }
      // Avoid repeated flight lanes and allow time for a full lane change.
      let altitude = 0;
      if (air) {
        const lanes = [22, 46, 68].filter(y => !n || Math.abs(hazards[n - 1].altitude - y) > 10);
        altitude = lanes[Math.floor(Math.random() * lanes.length)] + Math.round(range(-3, 3));
      }
      hazards.push({ type, x, altitude });
      const progress = Math.min(1, difficulty + x / length * 0.4);
      const spacing = air ? range(212, 267) : range(196, 268) - progress * 30;
      x += Math.round(spacing);
    }
    return hazards;
  }

  function enter(s, segment) {
    s.segment = segment;
    s.index = segment % scenes.length;
    [s.scene, s.name] = scenes[s.index];
    s.boats = s.index === 2 ? makeBoats() : [];
    s.hazards = s.index === 2 ? [] : makeHazards(s.index, Math.floor(segment / 4));
    s.jump = 0;
    s.height = s.index === 3 ? 46 : 0;
    s.duck = false;
    s.buffer = 0;
    s.grace = 0;
    s.paddle = 0;
    s.landing = 0;
    s.airSpeed = 0;
  }

  function create() {
    const s = { x: 0, pos: 0, time: 0, speed: 0, distance: 0, over: "", night: false,
      seed: Math.floor(Math.random() * 10000) };
    enter(s, 0);
    return s;
  }

  function press(s, action) {
    if (s.scene === "air") return;
    if (action === "jump") s.buffer = 0.115;
    if (s.scene === "sea" && action === "boost") {
      s.paddle = 0.4;
      const deck = s.boats.find(b => b.end >= s.pos - 14);
      if (deck && deck.end - s.pos <= 84 && deck.gap) s.buffer = 0.115;
    }
  }

  function flight(s, keys) {
    const target = (Number(keys.jump) - Number(keys.duck)) * 92;
    s.airSpeed += (target - s.airSpeed) * 0.2;
    s.height = clamp(s.height + s.airSpeed * dt, 12, 81);
    for (const o of s.hazards) {
      if (Math.abs(o.x - s.pos) < 18 && Math.abs(o.altitude - s.height) < 21) {
        s.over = "撞到热气球";
      }
    }
  }

  function groundCollision(s) {
    for (const o of s.hazards) {
      const dx = o.x - s.pos;
      if (dx > 40) break;
      if (dx < -40) continue;
      if (o.type === "bird") {
        if (!s.duck && s.height < 36 && overlap(dx - 11, dx + 10, -6, 14)) {
          s.over = "撞到翼龙";
        }
      } else {
        const half = o.type === "cluster" || o.type === "bins" ? 13 : 6;
        if (overlap(dx - half, dx + half, -6, s.duck ? 17 : 8) && s.height < 21) {
          s.over = s.scene === "city" ? "撞到垃圾桶" : "撞到仙人掌";
        }
      }
    }
  }

  function seaCollision(s) {
    const deck = s.boats.find(b => b.end + 4 >= s.pos);
    if (s.height === 0 && deck && deck.start > s.pos + 4) {
      s.grace += dt;
      if (s.grace > 0.055) s.over = "落入海中";
    } else {
      s.grace = 0;
    }
    for (const b of s.boats) {
      if (b.whale && Math.abs(b.end + b.gap / 2 - s.pos) < 19 && s.height < 13) {
        s.over = "碰到了鲸";
      }
    }
  }

  function step(s, keys) {
    if (s.over) return;
    s.time += dt;
    const sea = s.scene === "sea";
    const pace = Math.min(198, 134 + 0.044 * s.distance);
    s.speed = (sea ? 166 + Math.min(14, Math.floor(s.segment / 4) * 4) : pace)
      + (keys.boost ? 32 : 0);
    const dx = s.speed * dt;
    s.x += dx;
    s.pos = s.x % length;
    s.distance = s.x * 0.15;
    s.night = Math.floor((s.distance + 50) / 600) % 2 === 1;
    if (Math.floor(s.x / length) !== s.segment) {
      enter(s, Math.floor(s.x / length));
      return;
    }
    if (s.scene === "air") {
      flight(s, keys);
      return;
    }

    s.landing = Math.max(0, s.landing - dt);
    s.paddle = Math.max(0, s.paddle - dt);
    const takeoff = s.buffer > 0 && !s.jump;
    if (takeoff) {
      s.buffer = 0;
      s.grace = 0;
      if (sea) s.paddle = 0.42;
    }
    s.buffer = Math.max(0, s.buffer - dt);
    if (s.jump || takeoff) {
      s.jump += sea ? dx / seaJump : dt / 0.68;
      if (s.jump >= 1) {
        s.jump = 0;
        s.landing = 0.075;
      }
    }
    s.height = (sea ? 38 : 42) * 4 * s.jump * (1 - s.jump);
    s.duck = !s.jump && keys.duck;
    if (sea) seaCollision(s);
    else groundCollision(s);
  }
  return { create, step, press, dt, length, scenes };
})();

if (typeof module !== "undefined") module.exports = Course;
