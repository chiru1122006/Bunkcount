/**
 * Amrita Attendance Intelligence — Attendance Calculation Engine
 * Pure math functions. No DOM access.
 */
(function () {
  'use strict';

  const Engine = {};

  /**
   * Auto-detect whether portal counts Duty Leave as present for this row.
   * Compares (P+DL)/T vs P/T against the portal's displayed percentage.
   */
  Engine.detectFormula = function (present, dutyLeave, total, portalPct) {
    if (total === 0) return 'unknown';
    const withDL = ((present + dutyLeave) / total) * 100;
    const withoutDL = (present / total) * 100;
    if (Math.abs(withDL - portalPct) < 0.5) return 'with_duty_leave';
    if (Math.abs(withoutDL - portalPct) < 0.5) return 'without_duty_leave';
    return 'unknown'; // show warning, fall back to portal %
  };

  /**
   * Core formula: effective attendance / total
   */
  Engine.calcPercentage = function (present, dutyLeave, total, formula) {
    if (total === 0) return null;
    if (formula === 'without_duty_leave') {
      return (present / total) * 100;
    }
    // Default: count DL
    return ((present + dutyLeave) / total) * 100;
  };

  /**
   * Get the effective count (present + dutyLeave or just present)
   */
  Engine.getEffective = function (present, dutyLeave, formula) {
    if (formula === 'without_duty_leave') return present;
    return present + dutyLeave;
  };

  /**
   * Max classes student can miss and still stay AT OR ABOVE threshold
   * Formula: floor((effective / threshold) * 100 - total)
   */
  Engine.maxCanMiss = function (present, dutyLeave, total, threshold, formula) {
    if (total === 0) return 0;
    const effective = Engine.getEffective(present, dutyLeave, formula);
    const result = Math.floor((effective * 100 / threshold) - total);
    return Math.max(0, result);
  };

  /**
   * How many consecutive classes must be attended to reach threshold
   * Brute-force: try attending n classes until threshold is met
   */
  Engine.classesNeededToReach = function (present, dutyLeave, total, threshold, formula) {
    const effective = Engine.getEffective(present, dutyLeave, formula);
    let p = effective;
    let t = total;
    if (t > 0 && (p / t) * 100 >= threshold) return 0;
    for (let n = 1; n <= 500; n++) {
      if (((p + n) / (t + n)) * 100 >= threshold) return n;
    }
    return null; // unreachable in practice
  };

  /**
   * What-if: if student misses `n` future classes → new percentage
   */
  Engine.whatIfMiss = function (present, dutyLeave, total, missN, formula) {
    const newTotal = total + missN;
    const effective = Engine.getEffective(present, dutyLeave, formula);
    if (newTotal === 0) return null;
    return (effective / newTotal) * 100;
  };

  /**
   * What-if: if student attends `n` future classes → new percentage
   */
  Engine.whatIfAttend = function (present, dutyLeave, total, attendN, formula) {
    const newTotal = total + attendN;
    const newEffective = Engine.getEffective(present, dutyLeave, formula) + attendN;
    if (newTotal === 0) return null;
    return (newEffective / newTotal) * 100;
  };

  /**
   * Validate: check if Present + DL + Absent + Medical ≈ Total
   * Allow ±1 for rounding
   */
  Engine.validateRow = function (present, dutyLeave, absent, medical, total) {
    const sum = present + dutyLeave + absent + medical;
    return Math.abs(sum - total) <= 1;
  };

  /**
   * Verify portal percentage matches our calculation
   */
  Engine.verifyPortalPct = function (present, dutyLeave, total, portalPct, formula) {
    if (total === 0) return true;
    const calc = Engine.calcPercentage(present, dutyLeave, total, formula);
    return Math.abs(calc - portalPct) < 0.5;
  };

  /**
   * Get status label for a threshold
   */
  Engine.getStatus = function (canMiss, currentPct, threshold) {
    if (currentPct < threshold) return 'CRITICAL';
    if (canMiss === 0) return 'WARNING';
    if (canMiss >= 5) return 'SAFE';
    return 'WARNING';
  };

  /**
   * Full analysis for one course row
   */
  Engine.analyzeRow = function (row, thresholds) {
    const RULES = window.AmritaExt.RULES;
    thresholds = thresholds || RULES.THRESHOLDS;

    const { present, dutyLeave, absent, medical, total, portalPct } = row;

    // Detect which formula the portal uses for this row
    const formula = Engine.detectFormula(present, dutyLeave, total, portalPct);
    const currentPct = formula === 'unknown'
      ? portalPct  // Fall back to portal's own percentage
      : Engine.calcPercentage(present, dutyLeave, total, formula);

    const dataValid = Engine.validateRow(present, dutyLeave, absent, medical, total);
    const portalMatch = formula !== 'unknown';

    const thresholdAnalysis = thresholds.map(function (t) {
      const canMiss = Engine.maxCanMiss(present, dutyLeave, total, t, formula);
      return {
        threshold: t,
        canMiss: canMiss,
        needToAttend: Engine.classesNeededToReach(present, dutyLeave, total, t, formula),
        status: Engine.getStatus(canMiss, currentPct, t)
      };
    });

    // What-if scenarios: miss 1–5, attend 1–5
    var missScenarios = [1, 2, 3, 4, 5].map(function (n) {
      return { n: n, pct: Engine.whatIfMiss(present, dutyLeave, total, n, formula) };
    });

    var attendScenarios = [1, 2, 3, 4, 5].map(function (n) {
      return { n: n, pct: Engine.whatIfAttend(present, dutyLeave, total, n, formula) };
    });

    return {
      currentPct: currentPct,
      formula: formula,
      dataValid: dataValid,
      portalMatch: portalMatch,
      thresholdAnalysis: thresholdAnalysis,
      missScenarios: missScenarios,
      attendScenarios: attendScenarios
    };
  };

  // Expose globally
  window.AmritaExt = window.AmritaExt || {};
  window.AmritaExt.Engine = Engine;
})();
