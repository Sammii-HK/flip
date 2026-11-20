import ts from "typescript";
import { readFile, mkdir, writeFile } from "node:fs/promises";
const source = (await readFile("src/sdk/client.ts", "utf8")).replace(
  "export class FlipClient",
  "class FlipClient",
);
const code = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2018,
    module: ts.ModuleKind.None,
  },
}).outputText;
await mkdir("public/sdk", { recursive: true });
await writeFile(
  "public/sdk/flip.js",
  `(()=>{${code};window.Flip={init:options=>new FlipClient(options)};})();\n`,
);
console.log("Built standalone browser SDK; no size/minification claim.");
