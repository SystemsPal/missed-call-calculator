/*
 * Calculation helpers for missed-call estimates.
 * These functions are standalone utilities and are not loaded by index.html.
 */

(function (root) {
  "use strict";

  function estimateMissedCalls(callsPerWeek, missedPercentage) {
    return Number(callsPerWeek) * 4.33 * (Number(missedPercentage) / 100);
  }

  function estimateLostJobs(missedCalls, hirePercentage) {
    return Number(missedCalls) * (Number(hirePercentage) / 100);
  }

  function estimateAnnualRevenue(lostJobsPerMonth, averageJobValue) {
    return Number(lostJobsPerMonth) * Number(averageJobValue) * 12;
  }

  var helpers = {
    estimateMissedCalls: estimateMissedCalls,
    estimateLostJobs: estimateLostJobs,
    estimateAnnualRevenue: estimateAnnualRevenue
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = helpers;
  } else {
    root.MissedCallEstimateUtils = helpers;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
