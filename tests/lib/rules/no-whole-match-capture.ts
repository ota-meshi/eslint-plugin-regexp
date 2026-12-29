import { SnapshotRuleTester } from "eslint-snapshot-rule-tester"
import rule from "../../../lib/rules/no-whole-match-capture.ts"

const tester = new SnapshotRuleTester({
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
})
tester.run("no-whole-match-capture", rule, {
    valid: [
        "var [matched] = foo.match(/a/)",
        "foo.replace(/a/, '-$&')",
        "foo.replace(/(a)b/, '$1')",
        "foo.replace(/(a)|b/, '$1')",
        "foo.replace(/(a)+/, '$1')",
        "foo.replace(/((a))/, '$1')",
        "foo.replace(/(?<name>a)/, '$1')",
        "foo.split(/(a)/)",
        "foo.match(/(a)/g)[1]",
        "foo.replace(/(a)/, (s, group) => group)",
        "unknown(/(a)/)",
    ],
    invalid: [
        "var [, matched] = foo.match(/(a)/)",
        "foo.replace(/(a)/, '-$1')",
        "/(a|b)/.exec(foo)[1]",
    ],
})
