/* ==========================================================================
   App — render the catalogue from data.js
   ========================================================================== */

(function () {
  const D = window.SOLUTION;
  if (!D) return;

  /* ------------------------------------------------------- helpers */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const el = (tag, attrs = {}, ...children) => {
    const n = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    });
    children.flat().forEach(c => {
      if (c == null) return;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  };
  const categoryBadge = cat => {
    const map = {
      "Negocio": "b-business",
      "Integración": "b-integration",
      "Validación": "b-validation",
      "Sincronización": "b-sync",
      "UI": "b-ui",
      "BAdI": "b-badi",
      "Utilidad": "b-util",
      "Validación / Sincronización": "b-validation",
    };
    return `badge ${map[cat] || "b-util"}`;
  };

  /* ----------------------------------------------------- HERO */
  function renderMeta() {
    const m = D.meta;
    const dl = $("#meta-grid");
    const items = [
      ["Solución", m.name],
      ["ID", m.id],
      ["Cliente", m.customer],
      ["Partner", m.partner],
      ["Producto", m.product],
      ["Base", m.baseRelease],
      ["Versión", `${m.version} · Patch ${m.patch}`],
      ["Contacto", m.contact],
    ];
    items.forEach(([k, v]) => {
      dl.appendChild(
        el("div", {},
          el("dt", {}, k),
          el("dd", {}, v),
        ),
      );
    });
  }

  function renderMetrics() {
    const wrap = $("#metrics");
    D.metrics.forEach(m => {
      wrap.appendChild(
        el("div", { class: "metric" },
          el("div", { class: "value" }, String(m.value)),
          el("div", { class: "label" }, m.label),
        ),
      );
    });
  }

  /* ----------------------------------------------------- CUSTOM BOs */
  function renderCustomBOs() {
    const grid = $("#bos-grid");
    D.customBOs.forEach(bo => {
      const card = el("div", { class: "card" });

      card.appendChild(el("div", { class: "badges" },
        el("span", { class: "badge b-business" }, "Business Object"),
        ...(bo.actions ? [el("span", { class: "badge" }, `${bo.actions.length} action${bo.actions.length>1?"s":""}`)] : []),
        ...(bo.mdr ? [el("span", { class: "badge b-integration" }, "MDR")] : []),
        ...((bo.badges || []).map(b => el("span", { class: "badge" }, b))),
      ));

      card.appendChild(el("h3", {}, bo.name));
      card.appendChild(el("div", { class: "sub" }, `UI: ${(bo.ui || []).join(" · ") || "—"}`));
      card.appendChild(el("p", { class: "desc" }, bo.purpose));

      const det = el("details", { class: "details" });
      det.appendChild(el("summary", {}, "Campos & acciones"));
      const dc = el("div", { class: "det-content" });
      if (bo.fields && bo.fields.length) {
        dc.appendChild(el("h4", {}, "Elementos"));
        dc.appendChild(el("ul", {}, ...bo.fields.map(f => el("li", { html: f.replace(/`([^`]+)`/g, "<code>$1</code>") }))));
      }
      if (bo.actions) {
        dc.appendChild(el("h4", {}, "Acciones"));
        dc.appendChild(el("ul", {}, ...bo.actions.map(a => el("li", {}, a))));
      }
      if (bo.mdr) {
        dc.appendChild(el("h4", {}, "Mass Data Run"));
        dc.appendChild(el("p", {}, bo.mdr));
      }
      if (bo.notes) {
        dc.appendChild(el("h4", {}, "Notas"));
        dc.appendChild(el("p", {}, bo.notes));
      }
      det.appendChild(dc);
      card.appendChild(det);

      grid.appendChild(card);
    });
  }

  /* ----------------------------------------------------- xBO extensions */
  function renderXBOs() {
    const grid = $("#xbo-grid");
    D.xboExtensions.forEach(x => {
      const card = el("div", { class: "card" });
      card.appendChild(el("div", { class: "badges" },
        el("span", { class: "badge b-integration" }, "Extension BO"),
        ...(x.actions ? [el("span", { class: "badge" }, `${x.actions.length} action${x.actions.length>1?"s":""}`)] : []),
      ));
      card.appendChild(el("h3", {},
        x.target,
        el("span", { class: "kw" }, ` · ${x.file}`),
      ));
      card.appendChild(el("p", { class: "desc" }, x.purpose));

      const det = el("details", { class: "details" });
      det.appendChild(el("summary", {}, "Detalle técnico"));
      const dc = el("div", { class: "det-content" });
      if (x.fields && x.fields.length) {
        dc.appendChild(el("h4", {}, "Campos añadidos"));
        dc.appendChild(el("ul", {}, ...x.fields.map(f => el("li", {}, f))));
      }
      if (x.nodes && x.nodes.length) {
        dc.appendChild(el("h4", {}, "Nodos"));
        dc.appendChild(el("ul", {}, ...x.nodes.map(f => el("li", {}, f))));
      }
      if (x.actions && x.actions.length) {
        dc.appendChild(el("h4", {}, "Acciones expuestas"));
        dc.appendChild(el("ul", {}, ...x.actions.map(f => el("li", {}, f))));
      }
      det.appendChild(dc);
      card.appendChild(det);
      grid.appendChild(card);
    });
  }

  /* ----------------------------------------------------- ABSL */
  function renderABSL() {
    const grid = $("#absl-grid");
    const cats = ["all", ...Array.from(new Set(D.abslScripts.map(s => s.category)))];

    // Filters
    const filtersEl = $("#absl-filters");
    cats.forEach((c, i) => {
      const b = el("button", {
        class: "filter" + (i === 0 ? " is-active" : ""),
        type: "button",
        "data-cat": c,
      }, c === "all" ? "Todos" : c);
      b.addEventListener("click", () => {
        $$(".filter", filtersEl).forEach(x => x.classList.remove("is-active"));
        b.classList.add("is-active");
        applyFilter(c);
      });
      filtersEl.appendChild(b);
    });

    function applyFilter(cat) {
      $$(".js-absl-card", grid).forEach(card => {
        const ok = cat === "all" || card.dataset.cat === cat;
        card.style.display = ok ? "" : "none";
      });
    }

    D.abslScripts.forEach(s => {
      const card = el("div", { class: "card js-absl-card" + (s.highlight ? " is-highlight" : ""), "data-cat": s.category });
      card.appendChild(el("div", { class: "badges" },
        el("span", { class: categoryBadge(s.category) }, s.category),
        ...(s.lines ? [el("span", { class: "badge" }, `${s.lines} líneas`)] : []),
      ));
      card.appendChild(el("h3", {},
        s.bo,
        el("span", { class: "kw" }, ` · ${s.node}`),
      ));
      card.appendChild(el("div", { class: "sub" }, s.trigger));
      card.appendChild(el("p", { class: "desc" }, s.description));
      grid.appendChild(card);
    });
  }

  /* ----------------------------------------------------- Comm scenarios */
  function renderComm() {
    const grid = $("#comm-grid");
    D.commScenarios.forEach(c => {
      const card = el("div", { class: "card" });
      card.appendChild(el("div", { class: "badges" },
        el("span", { class: "badge b-integration" }, "Comm. Scenario"),
        el("span", { class: "badge" }, c.direction),
      ));
      card.appendChild(el("h3", {}, c.name));
      card.appendChild(el("p", { class: "desc" }, c.purpose));
      card.appendChild(el("div", { class: "details" },
        el("div", { class: "det-content" },
          el("h4", {}, "Consumidor"),
          el("p", {}, c.consumer),
        ),
      ));
      grid.appendChild(card);
    });
  }

  /* ----------------------------------------------------- Embedded components */
  function renderEC() {
    const grid = $("#ec-grid");
    D.embeddedComponents.forEach(c => {
      const card = el("div", { class: "card" });
      card.appendChild(el("div", { class: "badges" },
        el("span", { class: "badge b-ui" }, "Embedded Component"),
        el("span", { class: "badge" }, `Host: ${c.host}`),
      ));
      card.appendChild(el("h3", {}, c.name));
      card.appendChild(el("p", { class: "desc" }, c.purpose));
      grid.appendChild(card);
    });
  }

  /* ----------------------------------------------------- Codelists & DS */
  function renderCodelists() {
    const tbody = $("#codelist-body");
    D.codelists.forEach(c => {
      tbody.appendChild(el("tr", {},
        el("td", { class: "k" }, c.id),
        el("td", { class: "v" }, c.desc),
        el("td", { class: "v" }, c.values),
      ));
    });
  }

  function renderDataSources() {
    const tbody = $("#ds-body");
    D.dataSources.forEach(d => {
      tbody.appendChild(el("tr", {},
        el("td", { class: "k" }, d.name),
        el("td", { class: "v" }, d.purpose),
      ));
    });
  }

  function renderUIChanges() {
    const tbody = $("#uichanges-body");
    D.uiChanges.forEach(u => {
      tbody.appendChild(el("tr", {},
        el("td", { class: "k" }, u.type),
        el("td", { class: "v", style: "text-align:right; font-family:var(--font-mono); color: var(--accent);" }, String(u.count)),
        el("td", { class: "v" }, u.purpose),
      ));
    });
  }

  /* ----------------------------------------------------- Scrollspy & reveal */
  function setupScrollspy() {
    const links = $$(".nav a[href^='#']");
    const sections = links.map(a => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const id = e.target.id;
          links.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === "#" + id));
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(s => io.observe(s));
  }

  function setupReveal() {
    const els = $$(".reveal");
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    els.forEach(s => io.observe(s));
  }

  /* ----------------------------------------------------- boot */
  document.addEventListener("DOMContentLoaded", () => {
    renderMeta();
    renderMetrics();
    renderCustomBOs();
    renderXBOs();
    renderABSL();
    renderComm();
    renderEC();
    renderCodelists();
    renderDataSources();
    renderUIChanges();
    setupScrollspy();
    setupReveal();
  });
})();
