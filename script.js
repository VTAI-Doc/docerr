(() => {
  "use strict";

  /* ========================================================================
     1. Interactive Anatomy of Document Parsing Errors (Text, Table, Formula)
     ======================================================================== */
  const ERROR_SAMPLES = {
    text: {
      component: "text",
      segments: [
        { text: "Hội đồng quản trị (" },
        { text: "HDQT", err: true },
        { text: ") Cầu " },
        { text: "Gồ", err: true },
        { text: " công bố báo cáo định kỳ về hoạt tính α-" },
        { text: "↵", err: true, nl: true },
        { text: "\namylase ở 30°C trong khoảng 14,7–14,9 U/mL." }
      ]
    },
    table: {
      component: "table",
      segments: [
        { text: "<table>\n<tr><th rowspan=\"2\">Metric</th><th colspan=\"2\">Group A</th><th colspan=\"2\">Group B</th></tr>\n<tr><th>Min</th><th>Max</th><th>Min</th><th>Max</th></tr>\n<tr><td>Sample 1</td><td>14.7</td><td>14.9</td><td>-</td><td>" },
        { text: "15.8", err: true },
        { text: "</td></tr>\n" },
        { text: "<tr><td>Sample 2</td><td>12.1</td><td>12.4</td><td>13.0</td></tr>", err: true },
        { text: "\n</table>" }
      ]
    },
    formula: {
      component: "formula",
      segments: [
        { text: "\\overline{X} = \\frac{\\sum_{i=1}^n X_i}{" },
        { text: "m", err: true },
        { text: "} = 41.875" }
      ]
    }
  };

  const liveRegionBadge = document.getElementById("liveRegionBadge");
  const errorBoxes = document.querySelectorAll(".error-box[data-error-id]");
  const diagChips = document.querySelectorAll(".diag-chip[data-error-id]");
  const diagErrOutput = document.getElementById("diagErrOutput");

  function renderHighlightedOutput(targetEl, segments) {
    if (!targetEl) return;
    const frag = document.createDocumentFragment();
    segments.forEach((seg) => {
      if (seg.err) {
        const mark = document.createElement("mark");
        mark.className = seg.nl ? "err-mark err-mark-nl" : "err-mark";
        mark.textContent = seg.text;
        frag.appendChild(mark);
      } else {
        frag.appendChild(document.createTextNode(seg.text));
      }
    });
    targetEl.replaceChildren(frag);
  }

  function selectError(errorId) {
    const sample = ERROR_SAMPLES[errorId];
    if (!sample) return;

    errorBoxes.forEach((box) => {
      box.classList.toggle("active", box.dataset.errorId === errorId);
    });

    diagChips.forEach((chip) => {
      const isActive = chip.dataset.errorId === errorId;
      chip.classList.toggle("active", isActive);
      chip.setAttribute("aria-selected", String(isActive));
    });

    if (liveRegionBadge) liveRegionBadge.textContent = `component: ${sample.component}`;
    renderHighlightedOutput(diagErrOutput, sample.segments);
  }

  errorBoxes.forEach((box) => {
    box.addEventListener("click", () => selectError(box.dataset.errorId));
  });

  diagChips.forEach((chip) => {
    chip.addEventListener("click", () => selectError(chip.dataset.errorId));
  });

  selectError("text");

  /* ========================================================================
     2. Sticky Tab Bar Scrollspy, Header Badges & Back-to-Top Button
     ======================================================================== */
  const compBanner = document.getElementById("top");
  const compTabsBar = document.getElementById("compTabsBar");
  const backToTopBtn = document.getElementById("backToTopBtn");

  if ("IntersectionObserver" in window && compBanner) {
    const headerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const scrolledPast = !entry.isIntersecting;
          if (compTabsBar) compTabsBar.classList.toggle("is-stuck", scrolledPast);
          if (backToTopBtn) backToTopBtn.classList.toggle("is-visible", scrolledPast);
        });
      },
      { threshold: 0 }
    );
    headerObserver.observe(compBanner);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const tabLinks = document.querySelectorAll("#primaryNav .comp-tab");
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tabLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -68% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
  /* ========================================================================
     3. Guard Empty Placeholder Links (aria-disabled="true")
     ======================================================================== */
  document.querySelectorAll('a[aria-disabled="true"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      if (!link.getAttribute("href")) {
        e.preventDefault();
      }
    });
  });
})();
