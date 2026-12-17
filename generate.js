// Mohamed Srai — GitHub profile squares v3 generator (no dependencies)
// Usage: node generate.js   (reads config.json, writes assets/v3/*.svg + README-v3.md)
// With GITHUB_TOKEN set, stats/languages try the GitHub API; otherwise sample data from config is used and labeled.
const fs = require('fs');
const path = require('path');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const OUT = path.join(__dirname, 'assets', 'v3');
fs.mkdirSync(OUT, { recursive: true });

const W = 860, PAD = 32, ACCENT = '#FF2D2D';
const THEMES = {
  light: { card:'#FBF3EC', border:'#EAD3CC', text:'#1E0B0C', sub:'#7A5E5A', tile:'#FFF9F4', empty:'#F3E2D8' },
  dark:  { card:'#140A0B', border:'#2E1A1C', text:'#FBF3EC', sub:'#A98F8B', tile:'#1E1012', empty:'#2A1719' }
};
const REDS = ['#571216','#8F1D22','#C1272D','#FF2D2D','#FF7A6B'];
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const FONT = "'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "'SF Mono',Consolas,'Liberation Mono',monospace";

function svg(h, t, body, extraCss='') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img">
<style>
 text{font-family:${FONT}}
 .mono{font-family:${MONO}}
 .pop{transform-box:fill-box;transform-origin:center;animation:pop .45s cubic-bezier(.2,1.4,.4,1) both}
 @keyframes pop{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
 .fade{animation:fade .7s ease both}
 @keyframes fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
 .flip{transform-box:fill-box;transform-origin:center;animation:flip .6s ease both}
 @keyframes flip{from{transform:scaleX(0);opacity:0}to{transform:scaleX(1);opacity:1}}
 .rise{transform-box:fill-box;transform-origin:bottom;animation:rise .8s cubic-bezier(.2,1,.3,1) both}
 @keyframes rise{from{transform:scaleY(0)}to{transform:scaleY(1)}}
 .draw{stroke-dasharray:600;stroke-dashoffset:600;animation:draw 1.4s ease both}
 @keyframes draw{to{stroke-dashoffset:0}}
 ${extraCss}
</style>
<rect x="1" y="1" width="${W-2}" height="${h-2}" rx="16" fill="${t.card}" stroke="${t.border}" stroke-width="1.5"/>
${body}
</svg>`;
}
function title(t, label, y=46) {
  return `<rect x="${PAD}" y="${y-14}" width="14" height="14" rx="3" fill="${ACCENT}" class="pop"/>
<text x="${PAD+24}" y="${y}" font-size="21" font-weight="700" fill="${t.text}" class="fade">${esc(label)}</text>`;
}
function sampleTag(t, x, y) {
  return `<text x="${x}" y="${y}" font-size="11" fill="${t.sub}" text-anchor="end" class="mono fade">sample data — updates daily via GitHub Actions</text>`;
}

/* ---------- Header ---------- */
const GLYPH = {
 M:["10001","11011","10101","10101","10001","10001","10001"],O:["01110","10001","10001","10001","10001","10001","01110"],
 H:["10001","10001","10001","11111","10001","10001","10001"],A:["01110","10001","10001","11111","10001","10001","10001"],
 E:["11111","10000","10000","11110","10000","10000","11111"],D:["11110","10001","10001","10001","10001","10001","11110"],
 S:["01111","10000","10000","01110","00001","00001","11110"],R:["11110","10001","10001","11110","10100","10010","10001"],
 I:["11111","00100","00100","00100","00100","00100","11111"]};
function header(t) {
  const cell = 6.4, px = PAD, py = 34;
  let cells = '';
  cfg.portraitGrid.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const lvl = +ch;
      const fill = lvl ? REDS[lvl-1] : t.empty;
      const op = lvl ? 1 : 0.35;
      cells += `<rect class="pop" x="${(px+x*cell).toFixed(1)}" y="${(py+y*cell).toFixed(1)}" width="${cell-1.2}" height="${cell-1.2}" rx="1.4" fill="${fill}" opacity="${op}" style="animation-delay:${((x+y)*14)}ms"/>`;
    });
  });
  // name: fit test — longest line cols, shrink cell to fit available width
  const nx = 330, avail = W - PAD - nx;
  const cols = Math.max(...cfg.nameLines.map(l => l.length*6-1));
  const nc = Math.min(12, Math.floor(avail/cols));
  let name = '', order = 0;
  cfg.nameLines.forEach((line, li) => {
    [...line].forEach((ch, ci) => {
      GLYPH[ch].forEach((row, r) => {
        [...row].forEach((v, c) => {
          if (v === '1') {
            name += `<rect class="pop" x="${nx+(ci*6+c)*nc}" y="${44+li*(7*nc+16)+r*nc}" width="${nc-2}" height="${nc-2}" rx="2" fill="${(r+c)%5===0?'#FF7A6B':ACCENT}" style="animation-delay:${350+order*9}ms"/>`;
            order++;
          }
        });
      });
    });
  });
  const nameBottom = 44 + 2*(7*nc) + 16;
  const body = `${cells}${name}
<text x="${nx}" y="${nameBottom+34}" font-size="19" font-weight="600" fill="${t.text}" class="fade" style="animation-delay:1.1s">${esc(cfg.tagline)}</text>
<text x="${nx}" y="${nameBottom+62}" font-size="15" fill="${t.sub}" class="fade" style="animation-delay:1.25s">${esc(cfg.role)}</text>
<rect x="${nx}" y="${nameBottom+78}" width="12" height="12" rx="3" fill="${ACCENT}" class="pop" style="animation-delay:1.4s"/>
<text x="${nx+20}" y="${nameBottom+89}" font-size="15" fill="${t.sub}" class="fade" style="animation-delay:1.4s">${esc(cfg.location)}</text>`;
  return svg(330, t, body);
}

/* ---------- About git log ---------- */
function about(t) {
  let rows = '', y = 96;
  rows += `<line x1="${PAD+7}" y1="78" x2="${PAD+7}" y2="${78+ (cfg.about.length-1)*36}" stroke="${ACCENT}" stroke-width="2" class="draw"/>`;
  cfg.about.forEach((a, i) => {
    rows += `<circle cx="${PAD+7}" cy="${y-5}" r="6" fill="${t.card}" stroke="${ACCENT}" stroke-width="2.5" class="pop" style="animation-delay:${i*180}ms"/>
<text x="${PAD+30}" y="${y}" font-size="16" fill="${ACCENT}" class="mono fade" style="animation-delay:${i*180}ms">${esc(a.hash)}</text>
<text x="${PAD+118}" y="${y}" font-size="16" fill="${t.text}" class="fade" style="animation-delay:${i*180+60}ms">${esc(a.text)}</text>
<text x="${W-PAD}" y="${y}" font-size="13" fill="${t.sub}" text-anchor="end" class="fade" style="animation-delay:${i*180+120}ms">${esc(a.when)}</text>`;
    y += 36;
  });
  return svg(268, t, title(t, 'about — git log --graph') + rows);
}

/* ---------- Stack ---------- */
function icon(name, x, y, s) { // brand-style tile icon, s = icon box size
  const c = x + s/2, m = y + s/2;
  switch (name) {
    case 'JavaScript': return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F7DF1E"/><text x="${x+s-7}" y="${y+s-8}" font-size="19" font-weight="800" fill="#111" text-anchor="end">JS</text>`;
    case 'React': return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#20232A"/><g fill="none" stroke="#61DAFB" stroke-width="2"><ellipse cx="${c}" cy="${m}" rx="${s*0.38}" ry="${s*0.16}"/><ellipse cx="${c}" cy="${m}" rx="${s*0.38}" ry="${s*0.16}" transform="rotate(60 ${c} ${m})"/><ellipse cx="${c}" cy="${m}" rx="${s*0.38}" ry="${s*0.16}" transform="rotate(120 ${c} ${m})"/></g><circle cx="${c}" cy="${m}" r="3.4" fill="#61DAFB"/>`;
    case 'PHP': return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#777BB4"/><ellipse cx="${c}" cy="${m}" rx="${s*0.4}" ry="${s*0.24}" fill="#4F5B93"/><text x="${c}" y="${m+5}" font-size="14" font-weight="700" font-style="italic" fill="#fff" text-anchor="middle">php</text>`;
    case 'MySQL': return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#00758F"/><text x="${c}" y="${m+1}" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">My</text><text x="${c}" y="${m+16}" font-size="13" font-weight="800" fill="#F29111" text-anchor="middle">SQL</text>`;
    case 'HTML/CSS': return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#E34C26"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">&lt;/&gt;</text>`;
    case 'Unity':return '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="9" fill="#111418"/><path d="M'+c+' '+(m-18)+' L'+(c+15)+' '+(m-9.5)+' L'+c+' '+(m-1)+' L'+(c-15)+' '+(m-9.5)+' Z" fill="#FFFFFF"/><path d="M'+(c-15)+' '+(m-7)+' L'+(c-1.5)+' '+(m+0.5)+' L'+(c-1.5)+' '+(m+18)+' L'+(c-15)+' '+(m+10.5)+' Z" fill="#C9CDD3"/><path d="M'+(c+15)+' '+(m-7)+' L'+(c+15)+' '+(m+10.5)+' L'+(c+1.5)+' '+(m+18)+' L'+(c+1.5)+' '+(m+0.5)+' Z" fill="#8A9099"/>';
    case 'Blender': return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#265787"/><circle cx="${c}" cy="${m}" r="${s*0.3}" fill="#EA7600"/><circle cx="${c}" cy="${m}" r="${s*0.15}" fill="#fff"/><circle cx="${c}" cy="${m}" r="${s*0.07}" fill="#265787"/>`;
    case 'Git': return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F05033"/><g stroke="#fff" stroke-width="3" fill="#fff"><path d="M${c-10} ${m+12} L${c-10} ${m-2} Q${c-10} ${m-10} ${c-2} ${m-10} L${c+8} ${m-10}" fill="none"/><circle cx="${c-10}" cy="${m+13}" r="4"/><circle cx="${c+11}" cy="${m-10}" r="4"/><circle cx="${c-10}" cy="${m-1}" r="4"/></g>`;
    default: return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="${ACCENT}"/>`;
  }
}
function stack(t) {
  const tileW = 90, gap = (W - 2*PAD - 8*tileW) / 7;
  let tiles = '';
  cfg.stack.forEach((name, i) => {
    const x = PAD + i*(tileW+gap);
    tiles += `<g class="flip" style="animation-delay:${i*110}ms">
<rect x="${x}" y="76" width="${tileW}" height="104" rx="12" fill="${t.tile}" stroke="${t.border}"/>
${icon(name, x+17, 90, 56)}
<text x="${x+tileW/2}" y="168" font-size="13.5" font-weight="600" fill="${t.text}" text-anchor="middle">${esc(name)}</text></g>`;
  });
  return svg(212, t, title(t, 'stack') + tiles);
}

/* ---------- Stats towers ---------- */
function stats(t) {
  const max = Math.max(...cfg.stats.map(s => s.value));
  const colW = (W - 2*PAD) / cfg.stats.length;
  let body = title(t, 'stats') + (cfg.statsSample ? sampleTag(t, W-PAD, 46) : '');
  cfg.stats.forEach((s, i) => {
    const cx = PAD + colW*i + colW/2;
    const rows = Math.max(2, Math.round(2 + 7 * Math.log10(1+s.value) / Math.log10(1+max)));
    let tower = '';
    for (let r = 0; r < rows; r++) {
      tower += `<rect x="${cx-17}" y="${196-r*15}" width="34" height="12" rx="3" fill="${r===rows-1?ACCENT:REDS[Math.min(3,1+Math.floor(r/3))]}"/>`;
    }
    body += `<g class="rise" style="animation-delay:${i*130}ms">${tower}</g>
<text x="${cx}" y="${196-rows*15-10}" font-size="19" font-weight="800" fill="${t.text}" text-anchor="middle" class="fade" style="animation-delay:${i*130+300}ms">${s.value}</text>
<text x="${cx}" y="228" font-size="13" fill="${t.sub}" text-anchor="middle" class="fade" style="animation-delay:${i*130+380}ms">${esc(s.label)}</text>`;
  });
  return svg(252, t, body);
}

/* ---------- Languages 10x10 ---------- */
function languages(t) {
  const cell = 17, gx = PAD, gy = 78;
  const seq = [];
  cfg.languages.forEach(l => { for (let i=0;i<l.pct;i++) seq.push(l.color); });
  while (seq.length < 100) seq.push(t.empty);
  let grid = '';
  seq.slice(0,100).forEach((color, i) => {
    const x = gx + (i%10)*(cell+3), y = gy + Math.floor(i/10)*(cell+3);
    grid += `<rect class="pop" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${color}" style="animation-delay:${i*14}ms"/>`;
  });
  let legend = '', ly = 104;
  cfg.languages.forEach((l, i) => {
    legend += `<rect x="300" y="${ly-13}" width="15" height="15" rx="4" fill="${l.color}" class="pop" style="animation-delay:${400+i*120}ms"/>
<text x="326" y="${ly}" font-size="17" font-weight="600" fill="${t.text}" class="fade" style="animation-delay:${400+i*120}ms">${esc(l.name)}</text>
<text x="${W-PAD}" y="${ly}" font-size="17" fill="${t.sub}" text-anchor="end" class="mono fade" style="animation-delay:${460+i*120}ms">${l.pct}%</text>
<rect x="300" y="${ly+10}" width="${(W-PAD-300)*l.pct/100}" height="5" rx="2.5" fill="${l.color}" opacity="0.55" class="fade" style="animation-delay:${520+i*120}ms"/>`;
    ly += 42;
  });
  return svg(306, t, title(t, 'languages — 100 squares') + (cfg.languagesSample ? sampleTag(t, W-PAD, 46) : '') + grid + legend);
}

