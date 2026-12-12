"use strict";

const Pixels = (() => {
  const ink = "#231c38";
  const colors = {
    x: ink, w: "#fffde5", a: "#fff49e", y: "#ffca36", o: "#ff882b", t: "#c64a32",
    r: "#ff443a", d: "#a62545", p: "#ff8580", z: "#633252", n: "#402541",
    l: "#cefa64", h: "#91ed42", g: "#45ca44", m: "#16a451", s: "#06745a",
    e: "#104957", c: "#65e7ff", b: "#288eda", v: "#5d48cf", u: "#ab68fa",
    f: "#ffc97d", j: "#9f502a", k: "#762e2e", i: "#fff2c0", q: "#ef9944"
  };
  let ctx;
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function stamp(x, y, rows, palette = colors) {
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      for (let j = 0; j < row.length;) {
        const key = row[j];
        let end = j + 1;
        while (row[end] === key) end++;
        if (palette[key]) box(x + j, y + i, end - j, 1, palette[key]);
        j = end;
      }
    }
  }
  function dotLine(x, y, x2, y2, c, size = 1) {
    const count = Math.max(1, Math.abs(x - x2), Math.abs(y - y2));
    for (let i = 0; i <= count; i++) {
      box(x + (x2 - x) * i / count, y + (y2 - y) * i / count, size, size, c);
    }
  }
  function disk(cx, cy, rx, ry, col) {
    for (let y = -ry; y <= ry; y++) {
      const span = Math.round(rx * Math.sqrt(1 - y * y / ((ry + 0.2) ** 2)));
      box(cx - span, cy + y, span * 2 + 1, 1, col);
    }
  }
  function star(x, y, c, r = 2) {
    box(x - r, y, 2 * r + 1, 1, c);
    box(x, y - r, 1, 2 * r + 1, c);
  }

  const letters = {
    D: ["1111100","1101110","1100011","1100011","1100011","1100011","1100011","1101110","1111100"],
    I: ["1111","1111","0110","0110","0110","0110","0110","1111","1111"],
    N: ["1100011","1110011","1110011","1111011","1101111","1101111","1100111","1100111","1100011"],
    O: ["0111110","1111111","1100011","1100011","1100011","1100011","1100011","1111111","0111110"],
    R: ["1111110","1111111","1100011","1100011","1111110","1111100","1101110","1100111","1100011"],
    U: ["1100011","1100011","1100011","1100011","1100011","1100011","1100011","1111111","0111110"],
    G: ["0111110","1111111","1100000","1100000","1101111","1100011","1100011","1111111","0111110"],
    A: ["0011100","0111110","1110111","1100011","1100011","1111111","1111111","1100011","1100011"],
    M: ["110000011","111000111","111101111","110111011","110010011","110000011","110000011","110000011","110000011"],
    E: ["111111","111111","110000","110000","111110","110000","110000","111111","111111"],
    V: ["1100011","1100011","1100011","1100011","1100011","1110111","0111110","0011100","0001000"],
    P: ["1111110","1111111","1100011","1100011","1111111","1111110","1100000","1100000","1100000"],
    S: ["0111111","1111111","1100000","1100000","0111110","0000011","0000011","1111111","1111110"]
  };

  function title(canvas, word) {
    let x = 7;
    let warm = false;
    const pixels = [];
    for (const char of word) {
      if (char === " ") { x += 6; warm = true; continue; }
      const glyph = letters[char];
      glyph.forEach((row, i) => {
        for (let j = 0; j < row.length; j++) {
          if (row[j] === "1") pixels.push([x + j * 3, 3 + i * 3, warm, !Number(glyph[i-1]?.[j])]);
        }
      });
      x += glyph[0].length * 3 + 4;
    }
    canvas.width = x + 3;
    canvas.height = 38;
    ctx = canvas.getContext("2d");
    for (const [offset, pad, c] of [[5, 3, "#201831"], [2, 3, ink], [0, 3, ink], [4, 1, "#a13631"], [2, 1, "#551f38"], [0, 1, "#382440"]]) {
      for (const [px, py] of pixels) box(px - pad, py + offset - pad, 3 + pad * 2, 3 + pad * 2, c);
    }
    for (const [px, py, orange, top] of pixels) {
      const shade = orange ? ["#fff47a","#ffdb34","#ffb11a","#ff821f"] : ["#ffffff","#fffde9","#ffedc0","#ffc57e"];
      box(px, py, 3, 3, shade[py < 10 ? 0 : py < 18 ? 1 : py < 26 ? 2 : 3]);
      if (top) box(px, py, 3, 1, orange ? "#fff8b4" : "#ffffff");
    }
    star(3, 23, "#fff8ad", 3);
    star(canvas.width - 4, 10, "#fff8ad", 3);
    star(14, 4, "white", 2);
  }

  function icons(scene) {
    function put(id, rows, x = 0, y = 0) {
      const c = document.getElementById(id);
      ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      stamp(x, y, rows);
    }
    put("flag", [
      ".xxxx...xxxxx", ".xwwrxxxrrrxx", ".xwrppprrrrdx", ".xwrrrrrrdddx", ".xwrrrdddddxx",
      ".xwxdxxxxxx", ".xwx", ".xix", ".xix", ".xfx", ".xfx", ".xfx", "xxxxx"
    ], 1, 2);
    put("cup", [
      "...xxxxxxxxxx", ".xxxwaayyyoxxxx", ".xoxwayyyyoxwyx", ".xoxwayyyyoxyyx", ".xoxayyyyooxoxx",
      ".xxoxyyyyooxox", "..xxxyyyyooxx", ".....xyyoox", "......xyox", "......xyox",
      ".....xxyoxx", "....xyyyyyox", "...xxxxxxxxxx", "...xjfffffjxx", "...xxxxxxxxxx"
    ]);
    put("bolt", [
      "........xxxxx",".......xwaax","......xwaax",".....xwaayx","....xwaayx","...xwaayyxxxx",
      "..xwayyyyyyyx",".xxxxxyyyyox",".....xyyyox","....xyyyox","....xyyox","...xyyox","...xyox","..xox","..xx"
    ]);
    const maps = [
      [".....xxx","....xhlgx","....xhhgx..xxx",".xxx xhgmx.xhgmx",".xhgxxhgmx.xggmx",".xggmxhgmx.xgmmx",
        ".xgmmxhgmxxgmsx",".xxgmgghgggmsx","..xxssghmmssx","....xxghmxxx",".....xghmx...xxx",".....xghmx..xhmx",
        ".....xggmx..xgmx","...xxxgmmxxxxmsxx","..xayyyyyyqqqqqqx",".xqqqqqqjjjjjjjjjx",".xxxxxxxxxxxxxxxxx"],
      ["..........xx",".........xcx","........xwbx",".......xxxxxx",".......xccbbx","...xxxxxbyyxx","...xwbvxccbbx","...xwbvxbbcbxxxx",
        "...xcyvxccbbxubx","...xwbvxbybbxubx","...xbyvxccbbxybx","...xbyvxbybbxubx","..xxxxxxxxxxxxxxxx"],
      [".....xxxx.....xx","....xbbbcxxxxxcx","...xbcwwcbbbbbcx","..xcccbbbbbbxxbx","..xcbxbbbbbx..xx","..xbbiwwwwx","...xxxxxxx",
        ".ccc...ccc...ccc","bbbbb.bbbbb.bbbbb","...bbbbbbbbbbb"],
      ["..xxxxxxxxxxxxxx","........xx",".....xxxxxxx","x...xyrxccwwx","xxxxxyyxbcccwx","x...xrrxbbbbbx",".....xxxxxxxx",".......x..x",".....xxxxxxxxx"]
    ];
    put("sceneIcon", maps[scene], 2, Math.floor((20 - maps[scene].length)/2));
  }

  const face = [
    "....xxxxxxxxxxx",
    "...xllhhhhhhhhhxxx",
    "..xlhhgggghhhhhhhlx",
    ".xlhgxxxxggggghhhhx",
    ".xhgxwwwwxgggggggggx",
    ".xggxwwxxxggggggxxgx",
    ".xggxwwxxxgggggggggx",
    ".xggmxwwxggggmmmmmmx",
    ".xgggmggghhxxxxxxxx",
    ".xmgggmmmxxwiwiwix",
    "..xmmggggxznnnnnx",
    "...xsmmgggxxxxxxx",
    "....xxsmmiaaaaaix",
    "......xxxxxxxxxx"
  ];
  function head(x, y, pose, blink) {
    stamp(x, y, face);
    if (pose === "leap") {
      stamp(x + 9, y + 9, ["xxwiwiwix","xznnnnnx","xzrrpdxx","gxpppxx","ixxxxxx","iiaaix",".xxxx"]);
    }
    if (pose === "low") stamp(x + 3, y + 3, ["xxgggg",".xxxgg","...xxx"]);
    if (blink) stamp(x + 4, y + 3, ["gggggg","gggggg","gxxxxg","gggggg","gmgggg"]);
  }

  const torso = [
    "....................xxxxxx",
    "..................xxlhhggmx",
    ".................xlhhgghggx",
    "..............xxxhgggggggmix",
    "xx..........xxlhhggmmggggiax",
    "xhxx......xxlhgggmggggggiaax",
    "xghhxxxxxxlhggmmgggggggiaaax",
    ".xmggghhhgggmmggggggggiaaayx",
    "..xsmggggggggggggggggiaaaayx",
    "...xxsmmmgggggggmmmiaaaaayx",
    ".....xxsssmmmmmmiaaaaaayyx",
    ".......xxxxsssmyyyyyyyxxx",
    "...........xxxxxxxxxxx"
  ];
  const lowBody = [
    "................xxxxxxxxxxxx",
    ".............xxxlhhhhhhhggggxx",
    "..........xxxlhhgggggmgggggggmxx",
    ".......xxxhhgggmmgggmgggmmgggggmx",
    ".xxxxxxhlgggmmgggggggggggggggmmix",
    "xhmgggggggggggggggggggmmiiaaaaayx",
    ".xxxxssssmmggggggmmmiiaaaaaayyyx",
    ".....xxxxxxsssmmyyyyyyyyyxxxxxx",
    "...........xxxxxxxxxxxxxx"
  ];
  const legs = [
    ["..ggggg","..gggggx","..mggggx","..xmgmx","..xgmxx","..xgmxxx","..xgggwwx","..xxxxxxx"],
    ["..ggggg",".xgggggx","xmmggmx","xgmxxx","xgggwwx","xxxxxxx"],
    ["..ggggg","..gggggx","..xmgggxx","...xmmggx","....xgggwwx","....xxxxxxx"],
    ["..ggggg","..ggggggx","...xmmggx","....xxgmx",".....xgmxxx",".....xgggwwx",".....xxxxxxx"],
    ["..ggggg","..gggggx","..xgggmx","..xggmx",".xggmxx",".xgggwwx",".xxxxxxx"],
    ["..ggggg",".xgggggx","xgmggmx","xgmxxx","xggwwx","xxxxxx"]
  ];
  const back = { ...colors, g:"#118857", m:"#065756", w:"#ffc666" };
  function dino(s, t, ready) {
    const low = s.duck;
    const leap = s.jump > 0;
    const frame = Math.floor(s.x / 6.5) % 6;
    const bob = ready ? Math.round(Math.sin(t * 3)) : leap ? 0 : s.landing ? 2 : [0,-1,0,0,-1,0][frame];
    const rising = leap && s.jump < 0.32;
    const falling = s.jump > 0.68;
    const y = (low ? -17 : rising ? -31 : falling ? -28 : -30) + bob;
    const hx = low ? 3 : leap ? -1 : -2;
    const leg = (offset, far, i) => {
      const data = legs[i];
      const lift = leap ? (falling ? 0 : far ? 1 : 3) : ready ? 0 : [0, 2, 3, 1, 0, 1][i];
      stamp(offset, -data.length - lift, data, far ? back : colors);
    };
    leg(-2, true, leap ? (rising ? 2 : 3) : ready ? 0 : (frame + 3) % 6);
    if (low) stamp(-25, -13 + bob, lowBody);
    else stamp(-22, -18 + bob, torso);
    leg(-9, false, leap ? (falling ? 0 : 5) : ready ? 4 : frame);
    // Two independently fluttering ends of the scarf.
    const tie = low ? -11 : -19 + bob;
    const wave = Math.round(1.5 * Math.sin(t * (ready ? 6 : 18)));
    for (let i = 0; i < 15; i++) {
      const yy = tie - Math.round(Math.sin(i * 0.38 + t * 7) * i / 12) - Math.round(i / 4);
      box(1 - i, yy - 1, 1, 5, ink);
      box(1 - i, yy, 1, 3, i === 11 ? colors.y : colors.r);
      box(1 - i, yy + 2, 1, 1, colors.d);
    }
    stamp(-17, tie - 5 + wave, ["xxxx","xrprx",".xrrx","xrdx","xxx"]);
    head(hx, y, low ? "low" : leap && !falling ? "leap" : "normal", ready && t % 3.7 > 3.55);
    if (!low) {
      stamp(-3, -19 + bob, ["xxx....","xprxxxxxxx","xrrrrrrrrrx",".xdddddddx","..xxxxxxx"]);
      stamp(2, -13 + bob, leap ? ["...xxxx",".xxggiwx","xggmxxx",".xxx"] : ["ggggxxx",".xggggx","..xxmgx","....xwx",".....x"]);
    } else {
      stamp(0, -12 + bob, ["..xxxx",".xprdx",".xrrdx","xrrdx","xrdx",".xx"]);
    }
    if (s.scene === "sea") {
      const ax = s.paddle > 0 ? Math.round(10 - 20 * (1 - s.paddle/0.42)) : 12;
      dotLine(6, -11, 8 + ax, 0, ink, 3);
      dotLine(7, -11, 9 + ax, 0, colors.f);
      stamp(7 + ax, -2, ["xxxx","xyyox","xyoox",".xooox","..xxx"]);
    }
  }
  const cactus = [
    "......xxx",".....xrlpx","....xlrryx","....xlgmx","....xlgmx..xx",
    "....xlgmx.xlhx","....xlgmx.xhgx","xx..xlgmx.xhmx","xhx.xlhmx.xhmsx","xhgxxlhmx.xgmx",
    "xlgmxlhmxxhgmx","xggmxlhmhggmsx","xmgmhghmhmmsx",".xgmmghmsxxx","..xxsghmx",
    "....xlgmx","....xlgmx","....xlgmx","....xghmx","....xghmx","....xghmx","....xmmmxx","...xxxxxxx"
  ];
  const cactusColors = { ...colors, l:"#7df9aa", g:"#12b68a", h:"#3cd893", m:"#078470", s:"#015063" };
  function plant(x, y, small) {
    stamp(x - 7, y - (small ? 16 : 23), small ? cactus.slice(0, 16) : cactus, cactusColors);
    if (!small) {
      stamp(x - 3, y - 25, ["...x..x","..xpxxrx",".xrpyrx","..xrrx","...xx"]);
    }
    stamp(x - 9, y - 3, ["......xx.....x","..x..xmx...xxgx",".xgxxxgmxxxgmsx","xxxxxxxxxxxxxxx"], cactusColors);
  }

  const bin = [
    ".....xxxxx", "....xgggggx", "..xxxxxxxxxxx", ".xllhhhhhhhggx",
    "xhhgggggggggmmx", "xxxxxxxxxxxxxxx", ".xmgmmgmgggmsx",
    ".xhlhggggggmsx", ".xhhggwwwwgmsx", ".xgggwwggwwmsx",
    ".xghgwggggwmsx", ".xghggwwwggmsx", ".xghgggwgggmsx",
    ".xggmmmmmmmmsx", "..xghgggggmsx", "..xghmgmgmmsx",
    "..xghmgmgmmsx", "..xggmgmgmmsx", "..xmmmmmmmmsx",
    "..xxxxxxxxxxx", "..xxx.....xxx", "..xvx.....xvx", "..xxx.....xxx"
  ];
  function trash(x, y, small) {
    const rows = small ? bin.slice(0, 13).concat(bin.slice(18)) : bin;
    stamp(x - 7, y - rows.length, rows, small ? { ...colors,
      l: "#fff59e", h: "#ffbe39", g: "#fe7d2e", m: "#d54328", s: "#9e323c"
    } : cactusColors);
  }
  function wing(x, y, t) {
    const flap = Math.floor(t * 8) % 4;
    stamp(x - 16, y - 34, [
      ".........xx","........xrrxx",".......xoooooxx","....xxxrrrrrrrdx","..xxqooowxrrrdx.xx",
      "xxayyyyoxxoldrdxxxxx","xxxxxxxxrorrrrduuudxxxx","........xxrrrdvvvddrrrxx...xx",
      "..........xxdddvvdxxxxrrxxxrx","............xrxxxx....xxxxxx","...........xx.xx"
    ]);
    if (flap === 0) stamp(x - 3, y - 41, [
      ".........xxxxxxx","......xxxuuuvvx","....xxuuuvvvvx","...xuuvvvvvvx","..xuvvvzzzzx","..xvvvzzxx",
      ".xuvvzzx",".xuvzzx","xuvzzx","xvvzx","xzzx","xxx"
    ]);
    else if (flap === 2) stamp(x - 3, y - 29, ["xxvvvvxxx",".xvvvzzzx","..xvvvzzzx","...xvvvvzzx",".....xxxxxxx"]);
    else stamp(x - 3, y - 33, ["........xxxxxxx","....xxxxuuuvvx","..xxuuvvvvzzx",".xuuvvvzzxxx","xvvvzzxxx","xxxxxx"]);
  }

  function heli(t, speed) {
    const blade = Math.round(6 + Math.abs(Math.sin(t * 30)) * 15);
    box(-blade, -16, blade * 2, 2, ink);
    box(-2, -15, 4, 6, ink);
    box(-1, -15, 2, 5, colors.b);
    box(-20, -4, 16, 5, ink);
    box(-19, -3, 14, 2, colors.r);
    box(-24, -8, 5, 10, ink);
    box(-23, -7, 3, 8, colors.o);
    const dy = Math.round(Math.sin(t * 29) * 4);
    dotLine(-25, -3 + dy, -19, -3 - dy, ink, 2);
    disk(2, -1, 14, 10, ink);
    disk(2, -1, 13, 9, colors.r);
    disk(4, -2, 11, 8, ink);
    disk(4, -2, 10, 7, colors.c);
    stamp(-3, -7, ["..xxxxxxxx",".xlhggggggxx","xlgxwwxgggggx","xggxwwxgggxgx","xggmxxggggggx",
      "xggggggxxxxx","xmmggggwwwx","xrrxmmxxxx",".xrrrxxx"]);
    box(-8, 2, 21, 4, colors.o);
    box(-8, 2, 22, 2, colors.y);
    box(-7, 8, 2, 4, ink);
    box(8, 8, 2, 4, ink);
    box(-11, 11, 25, 2, ink);
    box(13, 10, 2, 2, ink);
    if (speed > 10) box(-3, -17, 6, 1, colors.y);
  }
  function balloon(x, y) {
    const red = "#ef3448";
    box(x - 6, y + 6, 2, 10, ink);
    box(x + 4, y + 6, 2, 10, ink);
    box(x - 6, y + 13, 12, 7, ink);
    box(x - 5, y + 14, 10, 4, "#ce642b");
    box(x - 5, y + 14, 10, 1, colors.f);
    disk(x, y - 4, 12, 14, ink);
    disk(x, y - 4, 11, 13, red);
    disk(x, y - 4, 8, 13, colors.w);
    disk(x, y - 4, 4, 13, red);
    box(x - 10, y, 21, 2, colors.o);
    box(x - 6, y + 8, 12, 3, ink);
  }
  function whale(x, y, t) {
    stamp(x - 17, y - 5, ["xxx....xxx","xbxx..xxbx","xcbbxxbbbx",".xbbbbvvx","..xbbbvx","...xbbbx","...xbbbbx","...xbbbbvx"]);
    disk(x + 3, y + 1, 13, 13, ink);
    disk(x + 3, y + 1, 12, 12, colors.b);
    disk(x + 4, y, 10, 9, "#4a67cd");
    disk(x + 6, y + 5, 9, 5, "#d7f6ff");
    stamp(x + 7, y - 6, ["xxxx","xwxx","xxxx",".xx"]);
    stamp(x - 8, y, ["...xxx","..xvbbx",".xvbbbx","xvbbxx","xxxx"]);
    for (let i = 0; i < 4; i++) {
      let f = (t * 1.9 + i * 0.25) % 1;
      for (let dir of [-1, 1]) box(x + dir * 7 * f, y - 12 - 32 * f * (1 - f), 2, 2, colors.c);
    }
  }

  const mod = (a, b) => ((a % b) + b) % b;
  const noise = n => mod(Math.sin(n * 37.318 + 12.738) * 2337, 1);
  function repeat(w, scroll, period, fn) {
    const first = Math.floor(scroll / period);
    for (let i = first; i <= first + Math.ceil(w / period) + 1; i++) {
      fn(Math.round(i * period - scroll), i);
    }
  }
  function puff(x, y, size, shade) {
    const shapes = [[0,0,34,2],[3,-2,26,3],[6,-4,17,4],[9,-6,12,4],[11,-8,7,4],[21,-5,5,3],[27,-2,4,3]];
    for (const [dx, dy, w, h] of shapes) box(x + dx * size, y + dy * size, w * size, h * size, shade[0]);
    for (const [dx, dy, w, h] of shapes) box(x + dx * size, y + dy * size, w * size, Math.max(1, h * size - size), shade[1]);
    box(x + 4 * size, y + size * 2, 10 * size, size, shade[0]);
    box(x + size * 21, y - 3 * size, size * 4, size, shade[0]);
    box(x + 35 * size, y + size, 3 * size, size, shade[1]);
  }
  function sky(w, h, ground, s, t) {
    const night = s.night;
    const bands = night ? ["#28235b","#312d72","#393783","#494195","#5d51a2","#7962ad","#a670af","#c881a4"]
      : ["#59c3f9","#62cbfb","#70d2fd","#82dbfe","#94e2ff","#aceaff","#c7f0f6","#fce9bb"];
    for (let i = 0; i < bands.length; i++) {
      const y = Math.floor(ground * i / (bands.length + 1));
      box(0, y, w, h - y, bands[i]);
    }
    if (night) {
      for (let i = 0; i < w / 4; i++) {
        const x = noise(i) * w;
        const y = noise(i + 30) * ground * 0.8;
        if (i % 9) box(x, y, 1, 1, "#b7dfff");
        else star(x, y, "#fff5b0", Math.round((1 + Math.sin(t + i))*0.8));
      }
    }
    const sunX = Math.round(w * (w < h ? 0.82 : 0.87));
    const sunY = Math.round(ground * (w < h ? 0.65 : 0.33));
    const r = Math.min(18, Math.floor(w * 0.046));
    if (night) {
      disk(sunX, sunY, r, r, "#ffebb0");
      disk(sunX + 6, sunY - 4, r - 2, r - 2, bands[2]);
    } else {
      disk(sunX, sunY, r + 4, r + 4, "#ffef9980");
      disk(sunX, sunY, r, r, "#fff7b9");
      disk(sunX, sunY, r - 2, r - 2, "#ffdf5b");
      box(sunX - r + 2, sunY + 3, r * 2 - 4, 2, "#ffcf46");
      box(sunX - r + 5, sunY + 7, r * 2 - 10, 2, "#ffbf43");
    }
    const shades = night ? ["#51448f","#675ba9"] : ["#b4e5fb","#fffef0"];
    const drift = s.x * 0.065 + t * 2;
    repeat(w, drift + 108, 127, (x, i) => {
      const y = (0.24 + 0.26 * noise(i + 40)) * ground;
      puff(x, Math.round(y), i % 3 === 1 ? 2 : 1, shades);
      if (i % 2) puff(x + 56, Math.round(y - 21), 1, shades);
    });
    repeat(w, drift * 1.5 + 41, 116, (x, i) => {
      puff(x, Math.floor(ground * (0.68 + noise(i) * 0.13)), 2, night ? ["#966da7","#b17fae"] : ["#ffe4bf","#fffbea"]);
    });
  }

  function mesa(x, base, w, h, palette, detail) {
    const [light, mid, dark, cap] = palette;
    function ledge(left, top, width, height) {
      box(left, top, width, height, mid);
      box(left, top, Math.ceil(width * 0.32), height, light);
      box(left + Math.round(width * 0.7), top, Math.ceil(width * 0.3), height, dark);
      box(left, top, width, 2, cap);
      if (detail) {
        box(left + 3, top + 5, 2, Math.round(height * 0.5), cap);
        box(left + width - 4, top + 2, 2, Math.round(height * 0.7), mid);
        box(left + 1, top + 10, width - 1, 1, dark);
        box(left + 4, top + 13, Math.ceil(width * 0.45), 2, light);
      }
    }
    const peak = base - h;
    ledge(x + Math.floor(w * 0.25), peak, Math.floor(w * 0.5), h);
    ledge(x + Math.floor(w * 0.65), peak + 8, Math.floor(w * 0.24), h - 8);
    for (let i = 0; i < 5; i++) {
      const pad = Math.floor(w * (0.18 - i * 0.07));
      const height = Math.round(h * (0.42 - i * 0.078));
      ledge(x + pad, base - height, w - pad * 2, height);
    }
  }

  function desert(w, g, s) {
    const n = s.night;
    const far = n ? ["#916b9f","#805a96","#70558e","#d78da4"] : ["#ffcf94","#ffb77d","#f5a178","#ffe2a5"];
    const near = n ? ["#705184","#503e79","#43376d","#ac678b"] : ["#f89858","#ea7243","#bf5041","#ffbe64"];
    repeat(w, s.x * 0.12 + 23 + s.seed, 58, (x, i) => {
      mesa(x, g - 16, 40 + Math.floor(noise(i) * 22), 18 + Math.floor(noise(i * 2) * 35), far, false);
    });
    box(0, g - 21, w, 21, far[1]);
    repeat(w, s.x * 0.24 + 28 + s.seed, 176, (x, i) => {
      const h = 37 + Math.floor(noise(i + 3) * 34);
      mesa(x, g - 6, 64, h, near, true);
      mesa(x + 54, g - 5, 28, Math.floor(h * 0.6), near, true);
      mesa(x + 114, g - 9, 37, 20 + Math.round(noise(i + 2) * 15), near, false);
    });
    const sand = n ? ["#90618e","#784f85","#573e72","#342b5d"] : ["#ffc779","#ffab51","#ed7438","#9b3f35"];
    box(0, g - 12, w, 12, sand[0]);
    for (let x = 0; x < w; x += 3) {
      const dx = (x + s.x * 0.36);
      const h = Math.round(8 + 4 * Math.sin(dx / 22) + 3 * Math.sin(dx / 9));
      box(x, g - h, 3, h, sand[1]);
      box(x, g - h, 3, 1, sand[0]);
    }
    repeat(w, s.x * 0.53 + 11, 86, (x, i) => {
      // Decorative succulents are low, unoutlined and behind the road.
      for (let j = 0; j < 4; j++) {
        const y = Math.round(4 + noise(i * 4 + j) * 7);
        box(x + j * 4, g - y, 4, y, sand[2]);
        box(x + j * 4, g - y, 3, 2, sand[0]);
      }
      box(x + 40, g - 4, 8, 4, sand[2]);
      box(x + 42, g - 6, 4, 2, sand[2]);
      box(x + 42, g - 6, 3, 1, sand[0]);
    });
  }

  function city(w, g, s) {
    for (let layer = 0; layer < 2; layer++) {
      const palette = s.night ? ["#704995","#49367d","#35275e","#ac73c5"] : ["#72add1","#5883b5","#3d598e","#98c3da"];
      repeat(w, s.x * (layer ? 0.28 : 0.12) + s.seed, 25 + layer * 9, (x, i) => {
        const w = 21 + Math.floor(noise(52 + i) * 10);
        const h = Math.round(22 + noise(i + layer * 25) * (layer ? 48 : 72));
        const top = g - h;
        box(x + 4, top - 4, w - 9, 5, palette[layer]);
        if (i % 4 === 0) {
          box(x + 9, top - 13, 2, 13, palette[layer]);
          box(x + 9, top - 13, 2, 2, "#ff6a72");
        }
        box(x, top, w, h, palette[layer]);
        box(x + w - 6, top, 6, h, palette[layer + 1]);
        box(x, top, w, 1, palette[3]);
        for (let yy = 4; yy < h - 3; yy += 6) {
          for (let xx = 3; xx < w - 7; xx += 5) {
            box(x + xx, top + yy, 3, 3, noise(yy + xx + i) < 0.3 ? "#ffdd92" : palette[3]);
          }
        }
      });
    }
    box(0, g - 8, w, 8, "#423a67");
    repeat(w, s.x * 0.75, 37, x => box(x, g - 6, 27, 2, "#ff976d"));
  }
  function road(w, h, g, s) {
    const urban = s.index === 1;
    const n = s.night;
    const [top, road, lip, dirt, stone, depth] = urban ?
      ["#99def5","#638ab9","#455788","#373757","#25253f","#211c39"] :
      n ? ["#ffd280","#cb775e","#8a4758","#623556","#422544","#271c3b"] :
      ["#fff7a3","#ffc149","#ee7830","#b44e2c","#803237","#4a2438"];
    box(0, g, w, h - g, depth);
    box(0, g, w, 31, stone);
    box(0, g, w, 20, dirt);
    box(0, g, w, 12, lip);
    box(0, g, w, 8, road);
    box(0, g, w, 2, top);
    repeat(w, s.x, 32, (x, i) => {
      if (urban) {
        box(x, g + 4, 16, 2, "#ffe08d");
        box(x, g + 12, 2, 19, stone);
        box(x + 4, g + 15, 22, 2, "#70bece");
        box(x + 4, g + 24, 22, 3, depth);
        return;
      }
      for (let j = 0; j < 4; j++) {
        const xx = x + j * 8;
        const a = Math.floor(noise(i * 5 + j) * 6);
        const b = Math.floor(noise(i * 7 + j) * 10);
        box(xx, g + 3 + a % 3, 2 + a % 4, 1, j % 2 ? top : lip);
        box(xx, g + 7, 8, a, road);
        box(xx, g + 11, 8, a, lip);
        box(xx, g + 19, 8, b, dirt);
        box(xx, g + 30, 8, a + b, stone);
        box(xx, g + 14 + a, 2 + b % 3, 2, stone);
        box(xx + 5, g + 24 + b, 3, 2, depth);
        box(xx + a, g + 32 + a, 3, 2, depth);
        if (b > 5) box(xx, g + 27 + a, 3, 2, dirt);
      }
    });
  }

  function water(w, h, g, s, t, px) {
    const sea = s.night ? ["#548bca","#2960ac","#183878","#142453"] : ["#35e6ef","#20addf","#207aca","#20417c"];
    box(0, g - 24, w, h - g + 24, sea[0]);
    for (let i = 1; i <= 3; i++) box(0, g - 18 + 15 * i, w, h - g + 20, sea[i]);
    for (let j = 0; j < 5; j++) repeat(w, s.x * 0.32 + t * (5 + j) + j * 15, 39, (x, i) => {
      box(x, g - 22 + j * 7 + noise(i) * 4, 5 + noise(i - j) * 12, 1, j < 3 ? "#c2f8f6" : sea[0]);
    });
    for (const b of s.boats) {
      const x = px + b.start - s.pos;
      const end = Math.round(px + b.end - s.pos);
      if (end < -60 || x > w) continue;
      const width = b.end - b.start;
      if (b.whale) {
        const wx = end + Math.floor(b.gap / 2);
        whale(wx, g + Math.max(0, Math.round((wx - px - 95) * 0.14)), t);
      }
      for (let j = 0; j < 6; j++) {
        const col = [ink, "#ffe788", "#d87029", "#a6462c", "#773042", ink][j];
        box(x + 2 * j, g + 3 * j, width - 4 * j, 3, col);
      }
      for (let j = 11; j < width - 12; j += 24) {
        box(x + j, g + 7, 6, 5, ink);
        box(x + j + 1, g + 8, 4, 3, "#8edffc");
        box(x + j + 9, g + 3, 1, 3, "#a6462c");
      }
      if (b.gap) {
        const a = end - 47;
        for (let j = 0; j < 3; j++) stamp(a + j * 6, g - 7, ["xx","xyx",".xyx","..xyx",".xyx","xyx","xx"]);
        box(end - 6, g + 1, 6, 4, colors.r);
      }
    }
    repeat(w, s.x * 0.84 + t * 6, 19, (x, i) => {
      const yy = g + 15 + Math.round(Math.sin(t * 5 + i) * 1.4);
      box(x, yy, 19, 8, sea[1]);
      box(x, yy, 12, 2, "#e5ffff");
      box(x + 4, yy - 2, 6, 2, "#e5ffff");
      box(x + 11, yy + 2, 8, 1, sea[0]);
    });
  }

  function render(canvas, s, t, phase, keys) {
    ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const g = Math.round(h * (w < h ? 0.716 : 0.765));
    const ready = phase === "ready";
    const px = Math.round(w * (w < h ? 0.19 : 0.212));
    const sea = s.index === 2;
    const air = s.index === 3;
    sky(w, h, g, s, t);
    if (sea) water(w, h, g, s, t, px);
    else if (air) {
      box(0, g, w, h - g, s.night ? "#604489" : "#82caed");
      repeat(w, s.x * 0.29, 69, (x, i) => {
        puff(x, g + 13 + Math.round(noise(i) * 12), 3, s.night ? ["#8067aa","#b294cf"] : ["#c0edf9","#fff9ea"]);
      });
    } else {
      if (s.index === 0) desert(w, g, s);
      else city(w, g, s);
      road(w, h, g, s);
    }

    const y = g - Math.round(s.height);
    if (!air) {
      const radius = Math.round(15 - s.height / 6);
      disk(px, g + 1, radius, 1, "#481e4099");
    }
    for (const o of ready ? [] : s.hazards) {
      const x = Math.round(px + o.x - s.pos);
      if (x < -30 || x > w + 30) continue;
      if (o.type === "balloon") balloon(x, g - o.altitude);
      else if (o.type === "bird") wing(x, g, t);
      else if (o.type === "bin" || o.type === "bins") {
        trash(x + (o.type === "bins" ? 6 : 0), g);
        if (o.type === "bins") trash(x - 7, g, true);
      } else if (o.type === "cluster") {
        plant(x + 6, g);
        plant(x - 6, g, true);
      } else plant(x, g);
    }
    if (ready) {
      const cactusX = Math.round(w * 0.74);
      plant(cactusX, g);
      plant(cactusX + 14, g, true);
      if (w > 310) wing(Math.round(w * 0.915), g - 26, t);
    }
    if (keys.boost && phase === "running") {
      for (let i = 0; i < 6; i++) {
        const offset = Math.floor((s.x + 17 * i) % 32);
        box(px - offset - 28, y - 3 * i, 4 + i, 1, "#fffedc");
      }
    }
    if (phase === "running" && !air && !s.jump) {
      for (let i = 0; i < 7; i++) {
        const p = (s.x / 45 + i / 7) % 1;
        box(px - 9 - p * 24, g - 1 - (i % 3 + 1) * 10 * p * (1 - p), p > 0.5 ? 1 : 2, 2, sea ? "#fff" : "#ffebae");
      }
    }
    ctx.save();
    ctx.translate(px, y);
    if (air) heli(t, s.airSpeed);
    else dino(s, t, ready);
    ctx.restore();
  }
  return { render, title, icons };
})();
