/**
 * Amrita Attendance Intelligence — DOM Parser
 * Parse the attendance table by header names, never by column index.
 * Handles the portal's unusual structure (all cells are <th>, no <tbody>).
 *
 * PORTAL STRUCTURE (confirmed from live HTML):
 *   <table>
 *     <thead>
 *       <tr><th>Sl No</th><th>Class Name</th>...<th>Medical</th></tr>  ← header row
 *       <tr><th>1</th><th>B.Tech..2024.R.ECE.2.23ECE285</th>...</tr>  ← data row (uses <th>!)
 *       <tr><th>2</th>...</tr>                                         ← data row
 *       ...
 *     </thead>
 *   </table>
 *
 * Key quirks:
 *   1. Data cells use <th>, not <td>
 *   2. ALL rows live inside <thead>, there is no <tbody>
 *   3. Course cell: "23ECE285<br>Machine Learning Laboratory" (split by <br>)
 *   4. Faculty cell: multiple names separated by <br>
 */
(function () {
  'use strict';

  var Parser = {};

  /**
   * Find the attendance table on the Amrita portal page.
   * Try the table with id first, then fall back to generic selectors.
   */
  Parser.findAttendanceTable = function () {
    // The portal gives the attendance table id="home_tab"
    var byId = document.getElementById('home_tab');
    if (byId && Parser._isAttendanceTable(byId)) return byId;

    // Fallback: search all tables
    var selectors = [
      'table.table',
      'table',
      '[class*="attendance"] table',
    ];
    for (var s = 0; s < selectors.length; s++) {
      var tables = document.querySelectorAll(selectors[s]);
      for (var t = 0; t < tables.length; t++) {
        if (Parser._isAttendanceTable(tables[t])) return tables[t];
      }
    }
    return null;
  };

  /**
   * Identify the attendance table by checking header text
   */
  Parser._isAttendanceTable = function (table) {
    var headerText = table.innerText.toLowerCase();
    return (
      headerText.includes('present') &&
      headerText.includes('absent') &&
      headerText.includes('total') &&
      (headerText.includes('duty leave') || headerText.includes('percentage'))
    );
  };

  /**
   * Map header labels to column indices dynamically.
   * The first <tr> is always treated as the header.
   */
  Parser.getColumnMap = function (table) {
    var headerRow = table.querySelector('thead tr') || table.querySelector('tr:first-child');
    if (!headerRow) return null;

    // Portal uses <th> for both header and data — this already handles both
    var headers = Array.from(headerRow.querySelectorAll('th, td'));
    var map = {};

    var LABEL_MAP = {
      'sl': 'slNo',
      'class name': 'className',
      'course': 'course',
      'faculty': 'faculty',
      'total': 'total',
      'present': 'present',
      'duty leave': 'dutyLeave',
      'absent': 'absent',
      'percentage': 'percentage',
      'medical': 'medical'
    };

    var labels = Object.keys(LABEL_MAP);
    headers.forEach(function (th, i) {
      var text = th.innerText.trim().toLowerCase();
      for (var l = 0; l < labels.length; l++) {
        if (text.includes(labels[l])) {
          map[LABEL_MAP[labels[l]]] = i;
          break;
        }
      }
    });

    // Verify we found the essential columns
    if (map.total === undefined || map.present === undefined) {
      console.warn('[Amrita Ext] Could not find essential columns (Total/Present) in table headers.');
      return null;
    }

    return map;
  };

  /**
   * Parse all data rows from the table.
   *
   * CRITICAL: The portal puts ALL rows (header + data) inside <thead> using <th>.
   * There is NO <tbody>. Data cells are <th>, not <td>.
   */
  Parser.parseAttendanceRows = function (table) {
    var colMap = Parser.getColumnMap(table);
    if (!colMap) return [];

    // Get all rows except the very first one (which is the header)
    var allRows = Array.from(table.querySelectorAll('tr'));
    var results = [];

    // Skip the first row (header row)
    for (var r = 1; r < allRows.length; r++) {
      var row = allRows[r];

      // Skip rows that are our own injected cards
      if (row.classList.contains('amrita-ext-card-row')) continue;

      // Portal uses <th> for data cells, NOT <td>. Query both to be safe.
      var cells = Array.from(row.querySelectorAll('th, td'));
      if (cells.length < 5) continue; // skip malformed rows

      try {
        // Course cell contains code and name separated by <br> → innerText gives \n
        var courseCell = colMap.course !== undefined ? cells[colMap.course] : null;
        var courseLines = courseCell
          ? courseCell.innerText.trim().split('\n').map(function (s) { return s.trim(); }).filter(Boolean)
          : [];
        var courseCode = courseLines[0] || '';
        var courseName = courseLines[1] || '';

        // Parse numeric values — portal uses <th> cells
        var total = Parser._parseInt(cells, colMap.total);
        var present = Parser._parseInt(cells, colMap.present);
        var dutyLeave = colMap.dutyLeave !== undefined ? Parser._parseInt(cells, colMap.dutyLeave) : 0;
        var absent = Parser._parseInt(cells, colMap.absent);
        var medical = colMap.medical !== undefined ? Parser._parseInt(cells, colMap.medical) : 0;
        var portalPct = Parser._parseFloat(cells, colMap.percentage);

        // Faculty cell: multiple names separated by <br>
        var faculty = '';
        if (colMap.faculty !== undefined && cells[colMap.faculty]) {
          faculty = cells[colMap.faculty].innerText.trim().replace(/\n/g, ', ');
        }

        // Class name
        var className = '';
        if (colMap.className !== undefined && cells[colMap.className]) {
          className = cells[colMap.className].innerText.trim();
        }

        // Skip truly empty rows (no course code AND no data)
        if (total === 0 && present === 0 && courseCode === '') continue;

        results.push({
          row: row,            // reference to TR element for injection
          slNo: results.length + 1,
          className: className,
          courseCode: courseCode,
          courseName: courseName,
          faculty: faculty,
          total: total,
          present: present,
          dutyLeave: dutyLeave,
          absent: absent,
          medical: medical,
          portalPct: portalPct
        });
      } catch (e) {
        console.warn('[Amrita Ext] Failed to parse row:', e);
      }
    }

    return results;
  };

  /**
   * Safely parse an integer from a cell
   */
  Parser._parseInt = function (cells, colIndex) {
    if (colIndex === undefined || !cells[colIndex]) return 0;
    return parseInt(cells[colIndex].innerText.trim(), 10) || 0;
  };

  /**
   * Safely parse a float from a cell
   */
  Parser._parseFloat = function (cells, colIndex) {
    if (colIndex === undefined || !cells[colIndex]) return 0;
    return parseFloat(cells[colIndex].innerText.trim()) || 0;
  };

  // Expose globally
  window.AmritaExt = window.AmritaExt || {};
  window.AmritaExt.Parser = Parser;
})();
