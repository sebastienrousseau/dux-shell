import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const body = (source, name) => source.match(new RegExp(`^( *)function ${name}\\([^)]*\\) \\{\\n[\\s\\S]*?^\\1\\}`, "m"))[0];

test("the key that turns the screen on is no letter of the password", () => {
    const idle = read("Services/IdleService.qml");
    const state = vm.createContext({ Date: { now: () => state.time }, time: 1000, monitorsOff: true, _screensWokeAt: 0 });
    vm.runInContext(body(idle, "isWaking"), state);
    assert.equal(state.isWaking(), true, "the key comes before the news");
    Object.assign(state, { monitorsOff: false, _screensWokeAt: 1000 });
    assert.equal(state.isWaking(), true, "the key comes with the news");
    state.time = 1100;
    assert.equal(state.isWaking(), false, "the next key is typed");
    assert.match(idle, /onMonitorsOffChanged: \{\n\s+if \(!monitorsOff\)\n\s+_screensWokeAt = Date\.now\(\);/);

    const keys = body(read("Modules/Lock/Widgets/LockAuthWidget.qml"), "handleKey");
    for (const waking of [true, false]) {
        const event = { key: 1, modifiers: 0, accepted: false };
        const lock = vm.createContext({ Qt: {}, event, IdleService: { isWaking: () => waking }, root: { demoMode: false, unlocking: true, pam: { retryFprintOnActivity() {} } } });
        let went = false;
        Object.defineProperty(lock.root, "unlocking", { get: () => went = true });
        vm.runInContext(`${keys}\nhandleKey(event);`, lock);
        assert.deepEqual([event.accepted, went], [true, !waking]);
    }
});