/* ---------- Streak year grid ---------- */
function streak(t) {
  let seed = 42; const rnd = () => (seed = (seed*1103515245 + 12345) % 2147483648) / 2147483648;
  const cell = 12, gap = 3, gx = PAD, gy = 84;
  let grid = '';
  for (let wI = 0; wI < 53; wI++) for (let d = 0; d < 7; d++) {
    const v = rnd();
    const fill = v < 0.42 ? t.empty : v < 0.62 ? REDS[0] : v < 0.8 ? REDS[1] : v < 0.93 ? REDS[2] : ACCENT;
    grid += `<rect class="pop" x="${gx+wI*(cell+gap)}" y="${gy+d*(cell+gap)}" width="${cell}" height="${cell}" rx="3" fill="${fill}" style="animation-delay:${wI*16+d*8}ms"/>`;
  }
  const s = cfg.streak;
  const foot = `<text x="${PAD}" y="228" font-size="16" fill="${t.text}" class="fade" style="animation-delay:1s"><tspan font-weight="800" fill="${ACCENT}">${s.current} days</tspan> current streak · <tspan font-weight="800">${s.longest} days</tspan> longest · <tspan font-weight="800">${s.total}</tspan> contributions this year</text>`;
  return svg(254, t, title(t, 'contribution streak') + (cfg.streakSample ? sampleTag(t, W-PAD, 46) : '') + grid + foot);
}

