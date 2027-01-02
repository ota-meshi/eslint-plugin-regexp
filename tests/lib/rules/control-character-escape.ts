import { SnapshotRuleTester } from "eslint-snapshot-rule-tester"
import rule from "../../../lib/rules/control-character-escape.ts"

const tester = new SnapshotRuleTester({
    languageOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
    },
})

tester.run("control-character-escape", rule, {
    valid: [
        String.raw`/\0\t\n\v\f\r/`,
        String.raw`/\x001/u`,
        String.raw`/\x000/`,
        String.raw`/[\x009]/v`,
        String.raw`RegExp("\\x001")`,
        String.raw`RegExp(/\0\t\n\v\f\r/, "i")`,
        String.raw`RegExp("\0\t\n\v\f\r", "i")`,
        String.raw`RegExp("\\0\\t\\n\\v\\f\\r", "i")`,
        String.raw`/\t/`,
        "new RegExp('\t')",
        String.raw`/[\q{\0\t\n\v\f\r}]/v`,
    ],
    invalid: [
        String.raw`/\x00/`,
        String.raw`/\x00\x31/`,
        String.raw`/\x0a/`,
        String.raw`/\cJ/`,
        String.raw`/\u{a}/u`,
        String.raw`RegExp("\\cJ")`,
        String.raw`RegExp("\\u{a}", "u")`,

        String.raw`/\u0009/`,
        "/\t/",
        String.raw`
            const s = "\\u0009"
            new RegExp(s)
            `,
        String.raw`
            const s = "\\u"+"0009"
            new RegExp(s)
            `,
        String.raw`RegExp("\t\r\n\0" + /	/.source)`,
        String.raw`/[\q{\x00}]/v`,
    ],
})
