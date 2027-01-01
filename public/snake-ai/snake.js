// The same game and the same maths as game.py and agent.py, in plain JavaScript.

const W = 12, H = 16;
// directions in clockwise order: up, right, down, left
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

class Game {
  // hunger: end the game when the snake walks in circles for too long (used for the AI)
  constructor(hunger = true) { this.hunger = hunger; this.reset(); }

  reset() {
    const cx = W / 2, cy = H / 2;
    this.d = 0;                                           // heading up
    this.body = [[cx, cy], [cx, cy + 1], [cx, cy + 2]];   // head first
    this.score = 0;
    this.hungry = 0;                                      // moves since the last food
    this.dead = null;                                     // null, "wall", "self", "starved" or "won"
    this.placeFood();
  }

  placeFood() {
    const free = [];
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      if (!this.body.some((c) => c[0] === x && c[1] === y)) free.push([x, y]);
    }
    this.food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  blocked(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return 'wall';
    // the tail cell moves away this turn, so it is not in the way
    for (let i = 0; i < this.body.length - 1; i++) {
      if (this.body[i][0] === x && this.body[i][1] === y) return 'self';
    }
    return null;
  }

  // action: 0 = straight, 1 = turn right, 2 = turn left (what the AI chooses)
  step(action) { this.move((this.d + [0, 1, 3][action]) % 4); }

  // d: 0 up, 1 right, 2 down, 3 left (what a person chooses)
  move(d) {
    this.d = d;
    const x = this.body[0][0] + DIRS[d][0], y = this.body[0][1] + DIRS[d][1];
    this.hungry++;
    const why = this.blocked(x, y);
    if (why) { this.dead = why; return; }
    this.body.unshift([x, y]);
    if (this.food && x === this.food[0] && y === this.food[1]) {
      this.score++;
      this.hungry = 0;
      this.placeFood();
      if (!this.food) this.dead = 'won';
      return;
    }
    this.body.pop();
    if (this.hunger && this.hungry > 60 + 8 * this.body.length) this.dead = 'starved';
  }
}

// The three squares the AI can move to: ahead, to its right, to its left.
function nextSquares(g) {
  return [0, 1, 3].map((turn) => {
    const d = (g.d + turn) % 4;
    return [g.body[0][0] + DIRS[d][0], g.body[0][1] + DIRS[d][1]];
  });
}

// Share of the open board that can still be reached from a square (flood fill).
function room(g, sx, sy) {
  if (g.blocked(sx, sy)) return 0;
  const wall = new Uint8Array(W * H);
  for (let i = 0; i < g.body.length - 1; i++) wall[g.body[i][1] * W + g.body[i][0]] = 1;
  const seen = new Uint8Array(W * H);
  const todo = [[sx, sy]];
  seen[sy * W + sx] = 1;
  let n = 1;
  while (todo.length) {
    const [x, y] = todo.pop();
    for (const [dx, dy] of DIRS) {
      const qx = x + dx, qy = y + dy;
      if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
      const k = qy * W + qx;
      if (wall[k] || seen[k]) continue;
      seen[k] = 1; n++;
      todo.push([qx, qy]);
    }
  }
  return n / (W * H - (g.body.length - 1));
}

// Everything the AI gets to see: 11 numbers, or 14 with `far`.
function look(g, far) {
  const [hx, hy] = g.body[0];
  const next = nextSquares(g);
  const out = next.map(([x, y]) => (g.blocked(x, y) ? 1 : 0));
  for (let i = 0; i < 4; i++) out.push(g.d === i ? 1 : 0);
  const [fx, fy] = g.food;
  out.push(fx < hx ? 1 : 0, fx > hx ? 1 : 0, fy < hy ? 1 : 0, fy > hy ? 1 : 0);
  if (far) for (const [x, y] of next) out.push(room(g, x, y));
  return out;
}

// The whole AI: multiply, add, keep what is above zero, multiply, add, take the biggest.
function choose(brain, state) {
  const n = brain.inputs, hidden = brain.b1.length;
  const h = new Float32Array(hidden);
  for (let j = 0; j < hidden; j++) {
    let v = brain.b1[j];
    for (let i = 0; i < n; i++) v += brain.w1[j * n + i] * state[i];
    h[j] = v > 0 ? v : 0;
  }
  let best = 0, bestV = -Infinity;
  for (let k = 0; k < 3; k++) {
    let v = brain.b2[k];
    for (let j = 0; j < hidden; j++) v += brain.w2[k * hidden + j] * h[j];
    if (v > bestV) { bestV = v; best = k; }
  }
  return best;
}