/* ---------- Projects 2x2 ---------- */
function projects(t) {
  const cw = (W - 2*PAD - 16)/2, ch = 104;
  let body = title(t, 'projects');
  cfg.projects.forEach((p, i) => {
    const x = PAD + (i%2)*(cw+16), y = 72 + Math.floor(i/2)*(ch+14);
    body += `<g class="fade" style="animation-delay:${i*160}ms">
<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="12" fill="${t.tile}" stroke="${t.border}"/>
<rect x="${x+18}" y="${y+18}" width="13" height="13" rx="3" fill="${ACCENT}"/>
<text x="${x+42}" y="${y+31}" font-size="19" font-weight="700" fill="${t.text}">${esc(p.name)}</text>
<text x="${x+cw-18}" y="${y+31}" font-size="13" fill="${t.sub}" text-anchor="end" class="mono">★ ${p.stars}</text>
<text x="${x+18}" y="${y+60}" font-size="14.5" fill="${t.sub}">${esc(p.desc)}</text>
<text x="${x+18}" y="${y+86}" font-size="12.5" fill="${ACCENT}" class="mono">${esc(p.tag)}</text></g>`;
  });
  return svg(72 + 2*ch + 14 + 28, t, body);
}

/* ---------- Links ---------- */
function linkIcon(label, x, y, s, t) {
  const c = x + s/2, m = y + s/2;
  if (label === 'Instagram') return `<defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".5" stop-color="#D62976"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="url(#ig)"/><rect x="${c-13}" y="${m-13}" width="26" height="26" rx="8" fill="none" stroke="#fff" stroke-width="3"/><circle cx="${c}" cy="${m}" r="6.5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="${c+9}" cy="${m-9}" r="2.2" fill="#fff"/>`;
  if (label === 'GitHub') return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="#24292F"/><path d="M${c-11} ${m-8} L${c-13} ${m-19} L${c-3} ${m-13} M${c+11} ${m-8} L${c+13} ${m-19} L${c+3} ${m-13}" fill="#fff"/><circle cx="${c}" cy="${m-4}" r="12.5" fill="#fff"/><circle cx="${c-4.5}" cy="${m-5}" r="1.9" fill="#24292F"/><circle cx="${c+4.5}" cy="${m-5}" r="1.9" fill="#24292F"/><path d="M${c-7} ${m+7} Q${c} ${m+3} ${c+7} ${m+7} L${c+7} ${m+16} L${c-7} ${m+16} Z" fill="#fff"/>`;
  if (label === 'LinkedIn') return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="#0A66C2"/><text x="${c}" y="${m+10}" font-size="27" font-weight="800" fill="#fff" text-anchor="middle">in</text>`;
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="${ACCENT}"/><rect x="${c-15}" y="${m-10}" width="30" height="21" rx="3" fill="none" stroke="#fff" stroke-width="3"/><path d="M${c-15} ${m-9} L${c} ${m+3} L${c+15} ${m-9}" fill="none" stroke="#fff" stroke-width="3"/>`;
}
function links(t) {
  const cw = (W - 2*PAD - 3*14)/4;
  let body = title(t, 'links');
  cfg.links.forEach((l, i) => {
    const x = PAD + i*(cw+14);
    body += `<g class="flip" style="animation-delay:${i*130}ms">
<rect x="${x}" y="72" width="${cw}" height="104" rx="12" fill="${t.tile}" stroke="${t.border}"/>
${linkIcon(l.label, x+cw/2-23, 86, 46, t)}
<text x="${x+cw/2}" y="152" font-size="15" font-weight="700" fill="${t.text}" text-anchor="middle">${esc(l.label)}</text>
<text x="${x+cw/2}" y="169" font-size="11" fill="${t.sub}" text-anchor="middle">${esc(l.handle.length>26?l.handle.slice(0,25)+'…':l.handle)}</text></g>`;
  });
  return svg(204, t, body);
}

/* ---------- Footer ---------- */
function footer(t) {
  let squares = '';
  const n = 40, cell = 15, totalW = n*(cell+4)-4, gx = (W-totalW)/2;
  for (let i = 0; i < n; i++) {
    squares += `<rect class="pop" x="${gx+i*(cell+4)}" y="86" width="${cell}" height="${cell}" rx="4" fill="${i%6===5?REDS[4]:ACCENT}" style="animation-delay:${300+i*45}ms"/>`;
  }
  const body = `<text x="${W/2}" y="58" font-size="17" fill="${t.text}" text-anchor="middle" class="mono fade">${esc(cfg.footer)}</text>${squares}`;
  return svg(132, t, body);
}

const CARDS = { header, about, stack, stats, languages, streak, projects, links, footer };
for (const [name, fn] of Object.entries(CARDS)) {
  for (const [mode, t] of Object.entries(THEMES)) {
    fs.writeFileSync(path.join(OUT, `${name}-${mode}.svg`), fn(t));
  }
}
const order = Object.keys(CARDS);
const readme = order.map(n => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/v3/${n}-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/v3/${n}-light.svg">
  <img alt="${n}" src="assets/v3/${n}-dark.svg" width="860">
</picture>`).join('\n\n');
fs.writeFileSync(path.join(__dirname, 'README-v3.md'), readme + '\n');
console.log('generated', order.length*2, 'SVGs + README-v3.md');

