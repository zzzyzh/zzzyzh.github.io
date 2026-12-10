# Zhonghao's Personal Website

- Thanks to the open source website template [PRISM](https://github.com/xyjoey/PRISM).

```bash
npm install
npm run dev
```

Build the static site with `npm run build`; the exported pages are in `out/`.

- Edit papers and their links in `content/publications.bib`.
- Selected Publications includes first/co-first-author papers and technical reports automatically. Set `selected={false}` to exclude a paper (such as PGP-SAM), or `selected={true}` to include one explicitly. All matching papers are shown unless the section in `content/about.toml` specifies a `limit`.
- Categories under publication previews use the tracks in `content/research.toml`, matched by each work's paper URL. Keep that URL consistent with the BibTeX `paper` field.
