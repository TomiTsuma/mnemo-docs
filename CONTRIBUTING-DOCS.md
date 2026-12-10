# Writing the Mnemosyne documentation

These docs are for **developers who write MnemoSQL and call Mnemosyne's programmatic interfaces** (the HTTP API
and the CLI client). They are not a guide to the web UI. The model is the ClickHouse documentation: precise,
complete reference pages, with concepts and guides around them.

The rule above every other rule: **nothing is written that the product does not do.** A page is correct when a
reader who copies its examples into a fresh server gets exactly the results the page shows.

## 1. Sources of truth, in order

1. **A running server.** Try the statement. What it returns is the behaviour, whatever any document says.
2. **The tests**: `scripts/test_*_api.py` (63 end-to-end suites with real statements), `tests/*.h` (unit tests) and
   `tests/production/phases/*.py`. They show real syntax and the edge cases someone cared about.
3. **The source**: `src/Parsers/parser.cpp` (the grammar), `src/Interpreters/*` (behaviour),
   `src/Server/http_handler.cpp` (HTTP), and the subsystem directories.
4. **Internal documents** (`Mnemosyne/docs/**`, PRDs, the old pages of this site). Treat them as leads, never as
   facts. PRDs describe plans; the old site pages describe features that do not exist (Raft, mTLS, GQL, invented
   syntax). Do not copy from them without proving each claim with 1 to 3.

The Mnemosyne repository is `c:\Users\tsuma.thomas\Documents\CoreOutlineV2\Mnemosyne`. **Read it, never change it.**
If you find a product bug, document the behaviour as it is, mention it in a short admonition only when a reader
could trip on it, and report it in your final message.

When something is registered but not implemented (for example the `Array`, `UUID`, `Bool` and `Decimal` types raise
"not yet implemented"), say so plainly. A documented limitation is worth more than a missing page.

## 2. Page anatomy

Every page is Markdown in `content/docs/<section>/.../name.md`. The URL is the path without `.md`;
`index.md` is the section's page.

```markdown
---
title: "SELECT"                      # required; this is the page's h1, do not repeat it in the body
sidebar_label: "SELECT"              # optional; the sidebar text if shorter than the title
sidebar_position: 10                 # optional; order inside the section (lower first)
description: "One sentence: what this is and when to use it."   # required; used in search and under the title
doc_type: reference                  # concept | guide | tutorial | reference | howto | overview
requires: [atlas]                    # optional; loads the Atlas demo dataset before the page's examples run
---

Body starts here, at `##`. Never use `#` in the body. Headings go down to `####`.
```

A directory may hold `_category_.json` (`{ "label": "Statements", "position": 4 }`) to name and order its sidebar
group. The group's link goes to the directory's `index.md` when there is one.

### Reference page (a statement, function, engine, type)

1. One or two sentences: what it does.
2. `## Syntax` with a `syntax` block (section 3), then a table of every clause and option: name, required or
   optional, default, meaning.
3. `## Examples`, from the simplest case upward, each runnable and each followed by its real `result` block.
4. `## Behaviour` for the rules that are not obvious: ordering, NULL handling, what is persisted, what happens
   on a repeat, interaction with other features, limits.
5. `## Errors` for the failures a developer will actually meet, with the exact message, produced by an
   ```` ```sql error ```` block.
6. `## See also` with links.

### Concept page

What it is before how to use it. Say why it works that way and what the alternatives would cost (a short
trade-off paragraph is welcome). Use a Mermaid diagram when a picture removes a paragraph.

### Guide or tutorial

A goal, then numbered steps that can be run in order, ending with what the reader now has. Every step's code runs.

## 3. Code blocks: what runs and what does not

`scripts/verify_docs.py` runs every fenced block marked `sql`, in a **fresh container per page**:

| Fence | Meaning |
|---|---|
| ```` ```sql ```` | Runs. Every statement must succeed. |
| ```` ```sql error ```` | The **last** statement must fail. Earlier statements must succeed. |
| ```` ```sql error="Unknown table" ```` | ... and the server's message must contain that text. |
| ```` ```sql no-run ```` | Shown, not run. Use only when a fresh server cannot run it; say why in the prose. |
| ```` ```syntax ```` | A grammar template (`SELECT [DISTINCT] <expr> ...`). Never run. |
| ```` ```result ```` | Placed directly after a `sql` block: the exact output of the block's last statement. Compared with the server's. |
| ```` ```bash ```` ```` ```json ```` etc. | Not run. For `curl` commands, make sure you ran them. |

Rules that follow from the fresh-server model:

