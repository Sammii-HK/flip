import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
test("built SDK executes as a standalone browser script",async()=>{const source=await readFile(new URL("../public/sdk/flip.js",import.meta.url),"utf8");const context=vm.createContext({window:{}});vm.runInContext(source,context);assert.equal(typeof context.window.Flip.init,"function");assert.ok(!/^import\s|^export\s/m.test(source));assert.ok(!source.includes("sendBeacon"));});
