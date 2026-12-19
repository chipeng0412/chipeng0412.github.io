// Lightweight zero-dependency Markdown + LaTeX-to-MathML compiler
// Supports: YAML frontmatter, <!-- lang:zh --> / <!-- lang:en --> sections,
// inline SVG blocks, > [!INTUITION|KEY|PITFALL|TA] callouts, GFM tables,
// fenced code blocks, and offline-ready $...$ / $$...$$ MathML rendering.

const GREEK_AND_SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ', rho: 'ρ',
  varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ',
  phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Delta: 'Δ', Gamma: 'Γ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  approx: '≈', equiv: '≡', sim: '∼', simeq: '≃', propto: '∝',
  cdot: '·', times: '×', pm: '±', circ: '∘',
  dots: '…', ldots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', mapsto: '↦',
  iff: '⟺', Leftrightarrow: '⟺', nearrow: '↗',
  in: '∈', notin: '∉', forall: '∀', exists: '∃', sum: '∑', prod: '∏', int: '∫',
  partial: '∂', nabla: '∇', otimes: '⊗', subset: '⊂', subseteq: '⊆',
  cup: '∪', cap: '∩', emptyset: '∅', perp: '⊥', parallel: '∥', mid: '∣'
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readGroup(tex, idx) {
  while (idx < tex.length && tex[idx] === ' ') idx++;
  if (idx >= tex.length) return ['', idx];
  if (tex[idx] === '{') {
    let depth = 1;
    let start = idx + 1;
    let i = start;
    while (i < tex.length && depth > 0) {
      if (tex[i] === '{' && tex[i - 1] !== '\\') depth++;
      else if (tex[i] === '}' && tex[i - 1] !== '\\') depth--;
      i++;
    }
    return [tex.slice(start, i - 1), i];
  }
  if (tex[idx] === '\\') {
    let i = idx + 1;
    while (i < tex.length && /[a-zA-Z]/.test(tex[i])) i++;
    if (i === idx + 1 && i < tex.length) i++;
    return [tex.slice(idx, i), i];
  }
  return [tex[idx], idx + 1];
}

export function latexToMathML(tex, display = false) {
  const inner = compileLatexTokens(tex.trim());
  const attr = display ? ' display="block"' : '';
  return `<math xmlns="http://www.w3.org/1998/Math/MathML"${attr}><mrow>${inner}</mrow></math>`;
}

