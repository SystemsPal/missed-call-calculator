# Missed Call Cost Calculator

A free, browser-based calculator that estimates how unanswered calls could affect the potential job volume and revenue of a contractor or home service business.

**Use the calculator:** https://systemspal.com/tools/missed-call-calculator

## Features

- Set an estimated number of incoming calls per week.
- Estimate the percentage of calls that go unanswered.
- Estimate the share of missed callers who might have become customers.
- Enter an average job value.
- See estimated missed calls and potentially lost jobs per month.
- See an estimate of potential annual revenue associated with those jobs.
- Adjust the inputs and see the results update immediately.

## How to use

1. Open the [Missed Call Cost Calculator](https://systemspal.com/tools/missed-call-calculator).
2. Set the average number of calls received per week.
3. Set the estimated percentage of calls missed.
4. Set the estimated percentage of missed callers who would have hired the business.
5. Enter the average value of a job.
6. Review the monthly estimates and the annual revenue estimate.
7. Adjust the inputs to compare different scenarios.

Use figures that reflect the business as closely as possible. The results are estimates, not a forecast or a guarantee of revenue.

## Run locally

This project is a standalone static web page with no external dependencies, package manager, build step, or server-side component required.

1. Clone or download this repository.
2. Open `index.html` in a modern web browser.
3. Adjust the sliders to calculate the estimates.

## How the estimate is calculated

The calculator uses the values entered by the visitor:

- **Estimated missed calls per month:** calls per week × 4.33 × missed-call percentage.
- **Estimated potentially lost jobs per month:** estimated missed calls per month × estimated hire percentage.
- **Estimated annual revenue opportunity:** estimated potentially lost jobs per month × average job value × 12.

The 4.33 multiplier approximates the average number of weeks in a month.

These calculations are simplified estimates. They assume the selected percentages and average job value remain consistent over time. Actual outcomes depend on factors such as caller intent, seasonality, availability, pricing, competition, and whether callers contact another business.

## Project structure

- `index.html` — application markup, styles, calculation logic, and interactive controls.
- `LICENSE` — MIT License.

## Limitations

- The result is an illustrative estimate based on user-provided assumptions.
- It does not measure a business's actual call history or conversion rate.
- It does not account for profit margins, operating costs, repeat customers, or other sources of revenue.
- A missed call does not necessarily represent a lost customer or job.

## License

This project is released under the [MIT License](LICENSE).

## About

Built by [SystemsPal](https://systemspal.com), a software company providing AI software for contractors and home service businesses.
