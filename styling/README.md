# Styling

A plugin prototype for [Nesso #297](https://github.com/nesso-how/nesso/issues/297). Try different shapes and connections on the same map without changing the underlying concepts or relations.

**[Download Styling 0.3.0](https://github.com/kichong/nesso/raw/refs/heads/styling/styling/Styling-0.3.0.zip)** · [JSON-LD proposal](proposal.md)

## Try it

1. Extract the ZIP. The folder containing `package.json` and `dist` is the plugin directory. The build is included.
2. Open Nesso Desktop and connect your MCP client under **Settings → AI → MCP server**. This build targets Nesso 1.0.0-beta.51 and plugin API 10.0.
3. Give your connected agent the absolute path to the extracted folder and ask it to propose a local installation of Styling. Approve the prompt in Nesso.

The internal package name is `nesso-plugin-shapes`. If you already have a local copy of Shapes, request an update to that installation so you can keep your drawings.

## What to try

In **Styled**, choose **All nodes** and set the shape to Ellipse. Click one concept and change it to Diamond. Drag it to see how the connections follow. Click a connection to change the path, stroke and end marker. **Reset style** removes the selected override.

**Export PNG** saves the design without editing controls. **Original** shows a snapshot of the Nesso canvas with its own drawings. Each view saves its changes separately. When no concept positions are available, Styled starts with a grid.

Styling uses a separate panel and private storage. Changes stay out of the native canvas and standard JSON-LD export. The plugin requests panel access, canvas images, private storage and file access for saving PNGs. It requests no graph writes.

## Development

From a standalone copy of this directory with Node.js 24, run `npm install`, `npm run build`, `node --test model.test.ts styles.test.ts` and `node validate.ts`.