- **A page is self-contained.** The first block creates what it needs. A fresh server has **no databases**, so
  `CREATE DATABASE docs_x; USE docs_x;` comes first (pick a short name that fits the page) and the examples that
  follow it assume it. Never rely on `default`, on a table "from the previous page", or on files you made by hand.
- **Make output deterministic**: `ORDER BY` whenever row order matters, no `now()`, random values or
  timestamps in a `result` block.
- Object names are global for some entities (metrics, pipelines, models, connectors, roles, users). The container
  is fresh, so plain names are fine, but keep them realistic (`daily_revenue`, not `foo`).
- **Do not write `result` blocks by hand.** Add an empty block and fill it: 
  `python3.11 scripts/verify_docs.py --update-results <page.md>`. Then read what the server said and make sure the
  prose agrees with it.
- DDL statements return `result: OK`; do not show that as a result block.
- Show results at most 20 rows (the tool truncates). Pick data so the point is visible in a few rows.
- If an example needs the Atlas dataset (93 tables of generated business data), put `requires: [atlas]` in the
  frontmatter, and query `atlas_analytics.<table>`.

## 4. Working loop

```bash
# 1. your own throwaway server (never share one: USE is per credential, and an --insecure server has one)
python3.11 scripts/sandbox.py start --name mywork        # prints http://127.0.0.1:PORT
python3.11 scripts/sandbox.py sql http://127.0.0.1:PORT "SELECT 1 AS one"
python3.11 scripts/sandbox.py sql http://127.0.0.1:PORT -f try.sql

# 2. write the page, then fill and check its results in a fresh container
python3.11 scripts/verify_docs.py --update-results content/docs/<your page>.md
python3.11 scripts/verify_docs.py content/docs/<your directory>

# 3. check links, anchors and frontmatter for the whole site
npm run docs:build

# 4. what is still undocumented
python3.11 scripts/coverage.py

python3.11 scripts/sandbox.py stop mywork                # when you are done
```

Windows note: run shell commands from Git Bash; do not use `rm -rf` (it is blocked here), remove single files only.

## 5. Links, headings, images

- Link to another page as `/docs/sql-reference/statements/select` or relative with the extension,
  `../select.md`. Add `#anchor` for a heading. The build fails on a link whose page or anchor does not exist.
- Anchors are generated like GitHub's (`## DATE_TRUNC` gives `#date_trunc`). Add `{#custom-id}` to a heading
  when you want a stable anchor: `## Syntax {#syntax}`.
- **Other sections' pages may not exist yet.** Link across sections only to a section's `index.md`
  (`/docs/data-integration`) or to a page you have seen exist. The integration pass adds the detailed cross-links.
- Images go in `public/docs-assets/` and are referenced as `/docs-assets/name.png`. Prefer a Mermaid diagram
  (```` ```mermaid ````): it is text, it diffs, and it stays correct when edited. Check that every diagram renders.

## 6. Style

- Present tense, active voice, plain words. Define a term the first time it appears or link to where it is defined.
- Wrap literal names in backticks: statements, clauses, functions, types, columns, settings, environment variables,
  paths, log messages. Write the function `upper`, not `upper()`, when you mean the function itself.
- Keywords are written in upper case in examples (`SELECT`, `FROM`); identifiers in lower case with underscores.
- Say "exception", not "crash", for an error the server reports and survives.
- Numbers are real: a limit is the value in the code, a default is the value the server uses.
- No marketing language, no "powerful", "seamless", "blazing". No promise about the future. Anything the product
  cannot do yet goes under a plain heading such as `## Limitations`.
- Use admonitions sparingly: `:::note` (extra context), `:::tip` (a better way), `:::warning` (a way to lose data or
  get a wrong answer), `:::danger` (irreversible). Syntax: `:::warning[Title]` ... `:::`.
- When you discuss a machine-learning technique, cite the paper (author, title, venue, year) and say which
  implementation Mnemosyne actually uses (scikit-learn, XGBoost, statsmodels, Optuna). Cite only what you checked.
- The docs describe the **Docker image** (Linux). Where Windows differs, say so.

## 7. Before you hand a page over

- [ ] Every claim was checked against the server or the source, not recalled.
- [ ] `verify_docs.py` passes for the page in a fresh container, and every `result` block came from the tool.
- [ ] `npm run docs:build` reports no errors.
- [ ] Every statement form, clause and option the parser accepts for this feature appears on a page.
- [ ] Limits, failure modes and the exact error messages a developer will hit are shown.
- [ ] No `TODO`, no placeholder text, no empty section.
- [ ] Nothing was written about the web UI.

## 8. Verification versions

The docs are verified against one image: `ttsu/mnemo:0.1.0-rc3` (`src/docs/version.js`). When the image changes,
re-run `python3.11 scripts/verify_docs.py` for the whole site and fix what moved.
