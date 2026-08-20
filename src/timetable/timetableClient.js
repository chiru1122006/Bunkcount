/**
 * Amrita Attendance Intelligence — Timetable Client (Phase 2)
 * Fetches crowdsourced timetable data for "upcoming classes" info.
 * Graceful degradation: extension works fully without this.
 */
(function () {
  'use strict';

  var INDEX_URL = 'https://timetable-registry.amrita.town/index.json';
  var BASE_URL = 'https://timetable-registry.amrita.town';
  var CACHE_KEY = 'amrita_timetable_cache';
  var CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours

  var Timetable = {};

  /**
   * Detect batch year and section from Class Name
   * e.g. "B.Tech..2024.R.ECE.2.23ECE431" → { batch: "2024", branch: "ece", sectionNum: "2" }
   */
  Timetable.detectBatchAndSection = function (classNames) {
    for (var i = 0; i < classNames.length; i++) {
      var match = classNames[i].match(/(\d{4})\.R\.(\w+)\.(\d+)/);
      if (match) {
        return {
          batch: match[1],
          branch: match[2].toLowerCase(),
          sectionNum: match[3]
        };
      }
    }
    return null;
  };

  /**
   * Fetch index and get timetable IDs for the student's section
   */
  Timetable.getTimetableIds = function (batch, branch, sectionNum) {
    return fetch(INDEX_URL)
      .then(function (res) { return res.json(); })
      .then(function (index) {
        var batchData = index.timetables && index.timetables[batch];
        if (!batchData) return [];

        var sectionKeys = Object.keys(batchData).filter(function (k) {
          return k.startsWith(branch + '-');
        });

        var idx = parseInt(sectionNum) - 1;
        var targetKey = sectionKeys[idx] || sectionKeys[0];

        if (!targetKey) return [];
        return { key: targetKey, ids: batchData[targetKey] };
      })
      .catch(function (e) {
        console.warn('[Amrita Ext] Timetable index fetch failed:', e);
        return null;
      });
  };

  /**
   * Fetch specific timetable JSON with 6hr cache
   */
  Timetable.fetchTimetable = function (batch, sectionKey, timetableId) {
    var cacheKey = CACHE_KEY + '_' + batch + '_' + sectionKey + '_' + timetableId;

    return new Promise(function (resolve) {
      chrome.storage.local.get(cacheKey, function (cached) {
        if (cached[cacheKey]) {
          var entry = cached[cacheKey];
          if (Date.now() - entry.timestamp < CACHE_TTL) {
            resolve(entry.data);
            return;
          }
        }

        var url = BASE_URL + '/' + batch + '/' + sectionKey + '/' + timetableId + '.json';
        fetch(url)
          .then(function (res) {
            if (!res.ok) { resolve(null); return; }
            return res.json();
          })
          .then(function (data) {
            if (!data) { resolve(null); return; }
            var obj = {};
            obj[cacheKey] = { data: data, timestamp: Date.now() };
            chrome.storage.local.set(obj);
            resolve(data);
          })
          .catch(function (e) {
            console.warn('[Amrita Ext] Timetable fetch failed:', e);
            resolve(null);
          });
      });
    });
  };

  // Expose globally
  window.AmritaExt = window.AmritaExt || {};
  window.AmritaExt.Timetable = Timetable;
})();
