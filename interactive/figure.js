'use strict';
// Working figures for "Two-Variable Rationalization and Sharp Stabilization of Cubic Threefolds".
// pencil:  potential toric ranks of two members of the pencil B = t·y³ (Theorems 1.1 and 1.3, Proposition 6.1).
// weights: which four weight spaces of the rank-three torus fit the quotient criterion (Theorem 2.1, Section 3).
function createPlateControls($, element) {
  const SVG = 'http://www.w3.org/2000/svg';
  let current = null;

  function drawn(name, attributes, text) {
    const el = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
    if (text !== undefined) el.textContent = text;
    return el;
  }
  const list = words => words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' and ' + words.at(-1);
  // The buttons stay in place and only change their state, so the keyboard focus does too.
  function button(label, value, press) {
    const b = element('button', label);
    b.type = 'button';
    b.dataset.value = String(value);
    b.onclick = () => { press(); current.draw(); };
    return b;
  }

  // The squarefree integers prime to six up to 47.
  const PARAMETERS = [1, 5, 7, 11, 13, 17, 19, 23, 29, 31, 35, 37, 41, 43, 47];
  const cut = t => 16 * t * t - 27;
  function primes(n) {
    const found = [];
    for (let p = 2; n > 1; p++) if (n % p === 0) { found.push(p); while (n % p === 0) n /= p; }
    return found;
  }
  // The rank formula of Proposition 6.1 for an integer t. It covers the primes from 5 on.
  const rank = (p, t) => t % p === 0 ? 1 : cut(t) % p === 0 ? 3 : 0;
  function pencil(box) {
    box.innerHTML =
      '<div class="figure-controls" data-row="m"></div><div class="figure-controls" data-row="n"></div>' +
      '<svg class="ranks" role="img"></svg>' +
      '<div class="figure-controls" data-row="added" role="group" aria-label="Projective factor"></div>' +
      '<p class="figure-result" role="status"></p><p class="reason"></p>';
    let m = 1, n = 11, added = 1;
    const q = part => box.querySelector(part);
    function slider(name, label, get, set) {
      const input = element('input', ''), text = element('label', label), shown = element('span', '');
      Object.assign(input, { type: 'range', min: 0, max: PARAMETERS.length - 1, step: 1, id: 'csi-' + name });
      input.dataset.control = name;
      text.htmlFor = input.id;
      input.oninput = () => { set(PARAMETERS[Number(input.value)]); current.draw(); };
      q('[data-row=' + name + ']').append(text, input, shown);
      return () => {
        input.value = PARAMETERS.indexOf(get());
        input.setAttribute('aria-valuetext', 't = ' + get());
        shown.textContent = 't = ' + get();
      };
    }
    const sliders = [slider('m', 'First member', () => m, v => { m = v; }), slider('n', 'Second member', () => n, v => { n = v; })];
    const factors = [[1, 'Multiply by P¹'], [2, 'Multiply by P²']].map(([value, label]) => button(label, value, () => { added = value; }));
    q('[data-row=added]').append(...factors);
    function draw() {
      sliders.forEach(f => f());
      for (const b of factors) b.setAttribute('aria-pressed', String(Number(b.dataset.value) === added));
      const shown = [...new Set([m, n].flatMap(t => [...primes(t), ...primes(Math.abs(cut(t)))]))].filter(p => p >= 5).sort((a, b) => a - b);
      const svg = q('.ranks'), high = 25;
      svg.replaceChildren();
      svg.setAttribute('viewBox', '0 0 360 ' + (30 + shown.length * high));
      svg.append(drawn('text', { x: 85, y: 12 }, 't = ' + m), drawn('text', { x: 180, y: 12, class: 'quiet' }, 'prime'), drawn('text', { x: 275, y: 12 }, 't = ' + n));
      const apart = [];
      shown.forEach((p, i) => {
        const y = 26 + i * high, ranks = [rank(p, m), rank(p, n)], differ = ranks[0] !== ranks[1];
        if (differ) apart.push([p, ...ranks]);
        svg.append(drawn('text', { x: 180, y: y + 10, class: differ ? '' : 'quiet' }, String(p)));
        ranks.forEach((r, side) => {
          const way = side ? 1 : -1;
          for (let j = 0; j < r; j++)
            svg.append(drawn('rect', { x: 180 + way * (40 + j * 22) - 8, y: y + 2, width: 16, height: 16, class: r === 1 ? 'one' : 'three', 'data-side': side, 'data-prime': p }));
          svg.append(drawn('text', { x: 180 + way * (r ? 40 + r * 22 : 40), y: y + 10, class: r ? '' : 'quiet' }, String(r)));
        });
      });
      svg.setAttribute('aria-label', 'Potential toric ranks. ' + shown.map(p => 'Prime ' + p + ': ' + rank(p, m) + ' and ' + rank(p, n) + '.').join(' '));
      const out = q('.figure-result'), reason = q('.reason'), equal = m === n;
      out.classList.toggle('figure-warm', added === 1 && !equal);
      out.classList.toggle('figure-cool', added === 2 || equal);
      if (added === 2) {
        out.textContent = equal ? 'The product with P² is rational over Q.' : 'Both products with P² are rational over Q, so they are birational to each other.';
        reason.textContent = 'The ranks belong to the threefolds and have not changed. They put no condition on a product with P².';
      } else if (equal) {
        out.textContent = 'Both choices are the same threefold.';
        reason.textContent = 'Its product with P¹ is still irrational, even over C. Move one slider to compare two members.';
      } else {
        const [p, a, b] = apart.find(([prime]) => (m % prime === 0) !== (n % prime === 0));
        out.textContent = 'The two products with P¹ are not birational, even over C.';
        const [t, other, r, s] = m % p === 0 ? [m, n, a, b] : [n, m, b, a];
        reason.textContent = 'The prime ' + p + ' divides ' + t + ' but not ' + other + '. The rank there is ' + r + ' for t = ' + t + ' and ' + s + ' for t = ' + other +
          ', so the intermediate Jacobians are not isogenous.' + (apart.length > 1 ? ' The ranks also differ at ' + list(apart.filter(([prime]) => prime !== p).map(([prime]) => String(prime))) + '.' : '');
      }
    }
    return { draw, save: () => ({ m, n, added }), restore: v => { ({ m, n, added } = v); draw(); } };
  }

  // Weights of the sixteen Cox generators under the rank-three torus, in the lift of Section 3.
  const SPACES = [
    ['011', 'L₁₃ L₂₃ L₃₅'], ['101', 'L₁₄ L₂₄ L₄₅'], ['110', 'E₁ E₂ E₅'], ['111', 'L₁₂ L₁₅ L₂₅'],
    ['210', 'E₃'], ['120', 'E₄'], ['001', 'L₃₄'], ['002', 'Q'],
  ];
  // The two generators of the type I₃ image, acting on these weights.
  const MOVES = [
    { '011': '111', '111': '011', '101': '110', '110': '101', '210': '001', '001': '210', '120': '002', '002': '120' },
    { '110': '111', '111': '110', '011': '011', '101': '101', '001': '002', '002': '001', '210': '210', '120': '120' },
  ];
  const digits = w => [...w].map(Number);
  const place = w => { const [x, y, z] = digits(w); return [172 + 66 * x - 44 * y, 118 + 14 * x + 28 * y - 50 * z]; };
  // Places for the labels beside their points. Three points lie among the lines, so each has several places.
  const BESIDE = {
    '011': [[-26, 0]], '101': [[26, 0]], '210': [[26, 0]], '120': [[-26, 0]], '002': [[-26, 0]],
    '110': [[-26, 0], [22, 2], [22, -5]],
    '111': [[-18, 15], [18, -15], [-22, -2], [4, -16], [-26, 4], [-18, -14], [22, 1], [6, -19]],
    '001': [[-26, 0], [26, -4], [-4, 12], [6, 12], [-4, 17]],
  };
  // The distance from a line to the box of a label at (x, y), sampled along the line.
  function clearance([[x1, y1], [x2, y2]], [x, y]) {
    let least = Infinity;
    for (let k = 0; k <= 120; k++) {
      const across = Math.abs(x1 + (x2 - x1) * k / 120 - x) - 11, down = Math.abs(y1 + (y2 - y1) * k / 120 - y) - 5;
      least = Math.min(least, Math.hypot(Math.max(across, 0), Math.max(down, 0)));
    }
    return least;
  }
  // The first place that every line leaves free.
  function beside(w, lines) {
    const [x, y] = place(w), places = BESIDE[w].map(([dx, dy]) => [x + dx, y + dy]);
    return places.find(at => lines.every(line => clearance(line, at) > 1.7)) || places[0];
  }
  function index(four) {
    const [o, ...rest] = four.map(digits), [a, b, c] = rest.map(w => w.map((x, i) => x - o[i]));
    return Math.abs(a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]));
  }
  function weights(box) {
    box.innerHTML =
      '<div class="figure-controls" data-row="sets" role="group" aria-label="Choices of four weights"></div>' +
      '<svg class="lattice" viewBox="0 0 360 200" role="img"></svg>' +
      '<div class="figure-controls" data-row="weights" role="group" aria-label="Weights"></div>' +
      '<table><tbody></tbody></table>' +
      '<p class="figure-result" role="status"></p><p class="reason"></p>';
    const SETS = { triple: ['011', '101', '110', '111'], single: ['210', '120', '001', '002'] };
    let chosen = SETS.triple.slice();
    const q = part => box.querySelector(part), has = w => chosen.includes(w);
    const sets = [['triple', 'Four triple spaces'], ['single', 'Four single spaces']].map(([name, label]) => button(label, name, () => { chosen = SETS[name].slice(); }));
    q('[data-row=sets]').append(...sets);
    const toggles = SPACES.map(([w, names]) => button(w + ': ' + names, w, () => {
      chosen = has(w) ? chosen.filter(v => v !== w) : [...chosen.slice(-3), w];
    }));
    q('[data-row=weights]').append(...toggles);
    function draw() {
      for (const b of toggles) b.setAttribute('aria-pressed', String(has(b.dataset.value)));
      for (const b of sets) b.setAttribute('aria-pressed', String(chosen.length === 4 && SETS[b.dataset.value].every(has)));
      const full = chosen.length === 4, d = full ? index(chosen) : null;
      const generator = MOVES.findIndex(move => chosen.some(w => !has(move[w])));
      const stable = generator < 0, fits = full && d === 1 && stable;
      const svg = q('.lattice');
      svg.replaceChildren();
      const lines = [];
      chosen.forEach((v, i) => chosen.slice(i + 1).forEach(w => {
        const [x1, y1] = place(v), [x2, y2] = place(w);
        lines.push([[x1, y1], [x2, y2]]);
        svg.append(drawn('line', { x1, y1, x2, y2, class: fits ? 'fits' : 'fails' }));
      }));
      for (const [w, names] of SPACES) {
        const [cx, cy] = place(w), [x, y] = beside(w, lines), triple = names.includes(' ');
        if (triple) svg.append(drawn('circle', { cx, cy, r: 9, class: 'ring' }));
        svg.append(drawn('circle', { cx, cy, r: 5, class: has(w) ? 'on' : 'off' }));
        svg.append(drawn('text', { x, y }, w));
      }
      svg.setAttribute('aria-label', 'Eight weights in the lattice. Chosen: ' + (chosen.join(', ') || 'none') + '.');
      const rows = [
        ['Index of the differences', !full ? '–' : d ? String(d) : 'infinite'],
        ['Corrections on a general orbit', !full ? '–' : d ? String(d) : 'none or infinitely many'],
        ['Stable under Galois', !full ? '–' : stable ? 'yes' : 'no'],
      ];
      q('tbody').replaceChildren(...rows.map(cells => { const row = element('tr', ''); row.append(...cells.map(c => element('td', c))); return row; }));
      const out = q('.figure-result');
      out.classList.toggle('figure-cool', fits);
      out.classList.toggle('figure-warm', full && !fits);
      out.textContent = !full ? 'Choose four weights. ' + chosen.length + (chosen.length === 1 ? ' is' : ' are') + ' chosen.'
        : fits ? 'Both weight conditions hold. This is the choice of Section 3.'
        : d === 1 ? 'The correction is unique, but the sum of the four spaces does not descend.'
        : stable ? 'The sum of the four spaces descends, but the correction is not unique.'
        : 'Neither weight condition holds.';
      const moved = full && !stable ? chosen.find(w => !has(MOVES[generator][w])) : null;
      q('.reason').textContent = !full ? 'The differences of four weights are needed to fix the three torus coordinates.'
        : fits ? 'Of the 70 ways to choose four of the eight weights, no other passes both tests.'
        : (d === 0 ? 'The four weights lie in one plane, so their differences do not span the lattice. ' : d > 1 ? 'The three ratios fix the torus element only up to ' + d + ' possibilities. ' : '') +
          (moved ? 'The ' + ['first', 'second'][generator] + ' Galois generator moves ' + moved + ' to ' + MOVES[generator][moved] + ', which is not chosen.' : '');
    }
    return { draw, save: () => ({ chosen: chosen.slice() }), restore: v => { chosen = v.chosen.slice(); draw(); } };
  }

  const scenes = { pencil, weights };
  const captions = {
    pencil: 'Members of the family with B = ty³, for the positive squarefree integers t prime to six up to 47. One filled square: the prime divides t. Three open squares: it divides 16t² − 27. The number beside the squares is the potential toric rank at that prime. Only primes from 5 on with a nonzero rank for one of the two members are listed. Different ranks rule out an isogeny. By the companion paper’s theorem on rational Hodge structures, the products with P¹ are then not birational. That no such product is rational is a separate theorem there.',
    weights: 'The sixteen Cox generators have eight different weights under the rank-three torus. Ringed points carry three generators each, the others one. Lines join the chosen weights, and a fifth choice replaces the oldest. Galois means the full group of type I₃. Smaller groups may keep more choices stable. The criterion also needs a tangent section, which this figure does not test.',
  };
  return {
    show(scene) {
      current = null;
      if (!scenes[scene]) return;
      const box = element('div', '', 'figure-body csi');
      $('model').replaceChildren(box);
      $('caption').textContent = captions[scene];
      current = scenes[scene](box);
      current.scene = scene;
      current.draw();
    },
    save: () => current ? { scene: current.scene, state: current.save() } : null,
    restore(scene, saved) { if (current && saved?.scene === scene) current.restore(saved.state); },
  };
}
