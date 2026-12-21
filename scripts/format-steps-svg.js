'use strict';

const fs = require('fs');
const path = require('path');
const { COURSES_REGISTRY } = require('../assets/drills.js');

const ROOT = path.join(__dirname, '..');

function decodeEntities(str) {
  return str
    .replace(/&epsilon;/g, 'ε')
    .replace(/&mu;/g, 'μ')
    .replace(/&pi;/g, 'π')
    .replace(/&rho;/g, 'ρ')
    .replace(/&sigma;/g, 'σ')
    .replace(/&theta;/g, 'θ')
    .replace(/&phi;/g, 'φ')
    .replace(/&Phi;/g, 'Φ')
    .replace(/&Omega;/g, 'Ω')
    .replace(/&Delta;/g, 'Δ')
    .replace(/&Sigma;/g, 'Σ')
    .replace(/&times;/g, '×')
    .replace(/&minus;/g, '−')
    .replace(/&plusmn;/g, '±')
    .replace(/&le;/g, '≤')
    .replace(/&ge;/g, '≥')
    .replace(/&rarr;/g, '→')
    .replace(/&infin;/g, '∞')
    .replace(/&frac12;/g, '½')
    .replace(/&frac14;/g, '¼')
    .replace(/&deg;/g, '°')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, '');
}

function buildFractionSvg(lhs, num, den, rhs) {
  const lhsText = decodeEntities(stripTags(lhs)).trim();
  const numText = decodeEntities(stripTags(num)).trim();
  const denText = decodeEntities(stripTags(den)).trim();
  const rhsText = decodeEntities(stripTags(rhs)).trim();

  if (!numText || !denText || numText.length > 26 || denText.length > 26) {
    return null;
  }

  const charW = 7.4;
  const lhsW = lhsText ? lhsText.length * charW + 8 : 0;
  const fracW = Math.max(numText.length, denText.length) * charW + 14;
  const rhsW = rhsText ? rhsText.length * charW + 8 : 0;
  const totalW = Math.ceil(lhsW + fracW + rhsW + 4);
  const h = 38;
  const midY = 20;
  const fracX = lhsW + 2;
  const fracCenter = fracX + fracW / 2;

  const aria = escapeXml([lhsText, `(${numText})/(${denText})`, rhsText].filter(Boolean).join(' '));

  let svg = `<svg class="math-svg" role="img" aria-label="${aria}" width="${totalW}" height="${h}" viewBox="0 0 ${totalW} ${h}" xmlns="http://www.w3.org/2000/svg">`;
  if (lhsText) {
    svg += `<text x="2" y="${midY + 4}" font-family="ui-serif, Georgia, Cambria, 'Times New Roman', serif" font-size="13.5" fill="currentColor">${escapeXml(lhsText)}</text>`;
  }
  svg += `<text x="${fracCenter.toFixed(1)}" y="${midY - 5}" text-anchor="middle" font-family="ui-serif, Georgia, Cambria, 'Times New Roman', serif" font-size="12.5" fill="currentColor">${escapeXml(numText)}</text>`;
  svg += `<line x1="${fracX.toFixed(1)}" y1="${midY}" x2="${(fracX + fracW).toFixed(1)}" y2="${midY}" stroke="currentColor" stroke-width="1.2"/>`;
  svg += `<text x="${fracCenter.toFixed(1)}" y="${midY + 13}" text-anchor="middle" font-family="ui-serif, Georgia, Cambria, 'Times New Roman', serif" font-size="12.5" fill="currentColor">${escapeXml(denText)}</text>`;
  if (rhsText) {
    svg += `<text x="${(fracX + fracW + 6).toFixed(1)}" y="${midY + 4}" font-family="ui-serif, Georgia, Cambria, 'Times New Roman', serif" font-size="13.5" fill="currentColor">${escapeXml(rhsText)}</text>`;
  }
  svg += `</svg>`;
  return svg;
}

function upgradeMathSpan(fullMatch, inner) {
  // Skip already-upgraded or very complex multi-equality spans
  if (inner.includes('<svg') || inner.includes('<strong>') && inner.split('=').length > 3) {
    return fullMatch;
  }
  // Ignore units like F/m, V/m, C/m^2, nF/m^2, A/m, N/m, W/m^2, etc.
  const plain = decodeEntities(stripTags(inner)).trim();
  if (/^[0-9.\s×−+-]*[a-zA-Zμ]+\/[a-zA-Z0-9²³^]+$/.test(plain)) {
    return fullMatch;
  }
  // Match a clean single fraction expression: optional "LHS = ", then "num / den", optional " = RHS"
  const eqParts = inner.split(/\s*=\s*/);
  if (eqParts.length === 2 && eqParts[1].includes('/')) {
    const frac = eqParts[1].split(/\s*\/\s*/);
    if (frac.length === 2 && !/[a-zA-Z]$/.test(frac[0].trim()) || (frac.length === 2 && !/^(m|s|kg|cm|mm|km|Hz|V|A|F|H|C|W|J|N)$/.test(frac[1].trim()))) {
      const svg = buildFractionSvg(eqParts[0] + ' =', frac[0], frac[1], '');
      if (svg) return svg;
    }
  } else if (eqParts.length === 3 && eqParts[1].includes('/')) {
    const frac = eqParts[1].split(/\s*\/\s*/);
    if (frac.length === 2) {
      const svg = buildFractionSvg(eqParts[0] + ' =', frac[0], frac[1], '= ' + eqParts[2]);
      if (svg) return svg;
    }
  } else if (eqParts.length === 1 && inner.includes('/')) {
    const frac = inner.split(/\s*\/\s*/);
    if (frac.length === 2 && !/^(m|s|kg|cm|mm|km|m²|m2|m3|s2|A|V|F|H|C|W|J|N)$/.test(decodeEntities(stripTags(frac[1])).trim())) {
      const svg = buildFractionSvg('', frac[0], frac[1], '');
      if (svg) return svg;
    }
  }
  return fullMatch;
}

