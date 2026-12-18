/*
 * Calculation helpers for missed-call estimates.
 * Standalone browser and CommonJS utilities.
 */
(function (root) {
  "use strict";

  var WEEKS_PER_MONTH = 4.33;
  var MONTHS_PER_YEAR = 12;

  function toNumber(value, fallback) {
    var number = Number(value);
    return Number.isFinite(number) ? number : (fallback == null ? 0 : fallback);
  }

  function clamp(value, minimum, maximum) {
    return Math.min(Math.max(value, minimum), maximum);
  }

  function roundTo(value, decimalPlaces) {
    var factor = Math.pow(10, Math.max(0, decimalPlaces || 0));
    return Math.round((toNumber(value) + Number.EPSILON) * factor) / factor;
  }

  function percentage(value) {
    return clamp(toNumber(value), 0, 100);
  }

  function estimateMissedCalls(callsPerWeek, missedPercentage) {
    return Math.max(0, toNumber(callsPerWeek)) * WEEKS_PER_MONTH *
      (percentage(missedPercentage) / 100);
  }

  function estimateLostJobs(missedCalls, hirePercentage) {
    return Math.max(0, toNumber(missedCalls)) *
      (percentage(hirePercentage) / 100);
  }

  function estimateAnnualRevenue(lostJobsPerMonth, averageJobValue) {
    return Math.max(0, toNumber(lostJobsPerMonth)) *
      Math.max(0, toNumber(averageJobValue)) * MONTHS_PER_YEAR;
  }

  function estimateMonthlyRevenue(lostJobsPerMonth, averageJobValue) {
    return Math.max(0, toNumber(lostJobsPerMonth)) *
      Math.max(0, toNumber(averageJobValue));
  }

  function calculateEstimate(input) {
    var data = input || {};
    var callsPerWeek = Math.max(0, toNumber(data.callsPerWeek));
    var missedRate = percentage(data.missedPercentage);
    var bookingRate = percentage(data.hirePercentage);
    var averageJobValue = Math.max(0, toNumber(data.averageJobValue));
    var missedCalls = estimateMissedCalls(callsPerWeek, missedRate);
    var lostJobs = estimateLostJobs(missedCalls, bookingRate);
    var monthlyRevenue = estimateMonthlyRevenue(lostJobs, averageJobValue);

    return {
      callsPerWeek: callsPerWeek,
      missedCallsPerMonth: roundTo(missedCalls, 2),
      estimatedLostJobsPerMonth: roundTo(lostJobs, 2),
      estimatedMonthlyRevenue: roundTo(monthlyRevenue, 2),
      estimatedAnnualRevenue: roundTo(monthlyRevenue * MONTHS_PER_YEAR, 2)
    };
  }

  function compareScenarios(baseInput, scenarios) {
    var base = calculateEstimate(baseInput);
    return (Array.isArray(scenarios) ? scenarios : []).map(function (scenario) {
      var result = calculateEstimate(Object.assign({}, baseInput || {}, scenario || {}));
      return {
        name: String((scenario && scenario.name) || "Scenario"),
        monthlyRevenue: result.estimatedMonthlyRevenue,
        annualRevenue: result.estimatedAnnualRevenue,
        differenceFromBase: roundTo(
          result.estimatedAnnualRevenue - base.estimatedAnnualRevenue, 2
        )
      };
    });
  }

  function formatCurrency(value, currency, locale) {
    try {
      return new Intl.NumberFormat(locale || "en-US", {
        style: "currency",
        currency: currency || "USD",
        maximumFractionDigits: 0
      }).format(toNumber(value));
    } catch (error) {
      return String(roundTo(value, 0));
    }
  }

  function formatNumber(value, decimalPlaces) {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: decimalPlaces == null ? 1 : decimalPlaces
    }).format(toNumber(value));
  }

  function describeInputs(input) {
    var data = input || {};
    return {
      callsPerWeek: Math.max(0, toNumber(data.callsPerWeek)),
      missedPercentage: percentage(data.missedPercentage),
      hirePercentage: percentage(data.hirePercentage),
      averageJobValue: Math.max(0, toNumber(data.averageJobValue))
    };
  }

  function isPlausibleInput(input) {
    var data = input || {};
    return toNumber(data.callsPerWeek, -1) >= 0 &&
      toNumber(data.averageJobValue, -1) >= 0 &&
      toNumber(data.missedPercentage, -1) >= 0 &&
      toNumber(data.missedPercentage, 101) <= 100 &&
      toNumber(data.hirePercentage, -1) >= 0 &&
      toNumber(data.hirePercentage, 101) <= 100;
  }

  var helpers = {
    WEEKS_PER_MONTH: WEEKS_PER_MONTH,
    MONTHS_PER_YEAR: MONTHS_PER_YEAR,
    toNumber: toNumber,
    clamp: clamp,
    roundTo: roundTo,
    percentage: percentage,
    estimateMissedCalls: estimateMissedCalls,
    estimateLostJobs: estimateLostJobs,
    estimateAnnualRevenue: estimateAnnualRevenue,
    estimateMonthlyRevenue: estimateMonthlyRevenue,
    calculateEstimate: calculateEstimate,
    compareScenarios: compareScenarios,
    formatCurrency: formatCurrency,
    formatNumber: formatNumber,
    describeInputs: describeInputs,
    isPlausibleInput: isPlausibleInput
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = helpers;
  } else {
    root.MissedCallEstimateUtils = helpers;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
