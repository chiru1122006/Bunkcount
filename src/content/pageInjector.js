/**
 * Amrita Attendance Intelligence — Page Injector
 * Compact single-row bar with threshold dropdown, bracketed subject name, GitHub link, and expandable details.
 * Apple Liquid Glass Design System.
 */
(function () {
  'use strict';

  var Injector = {};

  /**
   * Inject a compact bar below the parsed course row
   */
  Injector.injectCardForRow = function (parsedRow, userThresholds, colCount) {
    var Engine = window.AmritaExt.Engine;
    var analysis = Engine.analyzeRow(parsedRow, userThresholds);

    var injectedTR = document.createElement('tr');
    injectedTR.className = 'amrita-ext-card-row';
    injectedTR.setAttribute('data-course', parsedRow.courseCode);

    var td = document.createElement('td');
    td.colSpan = colCount || 10;
    td.style.padding = '0';
    td.style.border = 'none';

    td.innerHTML = Injector._buildBarHTML(parsedRow, analysis, userThresholds);
    injectedTR.appendChild(td);

    // Insert after the course row
    parsedRow.row.after(injectedTR);

    // Attach event handlers
    Injector._attachHandlers(injectedTR, parsedRow, userThresholds);

    return injectedTR;
  };

  /**
   * Build the compact bar HTML
   */
  Injector._buildBarHTML = function (row, analysis, thresholds) {
    var currentPct = analysis.currentPct;
    var ta = analysis.thresholdAnalysis;
    var formula = analysis.formula;

    // Subject display
    var subjectName = _esc(row.courseName || row.courseCode);

    // Empty state
    if (row.total === 0) {
      return '<div class="amrita-bar">' +
        '<div class="amrita-empty">📚 No classes recorded yet for (' + subjectName + ')</div>' +
        '</div>';
    }

    var pctDisplay = currentPct !== null ? currentPct.toFixed(1) : 'N/A';
    var effective = window.AmritaExt.Engine.getEffective(row.present, row.dutyLeave, formula);

    // Default to first threshold
    var defaultT = ta[0] || { threshold: 75, canMiss: 0, needToAttend: 0, status: 'CRITICAL' };
    var dotClass = defaultT.status.toLowerCase();

    // Build threshold <option> list
    var options = '';
    for (var i = 0; i < ta.length; i++) {
      options += '<option value="' + i + '">' + ta[i].threshold + '%</option>';
    }

    // Message for default threshold
    var msgHTML = Injector._buildMsgHTML(defaultT);

    // GitHub Link HTML
    var githubHTML = '<a href="https://github.com/chiru1122006/" target="_blank" rel="noopener noreferrer" class="amrita-github-link">' +
      '<svg class="amrita-github-icon" viewBox="0 0 24 24" width="13" height="13"><path fill="currentColor" d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>' +
      '<span class="amrita-github-text">visit my github</span>' +
      '</a>';

    // ---- MAIN BAR ----
    var html = '<div class="amrita-bar">' +

      // Single row
      '<div class="amrita-bar-main">' +

        // Status dot
        '<span class="amrita-dot ' + dotClass + '"></span>' +

        // Percentage
        '<span class="amrita-pct">' + pctDisplay + '%' +
          '<span class="amrita-fraction">(' + effective + '/' + row.total + ')</span>' +
        '</span>' +

        '<span class="amrita-divider"></span>' +

        // Threshold dropdown
        '<div class="amrita-select-wrap">' +
          '<select class="amrita-select amrita-thresh-select">' + options + '</select>' +
          '<span class="amrita-select-arrow">▼</span>' +
        '</div>' +

        // Message + Subject name in brackets
        '<span class="amrita-msg-area">' +
          '<span class="amrita-msg amrita-msg-text">' + msgHTML + '</span>' +
          '<span class="amrita-subject-bracket">( ' + subjectName + ' )</span>' +
        '</span>' +

        // GitHub link right before Details button
        githubHTML +

        // Details toggle
        '<button class="amrita-details-btn" type="button">' +
          '<span class="amrita-details-label">Details</span>' +
          '<span class="amrita-details-arrow">▼</span>' +
        '</button>' +

      '</div>' +

      // ---- EXPANDABLE PANEL ----
      '<div class="amrita-panel">' +
        '<div class="amrita-panel-inner">' +

          // Warnings
          Injector._buildWarnings(row, analysis) +

          // All thresholds summary
          '<div class="amrita-wif-title">TARGET SUMMARY</div>' +
          '<div class="amrita-thresh-grid">' +
            Injector._buildThreshGrid(ta) +
          '</div>' +

          // What-if grid
          '<div class="amrita-wif-grid">' +

            // Miss column
            '<div class="amrita-wif-col">' +
              '<div class="amrita-wif-title">IF YOU MISS…</div>' +
              Injector._buildWifRows(analysis.missScenarios, 'miss') +
            '</div>' +

            // Attend column
            '<div class="amrita-wif-col">' +
              '<div class="amrita-wif-title">IF YOU ATTEND…</div>' +
              Injector._buildWifRows(analysis.attendScenarios, 'attend') +
            '</div>' +

          '</div>' +

          // Footer stats
          '<div class="amrita-stats">' +
            '<span class="amrita-stat">Present: ' + row.present + '</span>' +
            '<span class="amrita-stat">Duty Leave: ' + row.dutyLeave + '</span>' +
            '<span class="amrita-stat">Absent: ' + row.absent + '</span>' +
            '<span class="amrita-stat">Medical: ' + row.medical + '</span>' +
            '<span class="amrita-stat">Total Classes: ' + row.total + '</span>' +
            '<span class="amrita-disclaimer-bar">Calculator only — not official permission</span>' +
          '</div>' +

        '</div>' +
      '</div>' +

    '</div>';

    return html;
  };

  /**
   * Build the threshold message text
   */
  Injector._buildMsgHTML = function (t) {
    if (t.status === 'CRITICAL') {
      return '<span class="amrita-msg-critical">Need <span class="amrita-msg-number">' +
        t.needToAttend + '</span> more class' + (t.needToAttend > 1 ? 'es' : '') + ' to reach ' + t.threshold + '%</span>';
    }
    if (t.canMiss === 0) {
      return 'At the edge — don\'t miss any class to stay above ' + t.threshold + '%';
    }
    return 'Can miss <span class="amrita-msg-number">' + t.canMiss +
      '</span> class' + (t.canMiss > 1 ? 'es' : '') + ' and stay above ' + t.threshold + '%';
  };

  /**
   * Build all-thresholds grid items
   */
  Injector._buildThreshGrid = function (ta) {
    var html = '';
    for (var i = 0; i < ta.length; i++) {
      var t = ta[i];
      var cls = t.status.toLowerCase();
      var val = '';
      if (t.status === 'CRITICAL') {
        val = 'Need ' + t.needToAttend;
      } else if (t.canMiss === 0) {
        val = 'On Edge';
      } else {
        val = 'Can Miss ' + t.canMiss;
      }
      html += '<div class="amrita-thresh-item">' +
        '<span class="amrita-thresh-label">' + t.threshold + '% Target</span>' +
        '<span class="amrita-thresh-val ' + cls + '">' + val + '</span>' +
        '</div>';
    }
    return html;
  };

  /**
   * Build what-if rows
   */
  Injector._buildWifRows = function (scenarios, type) {
    var html = '';
    for (var i = 0; i < scenarios.length; i++) {
      var s = scenarios[i];
      var pct = s.pct !== null ? s.pct.toFixed(1) + '%' : 'N/A';
      var valClass = '';
      if (type === 'miss' && s.pct !== null && s.pct < 75) {
        valClass = ' danger';
      } else if (type === 'attend') {
        valClass = ' good';
      }
      var label = type === 'miss'
        ? 'Miss ' + s.n + ' class' + (s.n > 1 ? 'es' : '')
        : 'Attend ' + s.n + ' class' + (s.n > 1 ? 'es' : '');
      html += '<div class="amrita-wif-row">' +
        '<span class="amrita-wif-label">' + label + '</span>' +
        '<span class="amrita-wif-value' + valClass + '">' + pct + '</span>' +
        '</div>';
    }
    return html;
  };

  /**
   * Build warnings HTML
   */
  Injector._buildWarnings = function (row, analysis) {
    var html = '';
    if (!analysis.dataValid) {
      html += '<div class="amrita-inline-warn">⚠ Note: Present + Duty Leave + Absent ≠ Total. Portal may contain special entries.</div>';
    }
    if (!analysis.portalMatch) {
      html += '<div class="amrita-inline-warn">ℹ Note: Using portal percentage directly.</div>';
    }
    return html;
  };

  /**
   * Attach dropdown change + details toggle handlers
   */
  Injector._attachHandlers = function (tr, parsedRow, thresholds) {
    var Engine = window.AmritaExt.Engine;
    var analysis = Engine.analyzeRow(parsedRow, thresholds);

    // Details toggle
    var detailsBtn = tr.querySelector('.amrita-details-btn');
    var panel = tr.querySelector('.amrita-panel');
    if (detailsBtn && panel) {
      detailsBtn.addEventListener('click', function () {
        var isOpen = panel.classList.contains('open');
        panel.classList.toggle('open');
        detailsBtn.classList.toggle('open');
        detailsBtn.querySelector('.amrita-details-label').textContent =
          isOpen ? 'Details' : 'Close';
      });
    }

    // Threshold dropdown
    var select = tr.querySelector('.amrita-thresh-select');
    var msgEl = tr.querySelector('.amrita-msg-text');
    var dot = tr.querySelector('.amrita-dot');
    if (select && msgEl && dot) {
      select.addEventListener('change', function () {
        var idx = parseInt(select.value);
        var t = analysis.thresholdAnalysis[idx];
        if (!t) return;

        // Update message
        msgEl.innerHTML = Injector._buildMsgHTML(t);

        // Update dot color
        dot.className = 'amrita-dot ' + t.status.toLowerCase();
      });
    }
  };

  /**
   * HTML-escape utility
   */
  function _esc(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Expose globally
  window.AmritaExt = window.AmritaExt || {};
  window.AmritaExt.Injector = Injector;
})();
