---
name: orangehrm-login-automation
description: Apply Clean Code, camelCase naming, and the DRY principle when writing or refactoring JavaScript/Playwright code in this project. Use when adding a spec, page object, helper, or fixture, or when asked to clean up / refactor existing code.
---

# Clean Code, camelCase & DRY

Coding standards for JavaScript/Playwright code in this project. For where files
live, how fixtures chain, the Excel data model and app-specific gotchas, see
[PW_ORCHESTRATION.md](../../../PW_ORCHESTRATION.md).

## camelCase naming
- **Variables, functions and file names** are camelCase: `loginPage.js`,
  `fillUsername()`, `reportedCount`.
- **Classes** are PascalCase: `LoginPage`, `ModuleListPage`.
- **Sheet columns and data keys** are camelCase too (`testCaseId`,
  `expectedMessageCount`), so a row destructures straight into code.
- Enforced by the `camelcase` rule in `eslint.config.js`. Run `npm run lint`.

Name for intent, not mechanics: `isLogoLoaded()` beats `checkImg()`,
`waitForResults()` beats `wait2()`.

## Clean Code
- **Plain JavaScript, CommonJS** (`require` / `module.exports`) throughout — no
  ESM `import`/`export`, so the style stays consistent across every file.
- **One responsibility per module.** A page class holds locators and actions for
  one screen; a fixture wires objects together; a spec describes behavior.
- **Specs read as behavior, not plumbing.** A spec should contain its title, the
  flow, and the assertions — nothing else. No raw selectors, no `new PageObject()`,
  no quoted test data.
- **Prefer retrying assertions over manual waits.** Use web-first assertions
  (`expect(locator).toHaveCount(n)`, `expect.poll(...)`) rather than one-shot
  reads; they express intent *and* remove races.
- **Comment the non-obvious "why", not the "what".** Explain a race, a
  strict-mode workaround, or a deliberate trade-off. Don't narrate the code.
- **Don't add code to satisfy a linter.** If a rule fights a legitimate pattern,
  scope the rule (as `fixtures/**` does with `no-unused-vars: { args: 'none' }`)
  instead of inserting redundant calls to silence it.

## DRY
- **Shared page behavior goes to a base class.** Navigation and label-based
  field lookups live in `BasePage`; the search/table widget shared by Admin and
  PIM lives in `ModuleListPage`. A new list screen extends `ModuleListPage` and
  adds only its own filters.
- **Never repeat a selector.** A locator is defined once, in the page class that
  owns it. If two files need it, the second one is wrong.
- **Never repeat a value.** Test data belongs in `data/testData.xlsx`; URLs and
  route paths belong in `config/environment.js`. If you are about to type a
  quoted value into a spec, put it in a sheet instead.
- **Never repeat a flow.** Login happens in a fixture, not in each test. Near
  identical tests that differ only by input are one data-driven block over a
  sheet, not copies.
- **One source of truth per fact.** `BASE_URL` is read in exactly one file and
  everything else derives from it; the same rule applies to any new constant.

## Refactoring checklist
When cleaning up existing code, look for:
1. A literal in a spec that should be a sheet row or a `config` value.
2. A selector duplicated across page classes → pull up to a base class.
3. Two tests differing only by data → collapse into one data-driven block.
4. A one-shot read (`await x.count()`, a bare `getX()`) used in an assertion →
   convert to a retrying assertion or `expect.poll`.
5. A page object constructed inside a spec → move it into a fixture.

Always finish with `npm run lint && npm test`.
