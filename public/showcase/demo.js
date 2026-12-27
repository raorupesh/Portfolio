const el = (id) => document.getElementById(id)
const make = (tag, text, cls) => {
  const n = document.createElement(tag)
  if (text !== undefined) n.textContent = text
  if (cls) n.className = cls
  return n
}
function stats(pairs) {
  el('stats').replaceChildren(
    ...pairs.map(([value, label]) => {
      const box = make('div')
      box.append(make('strong', value, 'metric'), make('span', label))
      return box
    }),
  )
}
function incident(data) {
  const slider = el('time'),
    button = el('play')
  let timer
  function stop() {
    clearInterval(timer)
    timer = null
    button.textContent = 'Play replay'
  }
  function render() {
    const minute = Number(slider.value),
      i = minute + 3
    el('clock').textContent = (minute > 0 ? '+' : '') + minute + ' min'
    const rows = el('services')
    rows.replaceChildren()
    let count = 0
    for (const [name, s] of Object.entries(data.services)) {
      const health = s.health[i],
        lat = s.latency_p99
      if (health !== 'healthy') count++
      const row = make('div', undefined, 'service')
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('viewBox', '0 0 300 42')
      svg.setAttribute('preserveAspectRatio', 'none')
      svg.setAttribute('aria-hidden', 'true')
      const path = document.createElementNS(svg.namespaceURI, 'polyline')
      path.setAttribute(
        'points',
        lat
          .slice(0, i + 1)
          .map((v, j) => [4 + (292 * j) / 19, 38 - (34 * v) / Math.max(...lat)])
          .join(' '),
      )
      path.setAttribute('stroke', 'currentColor')
      path.setAttribute('stroke-width', '2.5')
      path.setAttribute('fill', 'none')
      svg.classList.add(health)
      svg.append(path)
      row.append(make('b', name), svg, make('span', lat[i].toFixed(1) + ' ms'), make('b', health, health))
      rows.append(row)
    }
    el('summary').textContent = count
      ? count +
        ' of 5 services affected. ' +
        (minute >= 8
          ? 'Full incident analysis: ' + data.root + ' ranks first with a score of ' + data.score + '.'
          : 'Investigate the first service to change. Move to minute 8 to see the full incident analysis.')
      : 'Baseline: all five services are healthy.'
  }
  slider.oninput = () => {
    stop()
    render()
  }
  button.onclick = () => {
    if (timer) {
      stop()
      return
    }
    if (+slider.value >= 16) slider.value = -3
    render()
    button.textContent = 'Pause'
    timer = setInterval(() => {
      slider.value = +slider.value + 1
      render()
      if (+slider.value === 16) stop()
    }, 850)
  }
  el('reset').onclick = () => {
    stop()
    slider.value = -3
    render()
  }
  render()
}
function audit(data) {
  let version = 'before'
  const filter = el('filter')
  function render() {
    const d = data[version],
      issues = d.static.issues
    for (const id of ['before', 'after']) el(id).setAttribute('aria-pressed', String(version === id))
    stats([
      [d.health_score + '/100', 'Health score'],
      [issues.length, 'Lint findings'],
      [d.deadcode.dead_lines, 'Unused lines'],
      [d.complexity.average_complexity, 'Complexity'],
    ])
    const file = el('file'),
      findings = el('findings')
    file.replaceChildren(
      ...d.source
        .trimEnd()
        .split('\n')
        .map((line, i) => make('span', String(i + 1).padStart(2) + '   ' + line, 'line')),
    )
    findings.replaceChildren()
    const visible = issues.filter((x) => !filter.value || x.category === filter.value)
    function select(x, b) {
      for (const node of file.children) node.classList.remove('selected')
      file.children[x.line - 1]?.classList.add('selected')
      for (const node of findings.children) node.setAttribute('aria-pressed', String(node === b))
      el('detail').textContent = x.message
    }
    for (const issue of visible) {
      const b = make('button', 'L' + issue.line + '  ·  ' + issue.symbol, 'item')
      b.onclick = () => select(issue, b)
      findings.append(b)
    }
    if (visible.length) select(visible[0], findings.firstChild)
    else
      el('detail').textContent = issues.length
        ? 'No findings in this category.'
        : 'No lint findings in this scan. Compare the shorter function with the original.'
  }
  for (const id of ['before', 'after'])
    el(id).onclick = () => {
      version = id
      render()
    }
  filter.onchange = render
  render()
}
function search(data) {
  const lower = (s) => s.replace(/[A-Z]/g, (c) => c.toLowerCase())
  const index = new Map(),
    files = Object.keys(data.files)
  function grams(s) {
    const set = new Set()
    for (let i = 0; i < s.length - 2; i++) set.add(s.slice(i, i + 3))
    return [...set]
  }
  for (const f of files)
    for (const g of grams(lower(data.files[f]))) {
      if (!index.has(g)) index.set(g, new Set())
      index.get(g).add(f)
    }
  const input = el('query'),
    ext = el('ext'),
    exact = el('exact'),
    hits = el('hits')
  function run() {
    const normalize = (s) => (exact.checked ? s : lower(s)),
      q = normalize(input.value)
    hits.replaceChildren()
    hits.scrollTop = 0
    const pool = files.filter((f) => f.endsWith(ext.value))
    const terms = grams(lower(q))
      .map((g) => index.get(g) || new Set())
      .sort((a, b) => a.size - b.size)
    const candidates = pool.filter((f) => terms.every((set) => set.has(f)))
    let count = 0
    if (q)
      for (const f of candidates) {
        let group
        data.files[f].split('\n').forEach((line, i) => {
          const start = normalize(line).indexOf(q)
          if (start < 0) return
          count++
          if (count > 80) return
          if (!group) {
            group = make('details')
            group.open = true
            group.append(make('summary', f))
            hits.append(group)
          }
          const a = make('a'),
            code = make('code')
          a.href = 'https://github.com/raorupesh/CodeScope/blob/' + data.revision + '/' + f + '#L' + (i + 1)
          code.append(
            i + 1 + '  ' + line.slice(0, start),
            make('mark', line.slice(start, start + q.length)),
            line.slice(start + q.length),
          )
          a.append(code)
          group.append(a)
        })
      }
    stats([
      [pool.length, 'Source files'],
      [terms.length, 'Unique trigrams'],
      [q ? candidates.length : 0, 'Candidate files'],
      [count, 'Matching lines'],
    ])
    el('explain').textContent = !q
      ? 'Enter some text to search.'
      : (terms.length
          ? 'Intersected posting lists, then verified literal text.'
          : 'Short query: scanned every selected file.') +
        (count > 80 ? ' Showing the first 80 lines.' : count ? '' : ' No matches. Try another term.')
  }
  input.oninput = exact.onchange = ext.onchange = run
  for (const button of document.querySelectorAll('button'))
    button.onclick = () => {
      input.value = button.textContent
      run()
    }
  run()
}
const demos = { causeway: incident, pyaudit: audit, codescope: search }
fetch('sample.json')
  .then((r) => {
    if (!r.ok) throw Error()
    return r.json()
  })
  .then((data) => demos[document.body.id](data))
  .catch(() => {
    el('demo').textContent = 'Sample unavailable. Reload this page or open the source link above.'
  })
