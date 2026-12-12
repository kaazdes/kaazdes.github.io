# kaazdes.github.io
Personal engineering portfolio at https://kaazdes.github.io/

## Editing in VS Code

Open the repository folder. The root index.html works offline. Edit src/content/projects.json for the project catalog, src/content/topics.json for domains, and src/content/{id}.md for article bodies. Use a unique id and slug, one-based chapter, order, topics, abstract, visibility, publication status, research status and featured flag. Use ISO dates for published work. The sample manuscripts demonstrate the supported Markdown subset. Each heading starts a block, with text on the next line and blank lines between blocks.

Edit src/build.ts for layout, src/style.css for style, src/surface.js for the illustration, and src/cv.ts for the PDF. Never commit confidential material, including draft data in the source directory.

With Node.js 24 installed, press Ctrl+Shift+B or run `node publish.mjs` from the root to rebuild without installing dependencies. Check index.html in your browser. Review changes in Source Control, commit and push to main. GitHub Pages serves the root of main. The build command only updates local files.

For the optional React search bundle, run `npm install` and `npm run build` inside src, then `node publish.mjs --built` from the root. The default build uses plain JavaScript search.
