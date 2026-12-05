// Split an element's text into masked lines (for line reveals), keeping inline markup like <em>.
// Returns a revert() that restores the original HTML (used after the intro so wrapping stays natural).

function wordsOf(el) {
  const frag = document.createDocumentFragment();
  for (const node of [...el.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
        else {
          const w = document.createElement('span');
          w.className = 'sw';
          w.textContent = part;
          frag.appendChild(w);
        }
      });
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // wrap each word inside the inline element with a clone of that element
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
        else {
          const w = document.createElement('span');
          w.className = 'sw';
          const clone = node.cloneNode(false);
          clone.textContent = part;
          w.appendChild(clone);
          frag.appendChild(w);
        }
      });
    }
  }
  return frag;
}

export function splitLines(el) {
  const original = el.innerHTML;
  el.innerHTML = '';
  el.appendChild(wordsOf(createHolder(original)));
  const words = [...el.querySelectorAll('.sw')];
  const lines = [];
  let top = null;
  for (const w of words) {
    const t = w.offsetTop;
    if (top === null || Math.abs(t - top) > 4) {
      lines.push([]);
      top = t;
    }
    lines[lines.length - 1].push(w);
  }
  el.innerHTML = '';
  const inners = [];
  lines.forEach((ws) => {
    const line = document.createElement('span');
    line.className = 'line';
    const inner = document.createElement('span');
    inner.className = 'line__inner';
    ws.forEach((w, i) => {
      if (i) inner.appendChild(document.createTextNode(' '));
      inner.appendChild(w);
    });
    line.appendChild(inner);
    el.appendChild(line);
    inners.push(inner);
  });
  return {
    lines: inners,
    revert() {
      el.innerHTML = original;
    }
  };
}

function createHolder(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return d;
}