function compileLatexTokens(tex) {
  const nodes = [];
  let i = 0;

  while (i < tex.length) {
    const ch = tex[i];
    if (ch === ' ' || ch === '\n' || ch === '\t') {
      i++;
      continue;
    }

    if (ch === '^' || ch === '_') {
      const prev = nodes.pop() || '<mrow></mrow>';
      let sup = null;
      let sub = null;
      if (ch === '^') {
        const [g, next] = readGroup(tex, i + 1);
        sup = `<mrow>${compileLatexTokens(g)}</mrow>`;
        i = next;
        while (i < tex.length && tex[i] === ' ') i++;
        if (tex[i] === '_') {
          const [g2, next2] = readGroup(tex, i + 1);
          sub = `<mrow>${compileLatexTokens(g2)}</mrow>`;
          i = next2;
        }
      } else {
        const [g, next] = readGroup(tex, i + 1);
        sub = `<mrow>${compileLatexTokens(g)}</mrow>`;
        i = next;
        while (i < tex.length && tex[i] === ' ') i++;
        if (tex[i] === '^') {
          const [g2, next2] = readGroup(tex, i + 1);
          sup = `<mrow>${compileLatexTokens(g2)}</mrow>`;
          i = next2;
        }
      }
      if (sub && sup) nodes.push(`<msubsup>${prev}${sub}${sup}</msubsup>`);
      else if (sub) nodes.push(`<msub>${prev}${sub}</msub>`);
      else nodes.push(`<msup>${prev}${sup}</msup>`);
      continue;
    }

    if (ch === '{') {
      const [g, next] = readGroup(tex, i);
      nodes.push(`<mrow>${compileLatexTokens(g)}</mrow>`);
      i = next;
      continue;
    }

    if (ch === '\\') {
      if (tex[i + 1] === '|') {
        nodes.push('<mo>‖</mo>');
        i += 2;
        continue;
      }
      if (tex[i + 1] === ',' || tex[i + 1] === ';' || tex[i + 1] === ':' || tex[i + 1] === ' ') {
        nodes.push('<mspace width="0.22em"/>');
        i += 2;
        continue;
      }
      if (tex[i + 1] === '!') {
        i += 2;
        continue;
      }
      if (tex[i + 1] === '{' || tex[i + 1] === '}') {
        nodes.push(`<mo>${tex[i + 1]}</mo>`);
        i += 2;
        continue;
      }
      let j = i + 1;
      while (j < tex.length && /[a-zA-Z]/.test(tex[j])) j++;
      const cmd = tex.slice(i + 1, j);
      i = j;

      if (cmd === 'begin') {
        const [env, n1] = readGroup(tex, i);
        const endTag = `\\end{${env}}`;
        const endPos = tex.indexOf(endTag, n1);
        if (endPos !== -1) {
          const inner = tex.slice(n1, endPos);
          i = endPos + endTag.length;
          const rows = inner
            .split(/\\\\/)
            .map((r) => r.trim())
            .filter(Boolean)
            .map((rowStr) => {
              const cells = rowStr
                .split('&')
                .map((c) => `<mtd><mrow>${compileLatexTokens(c.trim())}</mrow></mtd>`)
                .join('');
              return `<mtr>${cells}</mtr>`;
            })
            .join('');
          if (env === 'bmatrix') {
            nodes.push(`<mrow><mo>[</mo><mtable>${rows}</mtable><mo>]</mo></mrow>`);
          } else if (env === 'pmatrix') {
            nodes.push(`<mrow><mo>(</mo><mtable>${rows}</mtable><mo>)</mo></mrow>`);
          } else if (env === 'cases') {
            nodes.push(`<mrow><mo>{</mo><mtable columnalign="left">${rows}</mtable></mrow>`);
          } else {
            nodes.push(`<mtable>${rows}</mtable>`);
          }
          continue;
        }
      }

      if (cmd === 'left' || cmd === 'right') {
        while (i < tex.length && tex[i] === ' ') i++;
        if (tex[i] === '.') {
          i++;
        } else if (tex[i] === '\\' && tex[i + 1] === '|') {
          nodes.push('<mo>‖</mo>');
          i += 2;
        } else if (i < tex.length) {
          nodes.push(`<mo>${escapeHtml(tex[i])}</mo>`);
          i++;
        }
        continue;
      }
      if (cmd === 'frac' || cmd === 'dfrac') {
        const [num, n1] = readGroup(tex, i);
        const [den, n2] = readGroup(tex, n1);
        nodes.push(`<mfrac><mrow>${compileLatexTokens(num)}</mrow><mrow>${compileLatexTokens(den)}</mrow></mfrac>`);
        i = n2;
        continue;
      }
      if (cmd === 'sqrt') {
        const [rad, n1] = readGroup(tex, i);
        nodes.push(`<msqrt><mrow>${compileLatexTokens(rad)}</mrow></msqrt>`);
        i = n1;
        continue;
      }
      if (cmd === 'dot') {
        const [inner, n1] = readGroup(tex, i);
        nodes.push(`<mover><mrow>${compileLatexTokens(inner)}</mrow><mo>˙</mo></mover>`);
        i = n1;
        continue;
      }
      if (cmd === 'ddot') {
        const [inner, n1] = readGroup(tex, i);
        nodes.push(`<mover><mrow>${compileLatexTokens(inner)}</mrow><mo>¨</mo></mover>`);
        i = n1;
        continue;
      }
      if (cmd === 'hat') {
        const [inner, n1] = readGroup(tex, i);
        nodes.push(`<mover><mrow>${compileLatexTokens(inner)}</mrow><mo>^</mo></mover>`);
        i = n1;
        continue;
      }
      if (cmd === 'tilde') {
        const [inner, n1] = readGroup(tex, i);
        nodes.push(`<mover><mrow>${compileLatexTokens(inner)}</mrow><mo>~</mo></mover>`);
        i = n1;
        continue;
      }
      if (cmd === 'text' || cmd === 'mathrm') {
        const [txt, n1] = readGroup(tex, i);
        nodes.push(`<mtext>${escapeHtml(txt)}</mtext>`);
        i = n1;
        continue;
      }
      if (cmd === 'mathbf' || cmd === 'boldsymbol') {
        const [txt, n1] = readGroup(tex, i);
        nodes.push(`<mstyle mathvariant="bold"><mrow>${compileLatexTokens(txt)}</mrow></mstyle>`);
        i = n1;
        continue;
      }
      if (cmd === 'mathcal' || cmd === 'mathbb') {
        const [txt, n1] = readGroup(tex, i);
        nodes.push(`<mi>${escapeHtml(txt)}</mi>`);
        i = n1;
        continue;
      }
      if (cmd === 'underbrace') {
        const [body, n1] = readGroup(tex, i);
        let k = n1;
        while (k < tex.length && tex[k] === ' ') k++;
        if (tex[k] === '_') {
          const [lbl, n2] = readGroup(tex, k + 1);
          nodes.push(`<munder><munder><mrow>${compileLatexTokens(body)}</mrow><mo>⏟</mo></munder><mrow>${compileLatexTokens(lbl)}</mrow></munder>`);
          i = n2;
        } else {
          nodes.push(`<munder><mrow>${compileLatexTokens(body)}</mrow><mo>⏟</mo></munder>`);
          i = n1;
        }
        continue;
      }
      if (cmd === 'quad') {
        nodes.push('<mspace width="1.1em"/>');
        continue;
      }
      if (cmd === 'qquad') {
        nodes.push('<mspace width="2.2em"/>');
        continue;
      }
      if (['max', 'min', 'log', 'ln', 'sin', 'cos', 'tan', 'exp', 'Re', 'Im', 'sup', 'inf', 'arg', 'det', 'dim'].includes(cmd)) {
        nodes.push(`<mi>${cmd}</mi>`);
        continue;
      }
      if (GREEK_AND_SYMBOLS[cmd]) {
        const sym = GREEK_AND_SYMBOLS[cmd];
        const tag = /[α-ωΑ-Ω]/.test(sym) ? 'mi' : 'mo';
        nodes.push(`<${tag}>${sym}</${tag}>`);
        continue;
      }
      nodes.push(`<mi>${escapeHtml(cmd)}</mi>`);
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < tex.length && /[0-9.]/.test(tex[j])) j++;
      nodes.push(`<mn>${tex.slice(i, j)}</mn>`);
      i = j;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      nodes.push(`<mi>${ch}</mi>`);
      i++;
      continue;
    }

    nodes.push(`<mo>${escapeHtml(ch)}</mo>`);
    i++;
  }

  return nodes.join('');
}