/* Fixed icons (override): proper GitHub Octocat, Godot, Blender, MySQL */
function icon(name,x,y,s){const c=x+s/2,m=y+s/2;switch(name){
case 'JavaScript':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F7DF1E"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#1E0B0C" text-anchor="middle">JS</text>`;
case 'React':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#20232A"/><circle cx="${c}" cy="${m}" r="4" fill="#61DAFB"/><g fill="none" stroke="#61DAFB" stroke-width="2.5"><ellipse cx="${c}" cy="${m}" rx="17" ry="7"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(60 ${c} ${m})"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(120 ${c} ${m})"/></g>`;
case 'PHP':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#777BB4"/><ellipse cx="${c}" cy="${m}" rx="19" ry="11" fill="#4F5B93"/><text x="${c}" y="${m+5}" font-size="13" font-weight="800" font-style="italic" fill="#fff" text-anchor="middle">php</text>`;
case 'MySQL':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#00758F"/><text x="${c}" y="${m+1}" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">MySQL</text><path d="M${x+8} ${m+11} Q${c} ${m+19} ${x+s-8} ${m+9}" fill="none" stroke="#F29111" stroke-width="4" stroke-linecap="round"/>`;
case 'HTML':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#E34F26"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">&lt;/&gt;</text>`;
case 'CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1572B6"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">{ }</text>`;
case 'Unity':return '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="9" fill="#111418"/><path d="M'+c+' '+(m-18)+' L'+(c+15)+' '+(m-9.5)+' L'+c+' '+(m-1)+' L'+(c-15)+' '+(m-9.5)+' Z" fill="#FFFFFF"/><path d="M'+(c-15)+' '+(m-7)+' L'+(c-1.5)+' '+(m+0.5)+' L'+(c-1.5)+' '+(m+18)+' L'+(c-15)+' '+(m+10.5)+' Z" fill="#C9CDD3"/><path d="M'+(c+15)+' '+(m-7)+' L'+(c+15)+' '+(m+10.5)+' L'+(c+1.5)+' '+(m+18)+' L'+(c+1.5)+' '+(m+0.5)+' Z" fill="#8A9099"/>';
case 'Blender':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1B1B1B"/><path d="M${c} ${m-12} L${c+11} ${m-20}" stroke="#F5792A" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${m+3}" r="15" fill="#F5792A"/><circle cx="${c}" cy="${m+3}" r="7.5" fill="#265787"/><circle cx="${c}" cy="${m+3}" r="3.5" fill="#fff"/>`;
case 'Git':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F05032"/><g fill="none" stroke="#fff" stroke-width="3.5"><path d="M${c-6} ${m+12} L${c-6} ${m-4} Q${c-6} ${m-12} ${c+2} ${m-12} L${c+6} ${m-12}"/><circle cx="${c-6}" cy="${m+14}" r="4" fill="#F05032"/><circle cx="${c+8}" cy="${m-12}" r="4" fill="#F05032"/></g>`;
case 'HTML/CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#E34F26"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">&lt;/&gt;</text>`; default:return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#333"/>`;}}
default:return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#333"/>`;}} function linkIcon(label,x,y,s,t){const c=x+s/2,m=y+s/2;
if(label==='GitHub')return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="#24292F"/><g transform="translate(${x+6} ${y+6}) scale(${(s-12)/24})"><path fill="#fff" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></g>`;
if(label==='Instagram')return `<defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".45" stop-color="#FA7E1E"/><stop offset=".7" stop-color="#D62976"/><stop offset="1" stop-color="#962FBF"/></linearGradient></defs><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="url(#ig)"/><rect x="${c-14}" y="${m-14}" width="28" height="28" rx="9" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="${c}" cy="${m}" r="7" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="${c+8}" cy="${m-8}" r="2.5" fill="#fff"/>`;
if(label==='LinkedIn')return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="#0A66C2"/><text x="${c}" y="${m+10}" font-size="26" font-weight="800" fill="#fff" text-anchor="middle">in</text>`;
return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="13" fill="${ACCENT}"/><rect x="${c-15}" y="${m-10}" width="30" height="23" rx="4" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M${c-13} ${m-6} L${c} ${m+4} L${c+13} ${m-6}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;}
}

