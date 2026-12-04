
/* LOVE TENNIS FINALS — Tournament Archive + Player Country Flags */

(() => {
  "use strict";

  const DATA_URL = "data/us-open.json";
  const COUNTRIES_URL = "data/us-open-player-countries.json";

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
  let countryData = { players: {} };
  let activeCategory = null;

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  // Get player's country, including historical nationality overrides.
  function getPlayerCountry(playerName, year) {
    const player = countryData.players?.[playerName];

    if (!player) return null;

    return (player.yearOverrides || []).find((item) =>
      Number(year) >= Number(item.fromYear) &&
      Number(year) <= Number(item.toYear)
    ) || player;
  }

  // Render player name, country flag and country name.
  function renderPlayer(playerName, year) {
    const name = escapeHtml(playerName);
    const country = getPlayerCountry(playerName, year);

    if (!country) {
      return `<span class="player-item">
        <span class="player-name">${name}</span>
      </span>`;
    }

    const countryName = escapeHtml(
  country.countryName || country.country || "Country not available"
);

    const flagCode = escapeHtml(country.flagCode || "");
    let flagMarkup = "";

    if (country.flagEmoji) {
      flagMarkup = `
        <span class="player-flag"
          role="img"
          aria-label="${countryName}"
          title="${countryName}">
          ${country.flagEmoji}
        </span>`;
    } else if (country.flagAsset) {
      const asset = escapeHtml(country.flagAsset);

      flagMarkup = `
        <img
          class="player-flag player-flag-image"
          src="${asset}"
          alt="${countryName}"
          title="${countryName}"
          data-flag-code="${flagCode}"
          loading="lazy">`;
    } else {
      flagMarkup = `
        <span class="player-flag-code"
          role="img"
          aria-label="${countryName}"
          title="${countryName}">
          ${flagCode || "—"}
        </span>`;
    }

    return `
      <span class="player-item">
        <span class="player-name">${name}</span>
        ${flagMarkup}
        <span class="player-country-name">${countryName}</span>
      </span>`;
  }

  function formatPlayers(players, year) {
    return (players || [])
      .map((name) => renderPlayer(name, year))
      .join("<br>");
  }

  // Category tabs.
  function renderTabs() {
    elements.tabs.innerHTML = archive.categories.map(
      (category, index) => `
        <button
          class="category-tab"
          type="button"
          role="tab"
          id="tab-${escapeHtml(category.id)}"
          data-category="${escapeHtml(category.id)}"
          aria-selected="${index === 0 ? "true" : "false"}"
          aria-controls="resultsBody">
          ${escapeHtml(category.label)}
        </button>
      `
    ).join("");

    elements.tabs.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");

      if (!button) return;

      activeCategory = button.dataset.category;

      elements.tabs.querySelectorAll("[data-category]")
        .forEach((tab) => {
          tab.setAttribute(
            "aria-selected",
            String(tab === button)
          );
        });

      populateYears();
      renderResults();
    });
  }

  function getCategory() {
    return archive.categories.find(
      (item) => item.id === activeCategory
    );
  }

  // Year dropdown.
  function populateYears() {
    const years = [
      ...new Set(
        (getCategory()?.records || []).map((row) => row.year)
      )
    ].sort((a, b) => b - a);

    elements.year.innerHTML =
      '<option value="all">All available years</option>' +
      years.map((year) =>
        `<option value="${year}">${year}</option>`
      ).join("");

    elements.year.value = "all";
  }

  // Render filtered historical results.
  function renderResults() {
    const category = getCategory();
    const query = elements.search.value.trim().toLocaleLowerCase();
    const selectedYear = elements.year.value;

    const rows = (category?.records || [])
      .filter((row) =>
        selectedYear === "all" ||
        String(row.year) === selectedYear
      )
      .filter((row) => {
        const names = [
          ...(row.champions || []),
          ...(row.runnersUp || [])
        ];

        const countries = names.map((name) =>
          getPlayerCountry(name, row.year)?.country || ""
        );

        return [
          row.year,
          ...names,
          ...countries,
          row.score
        ].join(" ").toLocaleLowerCase().includes(query);
      })
      .sort((a, b) => b.year - a.year);

    elements.count.textContent =
      `${rows.length} record${rows.length === 1 ? "" : "s"} shown`;

    if (rows.length) {
      elements.body.innerHTML = rows.map((row) => `
        <tr>
          <td class="year-cell">${escapeHtml(row.year)}</td>

          <td>
            <span class="player-list">
              ${formatPlayers(row.champions, row.year)}
            </span>
          </td>

          <td>
            <span class="player-list">
              ${formatPlayers(row.runnersUp, row.year)}
            </span>
          </td>

          <td class="score-cell">
            ${escapeHtml(row.score || "Score not available")}
          </td>
        </tr>
      `).join("");
    } else {
      elements.body.innerHTML = `
        <tr>
          <td colspan="4" class="empty-cell">
            No records are available for this selection yet.
          </td>
        </tr>`;
    }

    // Fallback for unavailable historical flag images.
    elements.body.querySelectorAll(".player-flag-image")
      .forEach((image) => {
        image.addEventListener("error", () => {
          const fallback = document.createElement("span");

          fallback.className = "player-flag-code";
          fallback.textContent =
            image.dataset.flagCode || "—";
          fallback.title = image.alt;
          fallback.setAttribute("role", "img");
          fallback.setAttribute("aria-label", image.alt);

          image.replaceWith(fallback);
        }, { once: true });
      });

    elements.source.innerHTML =
      `Primary reference for this category:
      <a href="${escapeHtml(category.source)}"
      target="_blank" rel="noopener noreferrer">
      view source archive</a>.`;
  }

  async function fetchJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`${url}: HTTP ${response.status}`);
    }

    return response.json();
  }

  // Load both JSON files.
  async function initialise() {
    try {
      const [archiveResult, countryResult] =
        await Promise.allSettled([
          fetchJson(DATA_URL),
          fetchJson(COUNTRIES_URL)
        ]);

      if (archiveResult.status !== "fulfilled") {
        throw archiveResult.reason;
      }

      archive = archiveResult.value;

      if (
        countryResult.status === "fulfilled" &&
        countryResult.value.players
      ) {
        countryData = countryResult.value;
      } else {
        console.warn(
          "Player country JSON did not load or has no players object."
        );
      }

      const isComplete =
        archive.coverage?.status === "complete";

      elements.notice.textContent = isComplete
        ? "Historical dataset status: complete. Check the cited source for original records."
        : archive.coverage?.note ||
          "Historical data is still being verified. This is not yet a complete all-time archive.";

      if (countryResult.status !== "fulfilled") {
        elements.notice.textContent +=
          " Player country mapping could not be loaded; check data/us-open-player-countries.json.";
      }

      activeCategory = archive.categories[0]?.id;

      renderTabs();
      populateYears();
      renderResults();

      elements.year.addEventListener("change", renderResults);
      elements.search.addEventListener("input", renderResults);

    } catch (error) {
      console.error("Unable to load US Open archive:", error);

      elements.body.innerHTML = `
        <tr>
          <td colspan="4" class="empty-cell">
            Could not load the archive data. Check that the JSON
            files exist and the page is served through GitHub Pages
            or a local web server.
          </td>
        </tr>`;

      elements.notice.textContent =
        "Archive data could not be loaded.";
    }
  }

  initialise();

})();
