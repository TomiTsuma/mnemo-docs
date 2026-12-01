# Mnemosyne documentation

Developer documentation for Mnemosyne and MnemoSQL. Vite, React and Tailwind; pages are Markdown in `content/docs`.

```bash
npm ci
npm run dev            # http://localhost:5173
npm run build          # fails on a broken link or missing frontmatter
npm run docs:verify    # runs every ```sql example in a fresh container (needs Docker and the image)
python3.11 scripts/coverage.py   # product names not yet mentioned (needs ../Mnemosyne)
```

Read `CONTRIBUTING-DOCS.md` before writing a page. When serving `dist/`, route unknown paths to `index.html`.
