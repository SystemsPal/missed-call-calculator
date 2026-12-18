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


/* Additional estimate, scenario, validation, and formatting helpers. */
function numeric(value, fallback) { var n = Number(value); return Number.isFinite(n) ? n : (fallback == null ? 0 : fallback); }
function clampPercent(value) { return Math.min(100, Math.max(0, numeric(value))); }
function nonNegative(value) { return Math.max(0, numeric(value)); }
function roundValue(value, places) { var factor = Math.pow(10, Math.max(0, Number(places) || 0)); return Math.round((numeric(value) + Number.EPSILON) * factor) / factor; }
function monthlyCalls(callsPerWeek) { return nonNegative(callsPerWeek) * 4.33; }
function missedCallsPerMonth(callsPerWeek, missedRate) { return monthlyCalls(callsPerWeek) * clampPercent(missedRate) / 100; }
function bookedJobsPerMonth(missedCalls, bookingRate) { return nonNegative(missedCalls) * clampPercent(bookingRate) / 100; }
function monthlyRevenue(jobs, averageValue) { return nonNegative(jobs) * nonNegative(averageValue); }
function annualRevenue(jobs, averageValue) { return monthlyRevenue(jobs, averageValue) * 12; }
function weeklyRevenue(jobsPerMonth, averageValue) { return monthlyRevenue(jobsPerMonth, averageValue) * 12 / 52; }
function dailyRevenue(jobsPerMonth, averageValue) { return annualRevenue(jobsPerMonth, averageValue) / 365; }
function calculateFullEstimate(input) {
  var x = input || {}, missed = missedCallsPerMonth(x.callsPerWeek, x.missedPercentage);
  var jobs = bookedJobsPerMonth(missed, x.hirePercentage), monthly = monthlyRevenue(jobs, x.averageJobValue);
  return { callsPerMonth: roundValue(monthlyCalls(x.callsPerWeek),2), missedCalls: roundValue(missed,2),
    lostJobs: roundValue(jobs,2), monthlyRevenue: roundValue(monthly,2), annualRevenue: roundValue(monthly*12,2) };
}
function calculateWithRecovery(input, recoveryRate) {
  var base = calculateFullEstimate(input), recovered = base.lostJobs * clampPercent(recoveryRate) / 100;
  var value = recovered * nonNegative(input && input.averageJobValue);
  return { recoveredJobs: roundValue(recovered,2), recoveredMonthlyRevenue: roundValue(value,2), recoveredAnnualRevenue: roundValue(value*12,2) };
}
function calculateScenario(input, overrides) { return calculateFullEstimate(Object.assign({}, input || {}, overrides || {})); }
function compareEstimateScenarios(input, scenarios) {
  var base = calculateFullEstimate(input), baseValue = base.annualRevenue;
  return (Array.isArray(scenarios) ? scenarios : []).map(function (scenario) {
    var result = calculateScenario(input, scenario);
    return { name: String(scenario.name || "Scenario"), estimate: result, difference: roundValue(result.annualRevenue-baseValue,2) };
  });
}
function scenarioRange(input, field, values) {
  return (Array.isArray(values) ? values : []).map(function (value) {
    var override = {}; override[field] = value; return { value: value, estimate: calculateScenario(input, override) };
  });
}
function sensitivityByMissRate(input, rates) { return scenarioRange(input, "missedPercentage", rates); }
function sensitivityByBookingRate(input, rates) { return scenarioRange(input, "hirePercentage", rates); }
function sensitivityByJobValue(input, values) { return scenarioRange(input, "averageJobValue", values); }
function sensitivityByCallVolume(input, values) { return scenarioRange(input, "callsPerWeek", values); }
function validateEstimateInput(input) {
  var x = input || {}, errors = [];
  if (numeric(x.callsPerWeek,-1) < 0) errors.push("callsPerWeek");
  if (numeric(x.averageJobValue,-1) < 0) errors.push("averageJobValue");
  if (numeric(x.missedPercentage,-1) < 0 || numeric(x.missedPercentage,101) > 100) errors.push("missedPercentage");
  if (numeric(x.hirePercentage,-1) < 0 || numeric(x.hirePercentage,101) > 100) errors.push("hirePercentage");
  return { valid: errors.length === 0, errors: errors };
}
function normalizeEstimateInput(input) {
  var x = input || {};
  return { callsPerWeek: nonNegative(x.callsPerWeek), missedPercentage: clampPercent(x.missedPercentage),
    hirePercentage: clampPercent(x.hirePercentage), averageJobValue: nonNegative(x.averageJobValue) };
}
function estimateInputDefaults() { return { callsPerWeek: 0, missedPercentage: 0, hirePercentage: 0, averageJobValue: 0 }; }
function estimateInputIsEmpty(input) {
  var x = normalizeEstimateInput(input);
  return !x.callsPerWeek && !x.missedPercentage && !x.hirePercentage && !x.averageJobValue;
}
function estimateInputHasActivity(input) { return nonNegative(input && input.callsPerWeek) > 0; }
function getEstimateAssumptions(input) {
  var x = normalizeEstimateInput(input);
  return { weeksPerMonth: 4.33, monthsPerYear: 12, callsPerWeek: x.callsPerWeek,
    missedCallRate: x.missedPercentage, bookingRate: x.hirePercentage, averageJobValue: x.averageJobValue };
}
function formatMoney(value, currency, locale) {
  try { return new Intl.NumberFormat(locale || "en-US", { style: "currency", currency: currency || "USD", maximumFractionDigits: 0 }).format(numeric(value)); }
  catch (error) { return String(roundValue(value,0)); }
}
function formatMoneyPrecise(value, currency, locale) {
  try { return new Intl.NumberFormat(locale || "en-US", { style: "currency", currency: currency || "USD", maximumFractionDigits: 2 }).format(numeric(value)); }
  catch (error) { return String(roundValue(value,2)); }
}
function formatPercent(value, places) { return roundValue(value, places == null ? 1 : places) + "%"; }
function formatEstimateNumber(value, places) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: places == null ? 1 : places }).format(numeric(value));
}
function formatCompactMoney(value, currency) {
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD", notation: "compact", maximumFractionDigits: 1 }).format(numeric(value)); }
  catch (error) { return formatMoney(value,currency); }
}
function getRevenueBand(value) {
  var n = nonNegative(value);
  if (n < 1000) return "under-1k";
  if (n < 5000) return "1k-5k";
  if (n < 10000) return "5k-10k";
  if (n < 25000) return "10k-25k";
  if (n < 50000) return "25k-50k";
  return "50k-plus";
}
function getEstimateSummary(input) {
  var result = calculateFullEstimate(input);
  return { headline: formatMoney(result.annualRevenue), monthly: formatMoney(result.monthlyRevenue),
    missedCalls: formatEstimateNumber(result.missedCalls), lostJobs: formatEstimateNumber(result.lostJobs) };
}
function getEstimateBreakdown(input) {
  var x = normalizeEstimateInput(input), result = calculateFullEstimate(x);
  return [
    { label: "Calls per week", value: x.callsPerWeek },
    { label: "Estimated calls per month", value: result.callsPerMonth },
    { label: "Missed call rate", value: x.missedPercentage },
    { label: "Missed calls per month", value: result.missedCalls },
    { label: "Booking rate", value: x.hirePercentage },
    { label: "Potential lost jobs per month", value: result.lostJobs },
    { label: "Average job value", value: x.averageJobValue },
    { label: "Estimated annual revenue", value: result.annualRevenue }
  ];
}
function calculateMissedCallCost(input) { return calculateFullEstimate(input).annualRevenue; }
function calculateMissedCallCount(input) { return calculateFullEstimate(input).missedCalls; }
function calculatePotentialJobs(input) { return calculateFullEstimate(input).lostJobs; }
function calculateMonthlyLoss(input) { return calculateFullEstimate(input).monthlyRevenue; }
function calculateAnnualLoss(input) { return calculateFullEstimate(input).annualRevenue; }
function estimateValuePerMissedCall(input) {
  var x = normalizeEstimateInput(input); return x.hirePercentage/100*x.averageJobValue;
}
function estimateValuePerWeeklyCall(input) {
  var x = normalizeEstimateInput(input); return 4.33*x.missedPercentage/100*x.hirePercentage/100*x.averageJobValue*12;
}
function calculateRecoveryValue(input, recoveredCalls) {
  var x = normalizeEstimateInput(input), rate = x.hirePercentage/100*x.averageJobValue;
  return nonNegative(recoveredCalls)*rate;
}
function estimateRecoveredJobs(input, recoveryRate) {
  var x = normalizeEstimateInput(input), base = calculateFullEstimate(x);
  return base.lostJobs*clampPercent(recoveryRate)/100;
}
function estimateRecoveredRevenue(input, recoveryRate) {
  var x = normalizeEstimateInput(input), jobs = estimateRecoveredJobs(x,recoveryRate);
  return annualRevenue(jobs,x.averageJobValue);
}
function calculateDifference(first, second) { return numeric(second)-numeric(first); }
function calculatePercentageChange(first, second) {
  var a = numeric(first); return a === 0 ? (numeric(second) === 0 ? 0 : null) : (numeric(second)-a)/Math.abs(a)*100;
}
function calculateShare(part, total) { return total ? numeric(part)/numeric(total)*100 : 0; }
function weightedAverage(values, weights) {
  var list = Array.isArray(values) ? values : [], w = Array.isArray(weights) ? weights : [];
  var numerator = 0, denominator = 0;
  list.forEach(function (value,index) { var weight = nonNegative(w[index]); numerator += numeric(value)*weight; denominator += weight; });
  return denominator ? numerator/denominator : 0;
}
function median(values) {
  var list = (Array.isArray(values) ? values : []).map(Number).filter(Number.isFinite).sort(function(a,b){return a-b;});
  if (!list.length) return 0; var middle = Math.floor(list.length/2);
  return list.length%2 ? list[middle] : (list[middle-1]+list[middle])/2;
}
function percentile(values, percentileValue) {
  var list = (Array.isArray(values) ? values : []).map(Number).filter(Number.isFinite).sort(function(a,b){return a-b;});
  if (!list.length) return 0; var position = clampPercent(percentileValue)/100*(list.length-1);
  var lower = Math.floor(position), upper = Math.ceil(position);
  return list[lower] + (list[upper]-list[lower])*(position-lower);
}
function sumNumbers(values) { return (Array.isArray(values) ? values : []).reduce(function(total,value){return total+numeric(value);},0); }
function averageNumbers(values) { var list = Array.isArray(values) ? values : []; return list.length ? sumNumbers(list)/list.length : 0; }
function minNumber(values) { var list = (Array.isArray(values) ? values : []).map(Number).filter(Number.isFinite); return list.length ? Math.min.apply(Math,list) : null; }
function maxNumber(values) { var list = (Array.isArray(values) ? values : []).map(Number).filter(Number.isFinite); return list.length ? Math.max.apply(Math,list) : null; }
function rangeNumbers(start, end, step) {
  var a = numeric(start), b = numeric(end), increment = Math.abs(numeric(step,1)) || 1, out = [];
  for (var value=a; value<=b && out.length<1000; value+=increment) out.push(roundValue(value,4)); return out;
}
function buildEstimateTable(input, field, values) {
  return scenarioRange(input,field,values).map(function(row){
    return { inputValue: row.value, monthlyRevenue: row.estimate.monthlyRevenue, annualRevenue: row.estimate.annualRevenue };
  });
}
function buildComparisonTable(input, scenarios) {
  return compareEstimateScenarios(input,scenarios).map(function(row){
    return { scenario: row.name, annualRevenue: row.estimate.annualRevenue, difference: row.difference };
  });
}
function sortScenariosByRevenue(scenarios) {
  return (Array.isArray(scenarios)?scenarios:[]).slice().sort(function(a,b){
    return calculateFullEstimate(b).annualRevenue-calculateFullEstimate(a).annualRevenue;
  });
}
function findBestScenario(input, scenarios) {
  var list = compareEstimateScenarios(input,scenarios); list.sort(function(a,b){return b.estimate.annualRevenue-a.estimate.annualRevenue;});
  return list.length ? list[0] : null;
}
function findWorstScenario(input, scenarios) {
  var list = compareEstimateScenarios(input,scenarios); list.sort(function(a,b){return a.estimate.annualRevenue-b.estimate.annualRevenue;});
  return list.length ? list[0] : null;
}
function cloneEstimateInput(input) { return Object.assign({}, normalizeEstimateInput(input)); }
function mergeEstimateInput(input, overrides) { return normalizeEstimateInput(Object.assign({},input||{},overrides||{})); }
function estimateInputToQuery(input) {
  var x = normalizeEstimateInput(input), params = new URLSearchParams();
  Object.keys(x).forEach(function(key){params.set(key,String(x[key]));}); return params.toString();
}
function estimateInputFromQuery(query) {
  var params = new URLSearchParams(String(query||"").replace(/^\\?/,""));
  return normalizeEstimateInput({ callsPerWeek:params.get("callsPerWeek"), missedPercentage:params.get("missedPercentage"),
    hirePercentage:params.get("hirePercentage"), averageJobValue:params.get("averageJobValue") });
}
function estimateToCsvRow(input) {
  var x = normalizeEstimateInput(input), result = calculateFullEstimate(x);
  return [x.callsPerWeek,x.missedPercentage,x.hirePercentage,x.averageJobValue,result.missedCalls,result.lostJobs,result.monthlyRevenue,result.annualRevenue];
}
function estimateCsvHeaders() {
  return ["Calls per week","Missed call percentage","Booking percentage","Average job value","Missed calls per month","Potential lost jobs per month","Monthly revenue estimate","Annual revenue estimate"];
}
function estimateToCsv(input) {
  return [estimateCsvHeaders(),estimateToCsvRow(input)].map(function(row){
    return row.map(function(value){return '"' + String(value).replace(/"/g,'""') + '"';}).join(",");
  }).join("\\n");
}
function getEstimateWarnings(input) {
  var x = normalizeEstimateInput(input), warnings = [];
  if (x.callsPerWeek > 500) warnings.push("Call volume is unusually high; verify the input.");
  if (x.averageJobValue > 100000) warnings.push("Average job value is unusually high; verify the input.");
  if (x.missedPercentage > 75) warnings.push("Missed-call percentage is high; verify the estimate.");
  if (x.hirePercentage > 75) warnings.push("Booking percentage is high; verify the estimate.");
  return warnings;
}
function getEstimateConfidence(input) {
  var x = normalizeEstimateInput(input), score = 100;
  if (!x.callsPerWeek) score -= 40;
  if (!x.averageJobValue) score -= 30;
  if (!x.missedPercentage) score -= 15;
  if (!x.hirePercentage) score -= 15;
  return Math.max(0,score);
}
function createEstimateReport(input) {
  var normalized = normalizeEstimateInput(input), estimate = calculateFullEstimate(normalized);
  return { inputs: normalized, assumptions: getEstimateAssumptions(normalized), estimate: estimate,
    warnings: getEstimateWarnings(normalized), confidenceScore: getEstimateConfidence(normalized) };
}
function createEstimateSnapshot(input, label) {
  return { label: String(label || "Estimate"), createdAt: null, report: createEstimateReport(input) };
}
function compareSnapshots(first, second) {
  var a = first && first.report ? first.report.estimate : calculateFullEstimate(first);
  var b = second && second.report ? second.report.estimate : calculateFullEstimate(second);
  return { monthlyDifference: roundValue(b.monthlyRevenue-a.monthlyRevenue,2),
    annualDifference: roundValue(b.annualRevenue-a.annualRevenue,2) };
}
function isFiniteNonNegative(value) { return Number.isFinite(Number(value)) && Number(value)>=0; }
function isPercentage(value) { return Number.isFinite(Number(value)) && Number(value)>=0 && Number(value)<=100; }
function isValidEstimateNumber(value) { return value !== "" && value != null && Number.isFinite(Number(value)); }
function normalizeCurrencyCode(value) { var code = String(value || "USD").trim().toUpperCase(); return /^[A-Z]{3}$/.test(code) ? code : "USD"; }
function formatInputLabel(value) { return String(value == null ? "" : value).replace(/([A-Z])/g," $1").replace(/^./,function(c){return c.toUpperCase();}); }
function createScenarioName(overrides, index) {
  var x = overrides || {}; return x.name || "Scenario " + (Number(index)+1);
}
function sortByAnnualRevenue(rows, direction) {
  var multiplier = direction === "asc" ? 1 : -1;
  return (Array.isArray(rows)?rows:[]).slice().sort(function(a,b){
    return multiplier*(numeric(a.annualRevenue)-numeric(b.annualRevenue));
  });
}
function takeTopScenarios(rows, count) { return sortByAnnualRevenue(rows,"desc").slice(0,Math.max(0,Number(count)||0)); }
function takeBottomScenarios(rows, count) { return sortByAnnualRevenue(rows,"asc").slice(0,Math.max(0,Number(count)||0)); }
function calculateBreakEvenCalls(input, targetAnnualRevenue) {
  var x = normalizeEstimateInput(input), valuePerCall = estimateValuePerWeeklyCall(x);
  return valuePerCall > 0 ? nonNegative(targetAnnualRevenue)/valuePerCall : null;
}
function calculateTargetMissRate(input, targetAnnualRevenue) {
  var x = normalizeEstimateInput(input), denominator = monthlyCalls(x.callsPerWeek)*x.hirePercentage/100*x.averageJobValue*12;
  return denominator > 0 ? clampPercent(nonNegative(targetAnnualRevenue)/denominator*100) : null;
}
function calculateTargetBookingRate(input, targetAnnualRevenue) {
  var x = normalizeEstimateInput(input), denominator = monthlyCalls(x.callsPerWeek)*x.missedPercentage/100*x.averageJobValue*12;
  return denominator > 0 ? clampPercent(nonNegative(targetAnnualRevenue)/denominator*100) : null;
}
function estimateAdditionalAnnualRevenue(input, extraCallsPerWeek) {
  var x = normalizeEstimateInput(input); x.callsPerWeek += nonNegative(extraCallsPerWeek);
  return calculateFullEstimate(x).annualRevenue-calculateFullEstimate(input).annualRevenue;
}
function estimateRevenueAtRates(input, missedRate, bookingRate) {
  return calculateScenario(input,{missedPercentage:missedRate,hirePercentage:bookingRate});
}
function buildRateMatrix(input, missedRates, bookingRates) {
  var rows = [];
  (Array.isArray(missedRates)?missedRates:[]).forEach(function(missedRate){
    (Array.isArray(bookingRates)?bookingRates:[]).forEach(function(bookingRate){
      var result = estimateRevenueAtRates(input,missedRate,bookingRate);
      rows.push({ missedPercentage:missedRate, hirePercentage:bookingRate, annualRevenue:result.annualRevenue });
    });
  });
  return rows;
}
function getAverageJobValueBand(value) {
  var n = nonNegative(value);
  if(n<100)return "under-100"; if(n<500)return "100-499"; if(n<1000)return "500-999";
  if(n<5000)return "1000-4999"; if(n<10000)return "5000-9999"; return "10000-plus";
}
function getCallVolumeBand(value) {
  var n=nonNegative(value); if(n<5)return "under-5"; if(n<15)return "5-14"; if(n<30)return "15-29"; if(n<60)return "30-59"; return "60-plus";
}
function getPercentageBand(value) {
  var n=clampPercent(value); if(n<10)return "0-9"; if(n<25)return "10-24"; if(n<50)return "25-49"; if(n<75)return "50-74"; return "75-100";
}
function addEstimateNotes(report, notes) {
  var copy = Object.assign({},report||{}); copy.notes = (Array.isArray(notes)?notes:[]).map(String); return copy;
}
function safeEstimateJson(input) { try { return JSON.stringify(createEstimateReport(input)); } catch(error) { return "{}"; } }
function parseEstimateJson(value) {
  try { var parsed=JSON.parse(value); return normalizeEstimateInput(parsed.inputs || parsed); } catch(error) { return estimateInputDefaults(); }
}
