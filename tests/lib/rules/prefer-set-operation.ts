import { SnapshotRuleTester } from "eslint-snapshot-rule-tester"
import rule from "../../../lib/rules/prefer-set-operation.ts"

const tester = new SnapshotRuleTester({
    languageOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
    },
})

tester.run("prefer-set-operation", rule, {
    valid: [
        String.raw`/a\b/`,
        String.raw`/a\b/u`,
        String.raw`/a\b/v`,
        String.raw`/(?!a)\w/`,
        String.raw`/(?!a)\w/u`,

        // `.` is a literal dot inside character classes
        "/(?!a)./v",
        "/(?!a)./sv",
        "/.(?<=a)/v",
        "/(?!.)a/v",
        "/a(?<=.)/v",
    ],
    invalid: [String.raw`/(?!a)\w/v`, String.raw`/\w(?<=\d)/v`, "/(?!-)&/v"],
})
