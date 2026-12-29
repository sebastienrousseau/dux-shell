import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const body = (source, name) => source.match(new RegExp(`^( *)function ${name}\\([^)]*\\) \\{\\n[\\s\\S]*?^\\1\\}`, "m"))[0];

test("a volume key at the end of the scale is answered", () => {
    const heard = [];
    const audio = { muted: false };
    const root = { sink: { audio }, sinkMaxVolume: 100, sinkVolumeWrites: [], getNodeVolume: () => 1, setNodeVolume: (_, value) => heard.push(value), sinkVolumeHeld: () => heard.push("held") };
    const state = vm.createContext({ root, outputVolumeStep: step => step });
    vm.runInContext(body(read("Services/AudioService.qml"), "adjustDefaultSinkVolume"), state);
    assert.equal(state.adjustDefaultSinkVolume(5, 1), 100);
    assert.equal(state.adjustDefaultSinkVolume(5, -1), 95);
    assert.deepEqual(heard, ["held", 0.95]);
    assert.match(read("Modules/OSD/VolumeOSD.qml"), /function onSinkVolumeHeld\(\) \{\n\s+root\.show\(\);/);
});
