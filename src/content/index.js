/**
 * Amrita Attendance Intelligence — Content Script Orchestrator
 * Handles SPA navigation, MutationObserver, and coordinates parsing + injection.
 */
(function () {
  'use strict';

  var INJECTED_ATTR = 'data-amrita-ext-injected';
  var RULES = null; // set after load

  /**
   * Get user thresholds from chrome.storage.sync
   */
  function getUserThresholds(callback) {
    try {
      chrome.storage.sync.get({ thresholds: [75, 80, 85, 90] }, function (data) {
        callback(data.thresholds);
      });
    } catch (e) {
      // Fallback if storage unavailable
      callback([75, 80, 85, 90]);
    }
  }

  /**
   * Remove all previously injected cards
   */
  function removeExistingCards() {
    var cards = document.querySelectorAll('.amrita-ext-card-row');
    for (var i = 0; i < cards.length; i++) {
      cards[i].remove();
    }
  }

  /**
   * Main injection logic
   */
  function runExtension() {
    var Parser = window.AmritaExt.Parser;
    var Injector = window.AmritaExt.Injector;

    if (!Parser || !Injector) {
      console.warn('[Amrita Ext] Parser or Injector not loaded yet.');
      return;
    }

    var table = Parser.findAttendanceTable();
    if (!table) return;
    if (table.getAttribute(INJECTED_ATTR) === 'true') return;

    table.setAttribute(INJECTED_ATTR, 'true');
    removeExistingCards();

    var rows = Parser.parseAttendanceRows(table);
    if (rows.length === 0) return;

    getUserThresholds(function (thresholds) {
      var colCount = 10;
      var firstRow = table.querySelector('tr');
      if (firstRow) {
        colCount = firstRow.children.length;
      }

      for (var i = 0; i < rows.length; i++) {
        Injector.injectCardForRow(rows[i], thresholds, colCount);
      }

      console.log('[Amrita Ext] Injected cards for ' + rows.length + ' courses.');
    });
  }

  /**
   * Observe DOM for SPA navigation and content changes
   */
  function observePageChanges() {
    var lastUrl = location.href;
    var debounceTimer;

    var observer = new MutationObserver(function () {
      var currentUrl = location.href;

      // URL changed (term switch, navigation)
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        // Clear injection flags on all tables
        var injected = document.querySelectorAll('[' + INJECTED_ATTR + ']');
        for (var i = 0; i < injected.length; i++) {
          injected[i].removeAttribute(INJECTED_ATTR);
        }
        removeExistingCards();
      }

      // Debounce re-injection after DOM mutation
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        if (currentUrl.includes('class-attendance')) {
          runExtension();
        }
      }, 800);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  /**
   * Bootstrap
   */
  function init() {
    observePageChanges();
    // SPA needs time to render initial content
    setTimeout(runExtension, 1500);
    // Retry once more in case initial load was slow
    setTimeout(runExtension, 3500);
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
