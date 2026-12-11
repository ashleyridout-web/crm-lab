# CRM Lab

A CRM and lifecycle marketing simulator. You run the email, SMS and retention programme for a fictional brand, make the calls a CRM manager makes, and see what happens to revenue, churn, list health and inbox placement over the following weeks and months.

Try it in your browser at https://ashleyridout-web.github.io/crm-lab/

## Why I built it

I wanted to practise thinking like a CRM manager in a real business, where the job is to drive results and every change has a cost and a side effect. Reading about best practice doesn't teach that. A model where you can switch on every best practice and still lose money does.

## The brands

All three are made up.

- **Rooted.** A supplement subscription at £29 a month.
- **Stride & Co.** A running ecommerce store with a £62 average order.
- **Kinetic.** A physio app at £12.99 a month with a 7-day free trial.

## Two ways to play

**Quick missions** (all three brands). You get a brief and a set of levers: send frequency, discounts, segmentation, personalisation, sunset rules, double opt-in, pop-ups, welcome, abandoned cart or trial onboarding, post-purchase and retention flows, SMS and brand-specific options like pause, loyalty or annual plans. Your team has 12 days of build time, so you can't do everything. The model runs your plan month by month and compares it with doing nothing. It also re-runs your plan 60 times with each change working between 60% and 140% as well as expected, so you can see how likely it is to hit the goal, not just the best case.

**Lifecycle missions** (Rooted, week by week). Closer to the real job. You build and change capture points, lead nurture, welcome, onboarding and win-back sequences, campaigns by engagement tier, save offers and deliverability settings, with a build queue and limited team time. You can run A/B tests, which report confidence properly. Missions include:

| Mission | The brief |
| --- | --- |
| Leads that never buy | Get leads converting to first purchase in 10 weeks |
| Win the quarter | Grow monthly recurring revenue without hurting complaints |
| Year one | A full year: growth, churn and inbox placement targets |
| The turnaround | Inherit a burnt-out programme and fix it without losing revenue |
| Health check | A healthy programme with 3 hidden problems to find from the data |
| Black Friday | Replace last year's 40%-off, five-emails-to-everyone plan with one that doesn't hurt afterwards |
| Prove it with tests | Back every change with an A/B test and make the right call on each |
| Half the team | Fix a promo-heavy setup with 1.5 build days a week instead of 3 |
| The month-one cliff | A third of new subscribers leave in month one. Fix it without killing sign-ups |

An optional **surprise mode** adds events mid-mission. Some are announced (stock problems, a competitor launch, press coverage). Some are silent (a Gmail filtering change, bot sign-ups, a broken flow, failed payments), and you only find them if you're watching the data.

There are no in-game warnings or hints. Problems show up in the numbers, the same as in a real email platform.

## Sam, the interviewer

In the version I use, Sam, a Head of CRM, reviews each finished run. Sam asks why you made your changes, asks two follow-up questions a hiring manager would ask, then gives a debrief: what you did well, what to challenge, the numbers that matter, what a senior CRM manager would do, an interview answer you could give and scores out of 5. Sam runs on Claude, so it is switched off in this public copy. The missions, model and charts all work.

Runs save in your browser.

## How it works

The model is a simplified but deliberately unforgiving simulation. Sending more often than relevance supports causes fatigue, unsubscribes and complaints. Complaints and mailing unengaged people damage sender reputation and inbox placement. Discounts lift conversion now but attract deal seekers and raise churn. Sunsetting protects reputation but shrinks the list. Flow emails count towards weekly volume. New flows take time to ramp up. Missions were calibrated so that doing nothing fails, a sensible plan passes and a reckless one fails.

| File | What it does |
| --- | --- |
| `index.html` | The whole app: quick-mission model, UI, charts and coach |
| `src/life-engine.js` | The week-by-week lifecycle model (readable source, already included in `index.html`) |
| `src/life-ui.js` | The lifecycle mission screens (readable source, already included in `index.html`) |

Built with Claude Code.