export function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (val.startsWith('[') && val.endsWith(']')) {
      meta[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      meta[key] = val;
    }
  }
  return { meta, body: match[2] };
}

export function splitBilingualBody(body) {
  const cleaned = body.replace(/<!--(?!\s*lang:(?:zh|en)\s*-->)[\s\S]*?-->/g, '');
  const zhMarker = '<!-- lang:zh -->';
  const enMarker = '<!-- lang:en -->';
  const zhIdx = cleaned.indexOf(zhMarker);
  const enIdx = cleaned.indexOf(enMarker);
  if (zhIdx !== -1 && enIdx !== -1) {
    if (zhIdx < enIdx) {
      return {
        zh: cleaned.slice(zhIdx + zhMarker.length, enIdx).trim(),
        en: cleaned.slice(enIdx + enMarker.length).trim()
      };
    }
    return {
      en: cleaned.slice(enIdx + enMarker.length, zhIdx).trim(),
      zh: cleaned.slice(zhIdx + zhMarker.length).trim()
    };
  }
  return { zh: cleaned.trim(), en: cleaned.trim() };
}

function renderInline(text) {
  const mathSlots = [];
  const codeSlots = [];

  let out = text.replace(/`([^`]+)`/g, (_, c) => {
    codeSlots.push(`<code>${escapeHtml(c)}</code>`);
    return `\u0000CODE${codeSlots.length - 1}\u0000`;
  });

  out = out.replace(/\$([^$\n]+)\$/g, (_, tex) => {
    mathSlots.push(latexToMathML(tex, false));
    return `\u0000MATH${mathSlots.length - 1}\u0000`;
  });

  out = out
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/!\[([^\]]*)\]\(([^)]+\.(?:mp4|webm)(?:\?[^)]*)?)\)/gi, '<figure class="diagram-box"><video src="$2" autoplay loop muted playsinline controls></video><figcaption class="diagram-caption">$1</figcaption></figure>')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<figure class="diagram-box"><img src="$2" alt="$1" loading="lazy" /><figcaption class="diagram-caption">$1</figcaption></figure>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  out = out.replace(/\u0000MATH(\d+)\u0000/g, (_, idx) => mathSlots[Number(idx)]);
  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSlots[Number(idx)]);
  return out;
}

function highlightCode(code, info = '') {
  const lang = (info || '').toLowerCase();
  const isMatlab = lang === 'matlab' || lang === 'm';
  if (!isMatlab && !['python', 'py', 'js', 'javascript', 'ts', 'bash', 'sh', 'c', 'cpp'].includes(lang)) {
    return escapeHtml(code);
  }
  const tokenRe = isMatlab
    ? /(%[^\n]*)|('(?:''|[^'\n])*')|\b(for|end|if|else|elseif|while|function|return|switch|case|otherwise|clc|clear|close|all|figure|axis|equal|grid|on|off|hold|drawnow)\b|\b(VideoWriter|open|sphere|view|camzoom|pause|camproj|camtarget|camva|campos|linspace|writeVideo|getframe|gcf|plot|scatter|title|xlabel|ylabel|frame2im|rgb2ind|imwrite|length|sin|cos|pi|NaN|Inf)\b|\b(\d+(?:\.\d+)?)\b/g
    : /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(class|def|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|pass|import|from|as|lambda|yield|with|try|except|raise|const|let|var|function|export|async|await)\b|\b(self|cls)\b|\b(__[a-zA-Z0-9_]+__|\d+(?:\.\d+)?)\b/g;
  let last = 0;
  let res = '';
  let m;
  while ((m = tokenRe.exec(code)) !== null) {
    if (m.index > last) res += escapeHtml(code.slice(last, m.index));
    if (m[1]) res += `<span class="tok-comment">${escapeHtml(m[1])}</span>`;
    else if (m[2]) res += `<span class="tok-str">${escapeHtml(m[2])}</span>`;
    else if (m[3]) res += `<span class="tok-kw">${escapeHtml(m[3])}</span>`;
    else if (m[4]) res += `<span class="tok-self">${escapeHtml(m[4])}</span>`;
    else if (m[5]) res += `<span class="tok-fn">${escapeHtml(m[5])}</span>`;
    last = tokenRe.lastIndex;
  }
  if (last < code.length) res += escapeHtml(code.slice(last));
  return res;
}

export function renderMarkdown(md, lang = 'zh') {
  const htmlBlocks = [];
  let text = md.replace(/<div class="diagram-box">[\s\S]*?<\/div>\s*<\/div>|<div class="diagram-box">[\s\S]*?<\/div>/g, (m) => {
    htmlBlocks.push(m);
    return `\n\n@@HTMLBLOCK_${htmlBlocks.length - 1}@@\n\n`;
  });

  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
    htmlBlocks.push(`<div class="math-block">${latexToMathML(tex, true)}</div>`);
    return `\n\n@@HTMLBLOCK_${htmlBlocks.length - 1}@@\n\n`;
  });

  text = text.replace(/```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g, (_, info, code) => {
    htmlBlocks.push(`<pre><code class="lang-${info}">${highlightCode(code.trimEnd(), info)}</code></pre>`);
    return `\n\n@@HTMLBLOCK_${htmlBlocks.length - 1}@@\n\n`;
  });

  const lines = text.split(/\r?\n/);
  const out = [];
  let i = 0;

  const calloutLabels = {
    INTUITION: { zh: '💡 直觉秒懂', en: '💡 Visual Intuition', cls: '' },
    KEY:       { zh: '📌 核心结论', en: '📌 Key Takeaway', cls: 'key' },
    PITFALL:   { zh: '⚠️ 常见易错点', en: '⚠️ Common Pitfall', cls: 'pitfall' },
    TA:        { zh: '🧑‍🏫 助教教学札记', en: '🧑‍🏫 TA Teaching Note', cls: 'ta' }
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    const blockMatch = trimmed.match(/^@@HTMLBLOCK_(\d+)@@$/);
    if (blockMatch) {
      out.push(htmlBlocks[Number(blockMatch[1])]);
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      out.push('<hr style="border:0;border-top:1.5px dashed var(--border-soft);margin:2rem 0;" />');
      i++;
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (hMatch) {
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${renderInline(hMatch[2])}</h${lvl}>`);
      i++;
      continue;
    }

    // Callout / blockquote
    if (trimmed.startsWith('>')) {
      const bqLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        bqLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const first = bqLines[0] || '';
      const cMatch = first.match(/^\[!(INTUITION|KEY|PITFALL|TA)\]\s*(.*)$/);
      if (cMatch) {
        const meta = calloutLabels[cMatch[1]];
        const customTitle = cMatch[2].trim();
        const title = customTitle || (lang === 'en' ? meta.en : meta.zh);
        const bodyMd = bqLines.slice(1).join('\n');
        out.push(`<div class="callout ${meta.cls}"><div class="callout-title">${renderInline(title)}</div>${renderMarkdown(bodyMd, lang)}</div>`);
      } else {
        out.push(`<div class="callout key">${renderMarkdown(bqLines.join('\n'), lang)}</div>`);
      }
      continue;
    }

    // Table
    if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (r) =>
        r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const headers = parseRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const thHtml = headers.map((h) => `<th>${renderInline(h)}</th>`).join('');
      const trHtml = rows
        .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`)
        .join('');
      out.push(`<div class="table-wrap"><table><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table></div>`);
      continue;
    }

    // Unordered or ordered list
    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const tag = ordered ? 'ol' : 'ul';
      const items = [];
      while (
        i < lines.length &&
        (ordered ? /^\s*\d+\.\s+/.test(lines[i]) : /^\s*[-*]\s+/.test(lines[i]))
      ) {
        const itemText = lines[i].replace(/^\s*(\d+\.|[-*])\s+/, '');
        items.push(`<li>${renderInline(itemText)}</li>`);
        i++;
      }
      out.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('@@HTMLBLOCK_') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${renderInline(pLines.join(' '))}</p>`);
  }

  return out.join('\n');
}
