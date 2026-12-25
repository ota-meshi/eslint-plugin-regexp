import { SnapshotRuleTester } from "eslint-snapshot-rule-tester"
import rule from "../../../lib/rules/prefer-w.ts"

const tester = new SnapshotRuleTester({
    languageOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
    },
})

tester.run("prefer-w", rule, {
    valid: [
        String.raw`/\w/`,
        String.raw`/[\Da-zA-Z_#]/`,
        String.raw`/\w/v`,
        String.raw`/[\Da-zA-Z_#]/v`,
    ],
    invalid: [
        "/[0-9a-zA-Z_]/",
        "/[0-9a-zA-Z_#]/",
        String.raw`/[\da-zA-Z_#]/`,
        String.raw`/[0-9a-z_[\s&&\p{ASCII}]]/iv`,
        "/[0-9a-z_]/i",
        "/[a-zA-Z_ 0-9-/]/",
        "/[A-Za-z0-9-.:_]/u",
        "/[a-zA-Z0-9_-]/",
        "/[-a-zA-Z0-9_]/u",
        `
            const s = "[a-zA-Z_ 0-9-/]"
            new RegExp(s)
            `,
        "/[^0-9a-zA-Z_]/",
        "/[^0-9A-Z_]/i",
        `
            const s = "[0-9A-Z_]"
            new RegExp(s, 'i')
            `,
        `
            const s = "[0-9"+"A-Z_]"
            new RegExp(s, 'i')
            `,
        `
            const s = "[0-9A-Z_c]"
            new RegExp(s, 'i')
            `,
        `
            const s = "[0-9"+"A-Z_c]"
            new RegExp(s, 'i')
            `,
        `
            const s = "[0-9A-Z_-]"
            new RegExp(s, 'i')
            `,
    ],
})
