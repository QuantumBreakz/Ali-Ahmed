// Blog figures are rendered at 1600x900; phones were downloading all of it. This rehype step gives each /figures/*.webp image
// an 800px alternative (written by video/render-figures.mjs), explicit dimensions, and lazy loading after the first figure.
import { existsSync } from "node:fs";

const FIGURE = /^\/figures\/([a-z0-9-]+)\.webp$/;
const publicDir = new URL("../public/", import.meta.url);

export function rehypeFigureImages() {
  return (tree) => {
    let seen = 0;
    const visit = (node) => {
      if (node.type === "element" && node.tagName === "img") {
        const match = String(node.properties?.src ?? "").match(FIGURE);
        if (match) {
          const small = `/figures/${match[1]}-800.webp`;
          if (!existsSync(new URL(`.${small}`, publicDir))) throw new Error(`Missing ${small}: run npm run figures -- fig-${match[1]}`);
          Object.assign(node.properties, {
            srcSet: `${small} 800w, /figures/${match[1]}.webp 1600w`,
            sizes: "(max-width: 860px) 100vw, 800px",
            width: 1600,
            height: 900,
            decoding: "async",
            ...(seen++ > 0 && { loading: "lazy" }),
          });
        }
      }
      for (const child of node.children ?? []) visit(child);
    };
    visit(tree);
  };
}
