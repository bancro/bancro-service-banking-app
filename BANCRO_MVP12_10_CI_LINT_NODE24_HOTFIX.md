# Bancro MVP12.10 — CI Lint / Node Runtime Hotfix

This checkpoint is based directly on MVP12.9 and preserves all MVP12.9 navigation, form, teller and internal UI fixes. No login component was changed.

## Why CI failed

`npm run lint` invoked `ng lint`. The Angular workspace still referenced the removed legacy builder `@angular-devkit/build-angular:tslint`, so Angular CLI terminated before TSLint could run:

`Cannot find builder "@angular-devkit/build-angular:tslint".`

The failure was therefore the lint target wiring, not a TypeScript lint finding.

## Fix

- `npm run lint` no longer calls `ng lint`.
- TypeScript linting runs the already-installed TSLint CLI directly against the app, test, Cypress and e2e tsconfig projects.
- SCSS and HTML linting remain separate explicit stages and are composed by `npm run lint`.
- `test:ci` no longer runs lint a second time; GitHub Actions performs lint once before tests.

## Node policy alignment

The repository now preserves the requested runtime policy:

- `package.json`: Node `^24.x || ^26.x`, npm `>= 8.11.0`
- `package-lock.json`: matching root engine metadata
- `.nvmrc`: Node 24
- GitHub Actions: Node 24
- Docker build defaults: Node 24 Alpine
- Windows verification helper: accepts Node 24 or 26

Node 24 is used as the deterministic CI/build baseline while Node 26 remains accepted by the package engine policy.

## Important modernization note

The application remains on Angular 14 / TypeScript 4.6 / legacy TSLint. The direct-TSlint fix avoids the missing Angular builder without forcing an Angular upgrade in this hotfix. A later modernization should migrate the project from TSLint to ESLint and move Angular itself to a version with native support for the chosen current Node runtime.
