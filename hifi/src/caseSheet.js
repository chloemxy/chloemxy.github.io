// An open portfolio drawer's case study: the real case study page, in a big
// box over the shelf wall. The book in the drawer flies out to the box (its
// hero picture stretched over it as it comes), and the page itself fades in
// once it has loaded. The Close icon above the box, Escape, or a click on the
// wall around it puts the book back in its drawer (binReader.js).
//
// The page runs in a frame, from this same site; shared.js leaves its top
// bar out when it's framed, since this page's bar is right above.

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

export class CaseSheet {
  constructor(root, { href }) {
    Object.assign(this, { root, href });
    this.book = root.querySelector('.sheet');   // what flies in and out of the drawer
    this.titleEl = root.querySelector('#stage-title');
    this.openEl = root.querySelector('.sheet-open');
    this.closeBtn = root.querySelector('.sheet-close');
    this.body = root.querySelector('.sheet-body');
    this.data = null;
  }

  // (the box is laid out by CSS at any width, so the drawer's book always flies to it)
  get narrow() { return false; }

  async open(d) {
    this.data = d;
    const url = d.soon ? null : this.href(d, null);
    this.titleEl.textContent = d.name;
    this.openEl.hidden = !url;
    if (url) this.openEl.href = url;
    const cover = el('img', 'sheet-cover');
    cover.src = d.hero; cover.alt = '';
    this.body.replaceChildren(cover);
    if (!url) {
      const soon = el('div', 'sheet-soon');
      soon.append(el('h3', '', d.name), el('p', '', d.summary ?? ''), el('p', 'label', 'Case study coming soon'));
      this.body.append(soon);
      return;
    }
    // its name over the picture while the page itself comes
    const wait = el('div', 'sheet-wait');
    wait.append(el('h3', '', d.name), ...(d.lede ? [el('p', '', d.lede)] : []));
    this.body.append(wait);
    const frame = el('iframe', 'sheet-frame');
    frame.title = `${d.name}, case study`;
    // (only the case study itself counts: an empty frame fires 'load' for its
    // blank page straight away, which hid the picture and showed a white box
    // all the way out of the drawer)
    frame.addEventListener('load', () => {
      let blank = !frame.getAttribute('src');
      try { blank ||= frame.contentWindow.location.href === 'about:blank'; } catch (e) {}
      if (!blank) this.body.classList.add('loaded');
    });
    this.body.classList.remove('loaded');
    // (set after it's in the box, so the drawer's flight isn't held up by it)
    this.body.append(frame);
    requestAnimationFrame(() => { frame.src = url; });
  }

  // put back: the picture again, for the flight into the drawer
  close() {
    this.body.classList.remove('loaded');
    this.body.querySelector('.sheet-frame')?.remove();
  }

  target() { return this.book.getBoundingClientRect(); }
  turn() {}
  wheel() {}
}
