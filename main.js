"use strict";

(() => {
  const data = window.homepage;
  const me = data.profile;
  const get = selector => document.querySelector(selector);
  const add = (parent, tag, content = "", className = "") => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content) el.textContent = content;
    parent.append(el);
    return el;
  };
  function link(parent, label, href, style = "") {
    if (!href) return null;
    const a = add(parent, "a", label, style);
    a.href = href;
    if (/^(https?:|.*\.pdf$)/i.test(href)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }
  function picture(parent, src, alt, style = "") {
    const img = add(parent, "img", "", style);
    img.alt = alt;
    img.src = src;
    return img;
  }
  function button(parent, label, handler, style = "") {
    const b = add(parent, "button", label, style);
    b.type = "button";
    b.addEventListener("click", handler);
    return b;
  }
  function profile() {
    document.title = [me.name, me.university].filter(Boolean).join(" · ");
    get("h1").textContent = me.name;
    get(".location span").textContent = me.nativeName;
    get(".location span:last-child").textContent = me.city;
    const line = get("#affiliation");
    if (me.role) add(line, "span", me.role);
    if (me.school) add(line, "span", me.school);
    if (me.universityUrl) link(line, me.university, me.universityUrl);
    else if (me.university) add(line, "span", me.university);
    const bio = get("#bio");
    if (me.portrait) picture(bio, me.portrait, me.name, "portrait");
    for (const paragraph of [...me.bio, me.advisors, me.availability].filter(Boolean)) {
      const p = add(bio, "p");
      for (const part of Array.isArray(paragraph) ? paragraph : [paragraph]) {
        if (typeof part === "string") p.append(part);
        else if (part.url) link(p, part.text, part.url);
        else p.append(part.text);
      }
    }
    const links = get("#byline");
    if (me.email) link(links, me.email, "mailto:" + me.email);
    for (const name of ["Google Scholar", "GitHub"]) link(links, name, me.links[name]);
    link(links, "CV (PDF)", me.cv);
    const address = get("address");
    if (me.email) link(address, me.email, "mailto:" + me.email);
    for (const line of [me.school, me.university, me.office, me.city].filter(Boolean)) {
      add(address, "span", line);
    }
    if (me.phone) link(address, me.phone, "tel:" + me.phone.replace(/[^\d+]/g, ""));
    if (me.qr) picture(address, me.qr, "Scan to connect with " + me.name, "qr");
    link(get("#cv"), "Curriculum Vitae (PDF) ↗", me.cv);
    for (const [name, url] of Object.entries(me.links)) link(get("#more .profile-links"), name, url);
    get("#copyright").textContent = "© " + new Date().getFullYear() + " " + me.name;
  }

  // A journal or conference entry must be explicitly marked accepted or published.
  const papers = data.publications.filter(p =>
    p.showOnHome !== false && ["accepted", "published"].includes(p.status));
  function publications() {
    const legend = get("#contribution");
    const markers = Object.entries(data.authorMarkers).filter(([key]) => papers.some(p => p[key]?.length));
    for (const [, {symbol, label}] of markers) {
      const item = add(legend, "span");
      add(item, "b", symbol);
      item.append(" " + label);
    }
    for (const paper of papers) {
      const row = add(get("#papers"), "article", "", "paper");
      row.id = paper.id;
      const body = add(row, "div", "", "paper-info");
      const venue = add(body, "div", "", "venue");
      const journal = add(venue, "span", paper.venue + " " + paper.year);
      journal.title = paper.journal || paper.book || paper.venue;
      const title = add(body, "h3");
      const doi = paper.doi ? "https://doi.org/" + paper.doi : "";
      const url = paper.links?.Paper || doi;
      if (url) link(title, paper.title, url);
      else title.textContent = paper.title;
      const authors = add(body, "p", "", "authors");
      paper.authors.forEach((author, i) => {
        if (i) authors.append(", ");
        const name = add(authors, author === me.name ? "strong" : "span", author);
        for (const [key, {symbol, label}] of markers) {
          if (!paper[key]?.includes(i)) continue;
          const mark = add(name, "sup", symbol);
          mark.title = label;
          mark.setAttribute("aria-label", label);
        }
      });
      const links = add(body, "div", "", "actions");
      for (const [label, href] of Object.entries(paper.links || {})) link(links, label, href);
      if (doi) link(links, "DOI", doi);
      button(links, "BibTeX", () => citation(paper)).setAttribute("aria-haspopup", "dialog");
      if (paper.figure) {
        const thumb = button(row, "", () => figure(paper), "thumb");
        thumb.setAttribute("aria-label", "Enlarge figure from " + paper.title);
        thumb.setAttribute("aria-haspopup", "dialog");
        const img = picture(thumb, paper.figure, paper.caption || paper.title);
        img.addEventListener("error", () => thumb.remove(), {once:true});
        add(thumb, "span", "⤢").setAttribute("aria-hidden", "true");
      } else {
        row.classList.add("text-only");
      }
    }
  }

  function records() {
    const targets = new Set(["experience", "education", "interests", "publications", "awards",
      ...data.experience.map(entry => entry.id), ...papers.map(p => p.id)]);
    for (const item of data.news) {
      if (item.target && !targets.has(item.target)) continue;
      const li = add(get("#news ul"), "li");
      add(li, "span", item.date, "date");
      if (item.target) link(li, item.text, "#" + item.target);
      else add(li, "span", item.text);
    }
    for (const interest of data.interests) {
      const topic = add(get("#topics"), "div");
      add(topic, "h3", interest.title);
      add(topic, "p", interest.text);
    }
    for (const group of ["education", "experience"]) {
      for (const entry of data[group]) {
        const row = add(get("#" + group + " .entries"), "article", "", "entry");
        if (entry.id) row.id = entry.id;
        const time = add(row, "div", "", "when");
        add(time, "div", entry.period, "date");
        if (entry.city) add(time, "div", entry.city);
        let body = add(row, "div");
        if (entry.school && entry.logo) {
          body.className = "school-record";
          const seal = add(body, "span", "", "seal");
          const img = picture(seal, entry.logo, "");
          if (entry.logoZoom) img.style.transform = "scale(" + entry.logoZoom + ")";
          body = add(body, "div");
        }
        const title = add(body, "h3");
        if (entry.company && entry.logo) picture(title, entry.logo, "", "logo");
        const name = entry.school || entry.company;
        if (entry.url) link(title, name, entry.url);
        else title.append(name);
        if (entry.degree) add(body, "div", entry.degree, "degree");
        if (entry.topic) add(body, "div", [entry.role, entry.topic].filter(Boolean).join(" · "), "degree");
        for (const info of [entry.department, entry.details, entry.text, entry.advisor].filter(Boolean)) {
          add(body, "p", info);
        }
      }
    }
    for (const list of ["awards", "service"]) {
      const parent = get("#" + list + " ul");
      if (!data[list].length) add(parent, "li", "—", "empty");
      for (const entry of data[list]) {
        const li = add(parent, "li");
        const [name, detail] = list === "service"
          ? [[entry.detail, entry.year].filter(Boolean).join(" "), entry.name]
          : [entry.name, [entry.detail, entry.year].filter(Boolean).join(" · ")];
        add(li, "span", name);
        if (detail) add(li, "span", detail, "detail");
      }
    }
  }

  const modal = get("#viewer");
  function show(title, kind) {
    get("#viewer-title").textContent = title;
    const content = get("#viewer-content");
    content.replaceChildren();
    modal.className = kind;
    modal.showModal();
    return content;
  }
  function figure(p) {
    const content = show(p.title, "figure");
    const fig = add(content, "figure");
    picture(fig, p.figure, p.caption || p.title);
    if (p.caption) add(fig, "figcaption", p.caption);
    const full = link(content, "Open full-size image ↗", p.figure);
    full.target = "_blank";
    full.rel = "noopener";
  }
  function citation(p) {
    const content = show("BibTeX", "citation");
    const fields = {
      title: "{" + p.title + "}",
      author: p.authors.join(" and "),
      journal: p.journal, booktitle: p.book,
      volume: p.volume, number: p.number, pages: p.pages?.replace(/–/g, "--"),
      year: p.year, doi: p.doi
    };
    const key = p.authors[0].split(" ").at(-1).toLowerCase() + p.year + p.id;
    const code = "@" + (p.journal ? "article" : "inproceedings") + "{" + key + ",\n" +
      Object.entries(fields).filter(([, value]) => value).map(([field, value]) =>
        "  " + field + " = {" + value + "}").join(",\n") + "\n}";
    const pre = add(content, "pre", code);
    button(content, "Copy BibTeX", async event => {
      const control = event.currentTarget;
      try {
        await navigator.clipboard.writeText(code);
        control.textContent = "Copied";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        control.textContent = "Selected · Press Ctrl/Cmd + C";
      }
    });
  }
  get("#close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => {
    if (event.target !== modal) return;
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
  });
  profile();
  publications();
  records();
