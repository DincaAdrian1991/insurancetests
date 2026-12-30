<h1 align="center">QuizApp</h1>

<p align="center">
  A timed quiz for practising insurance exam questions, right in the browser.
</p>

<p align="center">
  <a href="https://github.com/DincaAdrian1991/insurancetests/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/DincaAdrian1991/insurancetests/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <a href="https://dincateste.netlify.app"><img alt="Netlify deploy status" src="https://api.netlify.com/api/v1/badges/3ecb2820-8950-4182-bf70-4f1aba924037/deploy-status?branch=master"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
</p>

**[Try the live demo](https://dincateste.netlify.app)**

The question bank has 604 single-choice questions about insurance, written in Romanian. The interface is mostly in English.

## Features

- Pick 1 to 50 questions, drawn at random from the question bank for every quiz
- Set your own time limit in hours, minutes and seconds (10 questions in 2 minutes by default)
- See your score, a grade from A+ to F and the time you took; 60% is a pass
- Review every question you answered next to the correct answer

There is no backend: the questions ship with the app, and results are gone once you leave the results page.

## Getting started

You need [Node.js](https://nodejs.org) 22.12 or newer. CI uses the version in [`.nvmrc`](.nvmrc).

```bash
git clone https://github.com/DincaAdrian1991/insurancetests.git
cd insurancetests
npm ci
npm start
```

The app runs at <http://localhost:3000>.

## Scripts

| Command              | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `npm start`          | Starts the dev server on port 3000                   |
| `npm test`           | Runs all tests once                                  |
| `npm run test:watch` | Reruns tests as files change                         |
| `npm run typecheck`  | Checks types with TypeScript                         |
| `npm run build`      | Builds for production into `build/`                  |
| `npm run preview`    | Serves the production build locally                  |
| `npm run deploy`     | Builds and pushes `build/` to the `gh-pages` branch  |

## Tech stack

- [React 17](https://react.dev) and [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) for the dev server and builds
- [Semantic UI React](https://react.semantic-ui.com) for the interface, [SweetAlert2](https://sweetalert2.github.io) for the time's up message
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com) for tests

## Project structure

```text
src/
├── components/   One folder per component, with its tests next to it
│   ├── App/        Switches between the start, quiz and result screens
│   ├── Main/       Start screen: number of questions and time limit
│   ├── Quiz/       Shows the questions and records the answers
│   ├── Countdown/  Timer that ends the quiz when it runs out
│   └── Result/     Score, grade and answer review
├── constants/    Choices offered on the start screen
├── utils/        Scoring, grading and time helpers, plus the question bank
└── types.ts      Shared types
```

### Adding questions

Questions live in [`src/utils/finalData.ts`](src/utils/finalData.ts). Each one needs a unique `id`, and its answer must repeat one of the options:

```ts
{
  id: 605,
  question: 'Ce este asigurarea?',
  options: [
    { id: 'a', text: 'a) un mecanism de transfer al riscului' },
    { id: 'b', text: 'b) o situație de pericol' }
  ],
  answers: [{ id: 'a', text: 'a) un mecanism de transfer al riscului' }]
}
```

Only the first entry in `answers` is scored, because the app supports single-choice questions only for now.

## Continuous integration

[GitHub Actions](.github/workflows/ci.yml) runs the tests, the typecheck and a production build on every pull request and every push to `master`. The live demo is hosted on Netlify.

## Roadmap

Next up are more text-only question types: multiple choice, yes/no and rearrange. Fill in the blank and drag and drop come after that release. The full list of plans is in [TODO.md](TODO.md).

## License

[MIT](LICENSE)
