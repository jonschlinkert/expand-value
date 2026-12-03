# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [6.0.1] - 2026-12-03

### Fixed

- Fix a 6.0.0 parser regression that split a trailing `$` from identifiers such as `price$` and skipped the `$` property in paths such as `$.value[0]`. Both sync and async lookups now resolve these paths correctly.

## [6.0.0] - 2026-12-03

### Added

- Filter arrays by string properties using case-sensitive exact (`[name="Mary"]`), prefix (`[name^="Ma"]`), suffix (`[name$="ry"]`), and substring (`[name*="ar"]`) matches.
- Apply a trailing path to each match. For example, `users[name="Mary"].email` returns matching email addresses in array order, or `[]` when no users match.
- Use the same selectors with the async API, which awaits promise-backed property values before comparing them.

### Changed

- **Breaking change.** With the default separator, `parse('price$')` now returns an identifier token `price` followed by a text token `$`. In 5.1.0, it returned a single identifier token `price$`.
- `parse()` now represents property selectors as `selector` nodes. Code that inspects the syntax tree can read the key, value, and optional modifier from `node.selector`.

## [5.1.0] - 2026-11-08

Add wildcard traversal, negative array indexes, and verb tooling.

### Added

- Parse `[*]` and apply subsequent paths across wildcard and range selections.
- Add `verb` script for building docs.

### Changed

- Cache selection structure and track skipped nodes without mutating the AST.

### Fixed

- Preserve array inputs and sparse selections; support negative array indexes.
- Preserve nullish resolver results and use custom helpers without merging defaults.
- Stop traversal at nullish values and preserve unresolved helper lookups.

## [5.0.0] - 2026-07-10

### Added

- Add resolution state with the full path `segments` and current segment `index` to the `resolve` option.
- Allow `resolve` to provide values for missing properties, including direct, dot-separated, and bracket paths.
- Document the available expansion and parsing options with examples.

### Changed

- Change the `resolve` callback signature to `(target, prop, value, state)` for both synchronous and asynchronous APIs.
- Call `resolve` after every property read, including reads that return `undefined`.

## [4.1.0] - 2026-06-14

### Added

- Adds support for `Map`-like objects with a `get` method for property access.

## [4.0.0] - 2026-06-03

### Added

- Add async expand and compile exports under `expand-value/async` for resolving promise-backed values.
- Add a `resolve` option for customizing value resolution during property access.
- Add support for nested computed bracket expressions such as `themes[config[setting]].background`.
- Add subpath exports for source modules, node classes, and async helpers.
- Add async examples and test coverage for nested promise resolution.

### Changed

- Update build output to include all TypeScript source entries.
- Update the test suite to use `tsx` with `*.test.ts` files.
- Replace the legacy ESLint configuration with a flat ESLint config.
- Tighten internal TypeScript types by replacing broad `any` usage with `unknown`.

### Fixed

- Resolve values consistently when accessing identifiers, quoted keys, symbols, numbers, ranges, and direct paths.
- Normalize expression node names for number and binary expression parsing.

## [3.0.0] - 2025-12-15

### Added

- Implement bracket-notation support for nested value retrieval in `src/expression.ts`.
- Update `src/compile.ts` to integrate changes for enhanced expression parsing.
- Add corresponding tests in `test/expand-value.ts` to cover new features.

## [2.0.0] - 2025-07-16

### Added

- TypeScript support with full type definitions
- Symbol data type support with `Symbol.for()` parsing
- Number data type support including special values (`NaN`, `Infinity`, `-Infinity`, `-0`)
- Bracket notation property access (`[property]`) optimization
- Negative array index support
- Advanced string segmentation using `Intl.Segmenter`
- Enhanced error handling and validation
- Security improvements with `isSafeKey` validation

### Changed

- Helper function improvements for better null/undefined handling
- Enhanced Unicode support with grapheme cluster handling for strings
- Enhanced `size` helper to return `1` for `null` values
- Improved regular expressions for better parsing accuracy
- Enhanced method detection regex for bracket notation
- Better escape sequence handling in string parsing
- Optimized property access with direct bracket notation support
- Improved helper function resolution and context management

### Fixed

- Prototype pollution prevention with `__proto__`, `constructor`, and `prototype` key filtering
- Proper handling of escaped characters in identifiers
- Better Unicode character boundary detection
- Improved error messages for undefined variables
- Enhanced validation for object property access
- Fixed context preservation for nested function calls
