/* =========================================================
   LOVE TENNIS FINALS
   Shared tournament archive behaviour
   ========================================================= */

(() => {
  "use strict";

  const DATA_URL = "data/us-open.json";
  const elements = {
    tabs: document.getElementById("categoryTabs"),
    year: document.getElementById("yearFilter"),
    search: document.getElementById("playerSearch"),
    body: document.getElementById("resultsBody"),
    count: document.getElementById("resultCount"),
    notice: document.getElementById("coverageNotice"),
    source: document.getElementById("sourceNote")
  };

  let archive = null;
  let activeCategory = null;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const formatPlayers = (players) =>
    (players || []).map(escapeHtml).join("<br>");

  function renderTabs() {
    elements.tabs.innerHTML = archive.categories.map((category, index) => `
      <button class="category-tab" type="button" role="tab"
        id="tab-${category.id}" data-category="${category.id}"
        aria-selected="${index === 0 ? "true" : "false"}"
        aria-controls="resultsBody">
        ${escapeHtml(category.label)}
      </button>
    `).join("");

    elements.tabs.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      activeCategory = button.dataset.category;
      elements.tabs.querySelectorAll("[data-category]").forEach((tab) => {
        tab.setAttribute("aria-selected", String(tab === button));
      });
      populateYears();
      renderResults();
    });
  }

  function getCategory() {
    return archive.categories.find((item) => item.id === activeCategory);
  }

  function populateYears() {
    const years = [...new Set((getCategory()?.records || []).map((row) => row.year))]
      .sort((a, b) => b - a);
    elements.year.innerHTML = '<option value="all">All available years</option>' +
      years.map((year) => `<option value="${year}">${year}</option>`).join("");
    elements.year.value = "all";
  }

  function renderResults() {
    const category = getCategory();
    const query = elements.search.value.trim().toLowerCase();
    const selectedYear = elements.year.value;

    const rows = (category?.records || [])
      .filter((row) => selectedYear === "all" || String(row.year) === selectedYear)
      .filter((row) => {
        const searchable = [
          row.year, ...(row.champions || []), ...(row.runnersUp || []), row.score
        ].join(" ").toLowerCase();
        return searchable.includes(query);
      })
      .sort((a, b) => b.year - a.year);

    elements.count.textContent = `${rows.length} record${rows.length === 1 ? "" : "s"} shown`;

    if (!rows.length) {
      elements.body.innerHTML = `
        <tr><td colspan="4" class="empty-cell">
          No records are available for this selection yet.
        </td></tr>`;
    } else {
      elements.body.innerHTML = rows.map((row) => `
        <tr>
          <td class="year-cell">${escapeHtml(row.year)}</td>
          <td><span class="player-list">${formatPlayers(row.champions)}</span></td>
          <td><span class="player-list">${formatPlayers(row.runnersUp)}</span></td>
          <td class="score-cell">${escapeHtml(row.score || "Score not available")}</td>
        </tr>
      `).join("");
    }

    elements.source.innerHTML = `Primary reference for this category: <a href="${escapeHtml(category.source)}" target="_blank" rel="noopener noreferrer">view source archive</a>.`;
  }

  async function initialise() {
    try {
      const response = await fetch(DATA_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      archive = await response.json();

      const isComplete = archive.coverage?.status === "complete";
      elements.notice.textContent = isComplete
        ? "Historical dataset status: complete. Check the cited source for original records."
        : archive.coverage?.note || "Historical data is still being verified. This is not yet a complete all-time archive.";

      activeCategory = archive.categories[0]?.id;
      renderTabs();
      populateYears();
      renderResults();

      elements.year.addEventListener("change", renderResults);
      elements.search.addEventListener("input", renderResults);
    } catch (error) {
      console.error("Unable to load US Open archive:", error);
      elements.body.innerHTML = `
        <tr><td colspan="4" class="empty-cell">
          Could not load the archive data. Check that data/us-open.json exists
          and that the page is being served through GitHub Pages or a local web server.
        </td></tr>`;
      elements.notice.textContent = "Archive data could not be loaded.";
    }
  }

  initialise();
})();
