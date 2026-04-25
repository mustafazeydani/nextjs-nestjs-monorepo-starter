/* eslint-disable no-console */
/**
 * This is a build script that converts React Email templates into a static html(handlebars) files.
 * Why not use React Email in production?
 * React email uses React.js(duh!). But shipping a whole chunky React package and it's dependencies for just rendering email seems to be a bloat. That's why you can see that we don't ship React in prod and react & react-dom are dev packages in this project.
 * React Email drastically helps us to create component & shared design system based emails. Also, it checks our email templates for spam, accessibility and compatibility with different email clients.
 * But once it has been created, we don't need React at all. The better solution is to just convert your react email templates once completed into static html files.
 */

/* eslint-disable no-console */
/**
 * This is a build script that converts React Email templates into a static html(handlebars) files.
 * Why not use React Email in production?
 * React email uses React.js(duh!). But shipping a whole chunky React package and it's dependencies for just rendering email seems to be a bloat. That's why you can see that we don't ship React in prod and react & react-dom are dev packages in this project.
 * React Email drastically helps us to create component & shared design system based emails. Also, it checks our email templates for spam, accessibility and compatibility with different email clients.
 * But once it has been created, we don't need React at all. The better solution is to just convert your react email templates once completed into static html files.
 */

import fs, { type Stats } from "node:fs";
import path from "node:path";
import { render } from "@react-email/render";
import chokidar from "chokidar";
import React from "react";

const _projectRootDir = path.join(__dirname, "..");
const templatesDir = path.join(__dirname, "..", "src/shared/mail/templates");
const outDir = templatesDir.replace("/src/", "/dist/");

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir);
}

let isWatchMode = false;

if (process.argv.length > 1) {
  // Watch Mode: -w | --watch
  const watchParamIndex = process.argv.findIndex(
    (a) => a === "-w" || a === "--watch",
  );
  if (watchParamIndex !== -1) {
    isWatchMode = true;
  }
}

const templates = fs
  .readdirSync(templatesDir)
  .filter((file) => file.endsWith(".tsx"));
build(templates).then(() => {
  if (isWatchMode) {
  }
});

if (isWatchMode) {
  chokidar
    .watch(templatesDir, {
      ignoreInitial: true,
      ignored: (path: string, stats: Stats) =>
        stats?.isFile() && !path.endsWith(".tsx"),
    })
    .on("change", (filePath) => {
      if (filePath.endsWith(".tsx")) {
        const file = path.basename(filePath);
        build([file]);
      }
    })
    .on("add", (filePath) => {
      if (filePath.endsWith(".tsx")) {
        const file = path.basename(filePath);
        build([file]);
      }
    })
    .on("unlink", (filePath) => {
      if (filePath.endsWith(".tsx")) {
        const file = path.basename(filePath);
        const outputFileName = `${file.slice(0, -".tsx".length)}.hbs`;
        const fileOutputPath = path.join(outDir, outputFileName);
        if (fs.existsSync(fileOutputPath)) {
          fs.unlinkSync(fileOutputPath);
        }
      }
    });
}

async function build(files: string[]) {
  await Promise.all(
    files.map(async (file) => {
      const fileInputPath = path.join(templatesDir, file);
      const outputFileName = `${file.slice(0, -".tsx".length)}.hbs`;
      const fileOutputPath = path.join(outDir, outputFileName);

      try {
        delete require.cache[require.resolve(fileInputPath)];
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const mod = require(fileInputPath);
        const Component = mod.default;

        if (typeof Component === "function") {
          const html = await render(React.createElement(Component));
          const stream = fs.createWriteStream(fileOutputPath);
          stream.write(html);
          stream.end();
        }
      } catch (_err) {}
    }),
  );
}
