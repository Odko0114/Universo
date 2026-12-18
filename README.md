<div align="center">

# Universo

**Same start. Equal chance.**

A free platform that helps international students find, compare and plan for universities in Europe.

**[universo-edu.com](https://universo-edu.com)**

![Universo home page](docs/screenshots/home.jpg)

</div>

---

## Why I built it

I'm from Mongolia and now study in Finland. Choosing a university abroad is one of the biggest decisions a student makes, and it usually depends on who you know: an agent, a cousin who went abroad, a teacher with contacts. Students without those connections are left with scattered websites and guesswork.

Universo puts the facts in one place, so where you start doesn't decide where you end up.

## What a student can do

**Find universities that fit them.** Pick a field, budget, country, language and degree level. Every university gets a fit score from 0 to 100 and a plain reason why it fits.

![Search results with fit scores](docs/screenshots/results.jpg)

**Search ~2,900 European universities.** Filter by country, field of study, tuition budget, language and degree. 300 have full, checked profiles.

![Discover page with filters](docs/screenshots/discover.jpg)

**Open any university.** Overview, key facts, ranking, languages, photos, and a direct link to apply on the official website.

![University profile](docs/screenshots/profile.jpg)

**Find scholarships.** Real, named government and EU funding programs, matched to the student's home country.

**Save a shortlist and make a plan.** A free account keeps the shortlist and builds a step-by-step "Dream Plan" from the student's own answers.

## What makes it different

- **Honest data.** Every number shows where it came from. Real data is marked real and estimates are marked as estimates. If a fact isn't known, the site says so instead of guessing.
- **Built for students first.** Free for students, always. No selling student data to universities.
- **Found on Google.** Server-built pages for every country, subject and city (for example `/study-in/finland`), so students land on Universo from search.

## For universities

Universities can claim their profile and see how students find and compare them. Each university has its own login and can only ever see its own data.

## How it's built

| Part | What I used |
|---|---|
| Server | Node.js + Express |
| Website | Plain HTML, CSS and JavaScript (no framework, no build step) |
| Accounts | Email + password (bcrypt), JWT sessions, three separate logins: students, universities, admin |
| Data | European Tertiary Education Register (ETER), world university list, CWUR rankings, Wikipedia, all merged and cleaned by my own import scripts |
| Matching | A two-step matcher in plain code: first removes real mismatches, then scores the rest 0–100 |
| Hosting | Render, with Docker support |
| Testing | 446 automated tests (Node test runner) + Playwright browser tests |

## Run it yourself

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. It works offline: the university data ships with the code.

```bash
npm test          # 446 tests
npm run test:e2e  # browser tests
```

## Project structure

| Folder | What's inside |
|---|---|
| `server.js` | All the routes |
| `lib/` | Matching, search, scholarships, accounts, SEO pages, analytics, admin tools |
| `public/` | The website |
| `data/seed/` | University, ranking and scholarship data |
| `scripts/` | Data import and maintenance scripts |
| `test/`, `e2e/` | Automated tests |

Full technical details (API, data pipeline, admin tools, settings): [docs/TECHNICAL.md](docs/TECHNICAL.md).
Deployment: [DEPLOYMENT.md](DEPLOYMENT.md).

---

Built by **Odgerel Batdelger**, International Business student at Seinäjoki University of Applied Sciences, Finland.
Contact: join.universo@gmail.com

MIT License
