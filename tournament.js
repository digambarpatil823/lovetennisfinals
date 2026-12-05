
/* =========================================================
   LOVE TENNIS FINALS
   Shared JavaScript for all Grand Slam archives
   Supports US Open and Australian Open
   ========================================================= */

(() => {
  "use strict";

  const tournamentId = document.body.dataset.tournament || "us-open";

  // Tournament-specific JSON configuration
  const CONFIG = {
    "us-open": {
      dataUrl: "data/us-open.json",
      countriesUrl: "data/us-open-player-countries.json"
    },
    "australian-open": {
      dataUrl: "data/australian-open-1968-2026-with-mixed-doubles.json",
      countriesUrl: "data/australian-open-player-countries-with-mixed-doubles.json"
    },
     "french-open": {
  dataUrl: "data/french-open-final.json",
  countriesUrl: "data/french-open-player-countries.json",
  sourceUrl: "https://www.rolandgarros.com/en-us/"
},
     "wimbledon": {
  dataUrl: "data/wimbledon-final.json",
  countriesUrl: "data/wimbledon-player-countries.json",
  sourceUrl: "https://www.wimbledon.com/"
}
  };

  const config = CONFIG[tournamentId];

  if (!config) {
    console.error("Unknown tournament:", tournamentId);
    return;
  }

  const el = {
    tabs: document.getElementById("categoryTabs"),
    year: document.getElementById("yearFilter"),
    search: document.getElementById("playerSearch"),
    body: document.getElementById("resultsBody"),
    count: document.getElementById("resultCount"),
    notice: document.getElementById("coverageNotice"),
    source: document.getElementById("sourceNote")
  };

  if (Object.values(el).some(element => !element)) {
    console.error("Required tournament HTML elements are missing.");
    return;
  }

  let archive = null;
  let countryPlayers = {};
  let activeCategory = null;

  // Safely escape HTML
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  // Convert ISO country code into flag emoji.
  // Retained for country-data compatibility; flags are rendered as images.
  function toFlagEmoji(code) {
    if (!/^[A-Z]{2}$/.test(code || "")) {
      return null;
    }

    return String.fromCodePoint(
      ...[...code].map(char => 127397 + char.charCodeAt(0))
    );
  }

  // Normalise different country JSON formats
  function normaliseCountry(raw, year) {
    if (!raw) return null;

    // Australian Open format: ["IN", "India"]
    if (Array.isArray(raw)) {
      const code = String(raw[0] || "").toUpperCase();

      return {
        country: raw[1] || "",
        flagCode: code,
        flagEmoji: toFlagEmoji(code)
      };
    }

    // Historical country changes
    if (raw.byYear) {
      raw = raw.byYear[String(year)] || raw;
    }

    // US Open historical country overrides
    if (Array.isArray(raw.yearOverrides)) {
      const override = raw.yearOverrides.find(item =>
        Number(year) >= Number(item.fromYear) &&
        Number(year) <= Number(item.toYear)
      );

      if (override) {
        raw = { ...raw, ...override };
      }
    }

    const code = String(
      raw.flagCode || raw.countryCode || raw.code || ""
    ).toUpperCase();

    return {
      country: raw.country || raw.countryName || raw.name || "",
      flagCode: code,
      flagEmoji: raw.flagEmoji || toFlagEmoji(code),
      flagAsset: raw.flagAsset || null
    };
  }

  function getPlayerCountry(name, year) {
    return normaliseCountry(countryPlayers[name], year);
  }

  // Support individual players and doubles teams
  function playersArray(value) {
    if (Array.isArray(value)) {
      return value.filter(Boolean);
    }

    if (typeof value === "string" && value.trim()) {
      return [value.trim()];
    }

    return [];
  }

  // Convert Australian Open root-level arrays
  // into the shared categories[].records[] structure
  function normaliseArchive(raw) {
    if (Array.isArray(raw.categories)) {
      return raw;
    }

    const definitions = [
      ["mensSingles", "mens_singles", "Men's Singles"],
      ["womensSingles", "womens_singles", "Women's Singles"],
      ["mensDoubles", "mens_doubles", "Men's Doubles"],
      ["womensDoubles", "womens_doubles", "Women's Doubles"],
      ["mixedDoubles", "mixed_doubles", "Mixed Doubles"]
    ];

    const categories = definitions
      .filter(([key]) => Array.isArray(raw[key]))
      .map(([key, id, label]) => ({
        id,
        label,
        source: "https://ausopen.com/history/honour-roll",
        records: raw[key]
      }));

    return {
      tournament: raw.tournament || "Australian Open",
      coverage: raw.coverage || "Australian Open historical results.",
      categories
    };
  }

  // Render actual country flag images
  function renderPlayer(name, year) {
    const safeName = escapeHtml(name);
    const country = getPlayerCountry(name, year);

    if (!country || !country.country) {
      return `
        <span class="player-item">
          <span class="player-name">${safeName}</span>
        </span>
      `;
    }

    const countryName = escapeHtml(country.country);
    const code = String(country.flagCode || "").toUpperCase();

    let flag = "";

    // Prefer the original local historical SVG asset
    // Otherwise use the ISO country code to load a flag image
    const flagSrc = country.flagAsset
      ? country.flagAsset
      : /^[A-Z]{2}$/.test(code)
        ? `https://flagcdn.com/w40/${code.toLowerCase()}.png`
        : null;

    if (flagSrc) {
      flag = `
        <img
          class="player-flag player-flag-image"
          src="${escapeHtml(flagSrc)}"
          alt="${countryName}"
          title="${countryName}"
          data-flag-code="${escapeHtml(code)}"
          loading="eager"
        >
      `;
    } else {
      flag = `
        <span
          class="player-flag-code"
          role="img"
          aria-label="${countryName}"
          title="${countryName}"
        >${escapeHtml(code || "—")}</span>
      `;
    }

    return `
      <span class="player-item">
        <span class="player-name">${safeName}</span>
        ${flag}
        <span class="player-country-name">${countryName}</span>
      </span>
    `;
  }

  // Render singles and doubles players
  function formatPlayers(value, year) {
    return playersArray(value)
      .map(name => renderPlayer(name, year))
      .join("<br>");
  }

  // Create category buttons
  function renderTabs() {
    el.tabs.innerHTML = archive.categories.map((category, index) => `
      <button
        class="category-tab"
        type="button"
        role="tab"
        id="tab-${escapeHtml(category.id)}"
        data-category="${escapeHtml(category.id)}"
        aria-selected="${index === 0 ? "true" : "false"}"
        aria-controls="resultsBody"
      >
        ${escapeHtml(category.label)}
      </button>
    `).join("");

    el.tabs.addEventListener("click", event => {
      const button = event.target.closest("[data-category]");

      if (!button) return;

      activeCategory = button.dataset.category;

      el.tabs.querySelectorAll("[data-category]").forEach(tab => {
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
      category => category.id === activeCategory
    );
  }

  // Populate year dropdown
  function populateYears() {
    const years = [
      ...new Set(
        (getCategory()?.records || []).map(row => row.year)
      )
    ].sort((a, b) => b - a);

    el.year.innerHTML =
      '<option value="all">All available years</option>' +
      years.map(year => `
        <option value="${escapeHtml(year)}">${escapeHtml(year)}</option>
      `).join("");

    el.year.value = "all";
  }

  // Render filtered results
  function renderResults() {
    const category = getCategory();

    if (!category) return;

    const query = el.search.value.trim().toLocaleLowerCase();
    const selectedYear = el.year.value;

    const rows = (category.records || [])
      .filter(row =>
        selectedYear === "all" ||
        String(row.year) === selectedYear
      )
      .filter(row => {
        const names = [
          ...playersArray(row.champions),
          ...playersArray(row.runnersUp)
        ];

        const countries = names.map(name =>
          getPlayerCountry(name, row.year)?.country || ""
        );

        const searchableText = [
          row.year,
          row.edition || "",
          ...names,
          ...countries,
          row.score || ""
        ].join(" ").toLocaleLowerCase();

        return searchableText.includes(query);
      })
      .sort((a, b) => b.year - a.year);

    el.count.textContent =
      `${rows.length} record${rows.length === 1 ? "" : "s"} shown`;

    if (rows.length) {
      el.body.innerHTML = rows.map(row => `
        <tr>
          <td class="year-cell">
            ${escapeHtml(row.year)}
            ${row.edition
              ? `<span class="edition-label">${escapeHtml(row.edition)}</span>`
              : ""}
          </td>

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
      el.body.innerHTML = `
        <tr>
          <td colspan="4" class="empty-cell">
            No records are available for this selection yet.
          </td>
        </tr>
      `;
    }

    // Fallback if a flag image fails to load
    el.body.querySelectorAll(".player-flag-image").forEach(image => {
      image.addEventListener("error", () => {
        const fallback = document.createElement("span");

        fallback.className = "player-flag-code";
        fallback.textContent = image.dataset.flagCode || "—";
        fallback.title = image.alt;
        fallback.setAttribute("role", "img");
        fallback.setAttribute("aria-label", image.alt);

        image.replaceWith(fallback);
      }, { once: true });
    });

const source = category.source || (
  config.sourceUrl ||
  (
    tournamentId === "australian-open"
      ? "https://ausopen.com/history/honour-roll"
      : "https://www.usopen.org/"
  )
);
    el.source.innerHTML = `
      Primary reference for this category:
      <a href="${escapeHtml(source)}"
         target="_blank"
         rel="noopener noreferrer">
        view source archive
      </a>.
    `;
  }

  // Fetch JSON
  async function fetchJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`${url}: HTTP ${response.status}`);
    }

    return response.json();
  }

  // Initialise tournament page
  async function initialise() {
    try {
      const [dataResult, countriesResult] =
        await Promise.allSettled([
          fetchJson(config.dataUrl),
          fetchJson(config.countriesUrl)
        ]);

      if (dataResult.status !== "fulfilled") {
        throw dataResult.reason;
      }

      archive = normaliseArchive(dataResult.value);

      if (!archive.categories.length) {
        throw new Error("No tournament categories found in JSON.");
      }

      if (countriesResult.status === "fulfilled") {
        const payload = countriesResult.value;

        // US Open has a players object.
        // Australian Open uses a direct player-name object.
        countryPlayers = payload.players || payload;
      } else {
        console.warn(
          "Player country JSON could not be loaded:",
          countriesResult.reason
        );
      }

      // Display archive coverage message
      const coverage = archive.coverage;

      el.notice.textContent =
        coverage && typeof coverage === "object"
          ? (
              coverage.status === "complete"
                ? "Historical dataset status: complete."
                : coverage.note || "Historical data is still being verified."
            )
          : (
              coverage ||
              "Historical data is still being verified."
            );

      if (countriesResult.status !== "fulfilled") {
        el.notice.textContent +=
          " Player country mapping could not be loaded. Check the country JSON path.";
      }

      activeCategory = archive.categories[0].id;

      renderTabs();
      populateYears();
      renderResults();

      el.year.addEventListener("change", renderResults);
      el.search.addEventListener("input", renderResults);

    } catch (error) {
      console.error(
        `Unable to load ${tournamentId} archive:`,
        error
      );

      el.body.innerHTML = `
        <tr>
          <td colspan="4" class="empty-cell">
            Could not load archive data.
            Check JSON filenames, paths and file contents.
          </td>
        </tr>
      `;

      el.notice.textContent = "Archive data could not be loaded.";
    }
  }

  initialise();

})();