// Gradient descent on a quadratic bowl with elliptical level sets.
  const svg = get("#contours");
  const shape = (tag, props) => {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
    svg.append(node);
  };
  const transform = "translate(82 46) rotate(-19)";
  for (let i = 1; i <= 16; i++) {
    shape("ellipse", {cx:0, cy:0, rx:4.9*i, ry:2*i, fill:"none", stroke:"currentColor",
      "stroke-width":i % 4 ? 0.68 : 1.14, transform});
  }
  const points = Array.from({length:14}, (_, i) => [54 * (1 - 1.73 / 2.45 ** 2) ** i, -21 * (-0.73) ** i]);
  shape("polyline", {points:points.join(" "), transform, fill:"none",
    stroke:"var(--accent)", "stroke-linejoin":"round", "stroke-width":2});
  for (const [cx,cy] of points.slice(0, 8)) {
    shape("circle", {cx,cy,r:2.2,transform,fill:"var(--accent)"});
  }
  shape("circle", {cx:82,cy:46,r:3,fill:"var(--accent)"});

  const toggle = get("#edition");
  const root = document.documentElement;
  function syncEdition() {
    const dark = root.dataset.edition === "evening";
    toggle.querySelector("span").textContent = dark ? "Morning ed." : "Evening ed.";
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  syncEdition();
  toggle.addEventListener("click", () => {
    root.dataset.edition = root.dataset.edition === "evening" ? "morning" : "evening";
    try { localStorage.setItem("edition", root.dataset.edition); } catch {}
    syncEdition();
  });

  const nav = get("nav");
  const bar = get(".bar");
  function measureBar() {
    root.style.setProperty("--bar", bar.offsetHeight + "px");
  }
  function markLocation() {
    for (const item of nav.querySelectorAll("a")) {
      if (item.hash === (location.hash || "#home")) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    }
  }
  markLocation();
  measureBar();
  window.addEventListener("resize", measureBar);
  window.addEventListener("hashchange", markLocation);
  window.addEventListener("load", measureBar);
})();