function splitIntoLines(html) {
  // Temporarily pull out <div class="table-scroll">...</div> blocks
  const tables = [];
  const masked = html.replace(/<div class="table-scroll">[\s\S]*?<\/div>/g, (m) => {
    const id = tables.length;
    tables.push(m);
    return `@@TABLE_${id}@@`;
  });

  // Split at sentence boundaries outside tags, ignoring decimal points and short abbrevs
  const rawParts = [];
  let current = '';
  let depth = 0;

  for (let i = 0; i < masked.length; i++) {
    const ch = masked[i];
    if (ch === '<') depth++;
    if (ch === '>') depth = Math.max(0, depth - 1);

    current += ch;

    if (depth === 0 && (ch === '.' || ch === ';') && i + 1 < masked.length && masked[i + 1] === ' ') {
      const nextChar = masked[i + 2] || '';
      const before = current.slice(-6);
      const isAbbrev = /\b(?:e\.g\.|i\.e\.|Fig\.|Eq\.|Sec\.|Ch\.|vs\.)$/i.test(before.trim());
      if (!isAbbrev && (ch === ';' || /[A-Z<]/.test(nextChar))) {
        if (current.trim().length > 20) {
          rawParts.push(current.trim());
          current = '';
          i++; // skip the space
        }
      }
    }
  }
  if (current.trim()) rawParts.push(current.trim());

  const lines = [];
  for (let part of rawParts) {
    // Re-expand tables as standalone lines
    const tableMatch = part.match(/^(.*?)@@TABLE_(\d+)@@(.*)$/s);
    if (tableMatch) {
      if (tableMatch[1].trim()) lines.push(tableMatch[1].trim());
      lines.push(tables[Number(tableMatch[2])]);
      if (tableMatch[3].trim()) lines.push(tableMatch[3].trim());
    } else {
      lines.push(part);
    }
  }
  return lines;
}

function formatStepItem(fullMatch, label, body) {
  // Don't double-wrap already formatted items
  if (body.includes('class="step-line"')) return fullMatch;

  const trimmedBody = body.trim();
  const lines = splitIntoLines(trimmedBody);
  const formattedLines = lines.map((line) => {
    if (line.startsWith('<div class="table-scroll">')) {
      return `          ${line}`;
    }
    const upgraded = line.replace(/<span class="math">([\s\S]*?)<\/span>/g, upgradeMathSpan);
    const isEq = upgraded.includes('<svg class="math-svg"') && upgraded.replace(/<[^>]+>/g, '').trim().length < 75;
    const cls = isEq ? 'step-line step-eq' : 'step-line';
    return `          <div class="${cls}">${upgraded}</div>`;
  });

  return `<div class="step-item"><span class="step-label">${label}</span>\n${formattedLines.join('\n')}\n        </div>`;
}

function processFile(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  let count = 0;
  let svgCount = 0;

  const out = src.replace(
    /<div class="step-item">\s*<span class="step-label">([\s\S]*?)<\/span>([\s\S]*?)<\/div>(?=\s*(?:<div class="step-item">|<\/div>))/g,
    (m, label, body) => {
      count++;
      const res = formatStepItem(m, label, body);
      const added = (res.match(/class="math-svg"/g) || []).length;
      svgCount += added;
      return res;
    }
  );

  if (out !== src) {
    fs.writeFileSync(filePath, out, 'utf8');
  }
  return { count, svgCount };
}

function resolveLessonDirs(argv) {
  const idx = argv.indexOf('--course');
  let courses = COURSES_REGISTRY.filter((c) => c.status === 'active');
  if (idx !== -1 && argv[idx + 1]) {
    const slug = argv[idx + 1];
    courses = courses.filter((c) => c.slug === slug);
    if (courses.length === 0) {
      throw new Error(`Unknown or inactive course slug: ${slug}`);
    }
  }
  return courses.map((c) => ({
    slug: c.slug,
    dir: path.join(ROOT, 'courses', c.slug, 'lessons'),
  }));
}

function main(argv = process.argv.slice(2)) {
  const targets = resolveLessonDirs(argv);
  let totalSteps = 0;
  let totalSvgs = 0;
  for (const { slug, dir } of targets) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort();
    for (const f of files) {
      const res = processFile(path.join(dir, f));
      totalSteps += res.count;
      totalSvgs += res.svgCount;
      console.log(`${slug}/${f}: ${res.count} steps, ${res.svgCount} inline math SVGs`);
    }
  }
  console.log(`TOTAL: ${totalSteps} steps formatted, ${totalSvgs} inline math SVGs inserted.`);
}

module.exports = {
  buildFractionSvg,
  upgradeMathSpan,
  splitIntoLines,
  formatStepItem,
  resolveLessonDirs,
};

if (require.main === module) {
  main();
}
