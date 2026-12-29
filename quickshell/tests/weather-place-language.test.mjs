import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("every service that names a place is asked in the same language", () => {
    const source = readFileSync(new URL("../Services/WeatherService.qml", import.meta.url), "utf8");
    const languages = Array.from(source.matchAll(/&(?:localityLanguage|accept-language|language)=(\w+)/g), match => match[1]);
    assert.deepEqual(languages, ["en", "en", "en"]);
});
