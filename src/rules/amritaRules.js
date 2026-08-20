/**
 * Amrita Attendance Intelligence — Rules & Constants
 * Official B.Tech 2023 R.12.1 attendance rules
 */
(function () {
  'use strict';

  const AMRITA_RULES = {
    MINIMUM_REQUIRED: 75,          // Official minimum attendance %
    MAX_LEAVE_PERCENT: 20,         // Total authorized leave cap
    DUTY_LEAVE_COUNTS_AS_PRESENT: true,  // Default assumption (auto-detected per row)
    CONDONATION_REQUIRES_APPROVAL: true,
    FA_BELOW_PERCENT: 75,          // Below this → FA grade

    THRESHOLDS: [75, 80, 85, 90], // Default display thresholds

    // Status bands for color coding
    STATUS: {
      SAFE: { min: 5, label: 'Safe', color: '#22c55e' },
      WARNING: { min: 1, label: 'Warning', color: '#f59e0b' },
      CRITICAL: { min: 0, label: 'Critical', color: '#ef4444' }
    }
  };

  // Expose globally
  window.AmritaExt = window.AmritaExt || {};
  window.AmritaExt.RULES = AMRITA_RULES;
})();