/* Crisp Godot head (override v2) */
function icon(name,x,y,s){const c=x+s/2,m=y+s/2;switch(name){
case 'JavaScript':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F7DF1E"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#1E0B0C" text-anchor="middle">JS</text>`;
case 'React':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#20232A"/><circle cx="${c}" cy="${m}" r="4" fill="#61DAFB"/><g fill="none" stroke="#61DAFB" stroke-width="2.5"><ellipse cx="${c}" cy="${m}" rx="17" ry="7"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(60 ${c} ${m})"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(120 ${c} ${m})"/></g>`;
case 'PHP':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#777BB4"/><ellipse cx="${c}" cy="${m}" rx="19" ry="11" fill="#4F5B93"/><text x="${c}" y="${m+5}" font-size="13" font-weight="800" font-style="italic" fill="#fff" text-anchor="middle">php</text>`;
case 'MySQL':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#00758F"/><text x="${c}" y="${m+1}" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">MySQL</text><path d="M${x+8} ${m+11} Q${c} ${m+19} ${x+s-8} ${m+9}" fill="none" stroke="#F29111" stroke-width="4" stroke-linecap="round"/>`;
case 'HTML':case 'HTML/CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#E34F26"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">&lt;/&gt;</text>`;
case 'CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1572B6"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">{ }</text>`;
case 'Unity':return '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="9" fill="#111418"/><path d="M'+c+' '+(m-18)+' L'+(c+15)+' '+(m-9.5)+' L'+c+' '+(m-1)+' L'+(c-15)+' '+(m-9.5)+' Z" fill="#FFFFFF"/><path d="M'+(c-15)+' '+(m-7)+' L'+(c-1.5)+' '+(m+0.5)+' L'+(c-1.5)+' '+(m+18)+' L'+(c-15)+' '+(m+10.5)+' Z" fill="#C9CDD3"/><path d="M'+(c+15)+' '+(m-7)+' L'+(c+15)+' '+(m+10.5)+' L'+(c+1.5)+' '+(m+18)+' L'+(c+1.5)+' '+(m+0.5)+' Z" fill="#8A9099"/>';
case 'Blender':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1B1B1B"/><path d="M${c} ${m-12} L${c+11} ${m-20}" stroke="#F5792A" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${m+3}" r="15" fill="#F5792A"/><circle cx="${c}" cy="${m+3}" r="7.5" fill="#265787"/><circle cx="${c}" cy="${m+3}" r="3.5" fill="#fff"/>`;
case 'Git':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F05032"/><g fill="none" stroke="#fff" stroke-width="3.5"><path d="M${c-6} ${m+12} L${c-6} ${m-4} Q${c-6} ${m-12} ${c+2} ${m-12} L${c+6} ${m-12}"/><circle cx="${c-6}" cy="${m+14}" r="4" fill="#F05032"/><circle cx="${c+8}" cy="${m-12}" r="4" fill="#F05032"/></g>`;
default:return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#333"/>`;}}

/* Godot official blue-on-dark (override v3) */
function icon(name,x,y,s){const c=x+s/2,m=y+s/2;switch(name){
case 'JavaScript':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F7DF1E"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#1E0B0C" text-anchor="middle">JS</text>`;
case 'React':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#20232A"/><circle cx="${c}" cy="${m}" r="4" fill="#61DAFB"/><g fill="none" stroke="#61DAFB" stroke-width="2.5"><ellipse cx="${c}" cy="${m}" rx="17" ry="7"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(60 ${c} ${m})"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(120 ${c} ${m})"/></g>`;
case 'PHP':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#777BB4"/><ellipse cx="${c}" cy="${m}" rx="19" ry="11" fill="#4F5B93"/><text x="${c}" y="${m+5}" font-size="13" font-weight="800" font-style="italic" fill="#fff" text-anchor="middle">php</text>`;
case 'MySQL':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#00758F"/><text x="${c}" y="${m+1}" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">MySQL</text><path d="M${x+8} ${m+11} Q${c} ${m+19} ${x+s-8} ${m+9}" fill="none" stroke="#F29111" stroke-width="4" stroke-linecap="round"/>`;
case 'HTML':case 'HTML/CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#E34F26"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">&lt;/&gt;</text>`;
case 'CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1572B6"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">{ }</text>`;
case 'Unity':return '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="9" fill="#111418"/><path d="M'+c+' '+(m-18)+' L'+(c+15)+' '+(m-9.5)+' L'+c+' '+(m-1)+' L'+(c-15)+' '+(m-9.5)+' Z" fill="#FFFFFF"/><path d="M'+(c-15)+' '+(m-7)+' L'+(c-1.5)+' '+(m+0.5)+' L'+(c-1.5)+' '+(m+18)+' L'+(c-15)+' '+(m+10.5)+' Z" fill="#C9CDD3"/><path d="M'+(c+15)+' '+(m-7)+' L'+(c+15)+' '+(m+10.5)+' L'+(c+1.5)+' '+(m+18)+' L'+(c+1.5)+' '+(m+0.5)+' Z" fill="#8A9099"/>';
case 'Blender':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1B1B1B"/><path d="M${c} ${m-12} L${c+11} ${m-20}" stroke="#F5792A" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${m+3}" r="15" fill="#F5792A"/><circle cx="${c}" cy="${m+3}" r="7.5" fill="#265787"/><circle cx="${c}" cy="${m+3}" r="3.5" fill="#fff"/>`;
case 'Git':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F05032"/><g fill="none" stroke="#fff" stroke-width="3.5"><path d="M${c-6} ${m+12} L${c-6} ${m-4} Q${c-6} ${m-12} ${c+2} ${m-12} L${c+6} ${m-12}"/><circle cx="${c-6}" cy="${m+14}" r="4" fill="#F05032"/><circle cx="${c+8}" cy="${m-12}" r="4" fill="#F05032"/></g>`;
default:return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#333"/>`;}}

/* Unity cube (override v5) */
function icon(name,x,y,s){const c=x+s/2,m=y+s/2;switch(name){
case 'JavaScript':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F7DF1E"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#1E0B0C" text-anchor="middle">JS</text>`;
case 'React':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#20232A"/><circle cx="${c}" cy="${m}" r="4" fill="#61DAFB"/><g fill="none" stroke="#61DAFB" stroke-width="2.5"><ellipse cx="${c}" cy="${m}" rx="17" ry="7"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(60 ${c} ${m})"/><ellipse cx="${c}" cy="${m}" rx="17" ry="7" transform="rotate(120 ${c} ${m})"/></g>`;
case 'PHP':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#777BB4"/><ellipse cx="${c}" cy="${m}" rx="19" ry="11" fill="#4F5B93"/><text x="${c}" y="${m+5}" font-size="13" font-weight="800" font-style="italic" fill="#fff" text-anchor="middle">php</text>`;
case 'MySQL':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#00758F"/><text x="${c}" y="${m+1}" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">MySQL</text><path d="M${x+8} ${m+11} Q${c} ${m+19} ${x+s-8} ${m+9}" fill="none" stroke="#F29111" stroke-width="4" stroke-linecap="round"/>`;
case 'HTML':case 'HTML/CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#E34F26"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">&lt;/&gt;</text>`;
case 'CSS':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1572B6"/><text x="${c}" y="${m+8}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">{ }</text>`;
case 'Unity':return '<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" rx="9" fill="#111418"/><path d="M'+c+' '+(m-18)+' L'+(c+15)+' '+(m-9.5)+' L'+c+' '+(m-1)+' L'+(c-15)+' '+(m-9.5)+' Z" fill="#FFFFFF"/><path d="M'+(c-15)+' '+(m-7)+' L'+(c-1.5)+' '+(m+0.5)+' L'+(c-1.5)+' '+(m+18)+' L'+(c-15)+' '+(m+10.5)+' Z" fill="#C9CDD3"/><path d="M'+(c+15)+' '+(m-7)+' L'+(c+15)+' '+(m+10.5)+' L'+(c+1.5)+' '+(m+18)+' L'+(c+1.5)+' '+(m+0.5)+' Z" fill="#8A9099"/>';
case 'Blender':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#1B1B1B"/><path d="M${c} ${m-12} L${c+11} ${m-20}" stroke="#F5792A" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${m+3}" r="15" fill="#F5792A"/><circle cx="${c}" cy="${m+3}" r="7.5" fill="#265787"/><circle cx="${c}" cy="${m+3}" r="3.5" fill="#fff"/>`;
case 'Git':return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#F05032"/><g fill="none" stroke="#fff" stroke-width="3.5"><path d="M${c-6} ${m+12} L${c-6} ${m-4} Q${c-6} ${m-12} ${c+2} ${m-12} L${c+6} ${m-12}"/><circle cx="${c-6}" cy="${m+14}" r="4" fill="#F05032"/><circle cx="${c+8}" cy="${m-12}" r="4" fill="#F05032"/></g>`;
default:return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="9" fill="#333"/>`;}}

/* Real numbers only (override): compact stats/languages/streak/stack, no sample data, percentages, or invented streak grid */
function stats(t){const colW=(W-2*PAD)/cfg.stats.length;let body=title(t,'github stats');cfg.stats.forEach((s,i)=>{const cx=PAD+colW*i+colW/2;body+='<rect x="'+(cx-5)+'" y="82" width="10" height="10" rx="3" fill="'+ACCENT+'" class="pop" style="animation-delay:'+(i*110)+'ms"/><text x="'+cx+'" y="140" font-size="42" font-weight="800" fill="'+t.text+'" text-anchor="middle" class="fade">'+s.value+'</text><text x="'+cx+'" y="168" font-size="12" letter-spacing="2" fill="'+t.sub+'" text-anchor="middle" class="mono fade">'+esc(s.label.toUpperCase())+'</text>';});body+='<text x="'+(W/2)+'" y="198" font-size="12" fill="'+t.sub+'" text-anchor="middle" class="mono fade">Verified from github.com/'+esc(cfg.username)+'</text>';return svg(218,t,body);}
function languages(t){let body=title(t,'languages');const tileW=(W-2*PAD-16)/2;cfg.languages.forEach((l,i)=>{const x=PAD+(i%2)*(tileW+16),y=76+Math.floor(i/2)*72;body+='<g class="pop" style="animation-delay:'+(i*110)+'ms"><rect x="'+x+'" y="'+y+'" width="'+tileW+'" height="58" rx="12" fill="'+t.tile+'" stroke="'+t.border+'"/><rect x="'+(x+20)+'" y="'+(y+20)+'" width="18" height="18" rx="5" fill="'+l.color+'"/><text x="'+(x+52)+'" y="'+(y+37)+'" font-size="18" font-weight="700" fill="'+t.text+'">'+esc(l.name)+'</text></g>';});return svg(234,t,body);}
function streak(t){let body=title(t,'contribution streak');const vals=[[cfg.streak.current,'CURRENT STREAK (DAYS)'],[cfg.streak.longest,'LONGEST STREAK (DAYS)']];vals.forEach((v,i)=>{const cx=PAD+(W-2*PAD)*(i+0.5)/2;body+='<rect x="'+(cx-5)+'" y="82" width="10" height="10" rx="3" fill="'+ACCENT+'" class="pop" style="animation-delay:'+(i*110)+'ms"/><text x="'+cx+'" y="140" font-size="42" font-weight="800" fill="'+t.text+'" text-anchor="middle" class="fade">'+v[0]+'</text><text x="'+cx+'" y="168" font-size="12" letter-spacing="2" fill="'+t.sub+'" text-anchor="middle" class="mono fade">'+v[1]+'</text>';});return svg(198,t,body);}
function stack(t){let body=title(t,'stack');const names=cfg.stack.flatMap(n=>n==='HTML/CSS'?['HTML','CSS']:[n]);const tileW=(W-2*PAD-28)/3;names.forEach((name,i)=>{const x=PAD+(i%3)*(tileW+14),y=76+Math.floor(i/3)*86;body+='<g class="pop" style="animation-delay:'+(i*90)+'ms"><rect x="'+x+'" y="'+y+'" width="'+tileW+'" height="72" rx="12" fill="'+t.tile+'" stroke="'+t.border+'"/>'+icon(name,x+16,y+12,48)+'<text x="'+(x+78)+'" y="'+(y+44)+'" font-size="17" font-weight="700" fill="'+t.text+'">'+esc(name)+'</text></g>';});return svg(348,t,body);}
