import type {
    Character,
    CharacterClass,
    ExpressionCharacterClass,
} from "@eslint-community/regexpp/ast"
import type { RegExpVisitor } from "@eslint-community/regexpp/visitor"
import type { RegExpContext } from "../utils/index.ts"
import {
    createRule,
    defineRegexpVisitor,
    CP_BACK_SLASH,
    CP_STAR,
    CP_CLOSING_BRACKET,
    CP_SLASH,
    CP_CARET,
    CP_DOT,
    CP_DOLLAR,
    CP_PLUS,
    CP_QUESTION,
    CP_CLOSING_BRACE,
    CP_CLOSING_PAREN,
    CP_OPENING_BRACE,
    CP_OPENING_BRACKET,
    CP_OPENING_PAREN,
    CP_PIPE,
    CP_MINUS,
    canUnwrapped,
} from "../utils/index.ts"
import { RESERVED_DOUBLE_PUNCTUATOR_CP } from "../utils/regex-syntax.ts"

const REGEX_CHAR_CLASS_ESCAPES = new Set([
    CP_BACK_SLASH, // \\
    CP_CLOSING_BRACKET, // ]
    CP_MINUS, // -
])
const REGEX_CLASS_SET_CHAR_CLASS_ESCAPE = new Set([
    CP_BACK_SLASH, // \\
    CP_SLASH, // /
    CP_OPENING_BRACKET, // [
    CP_CLOSING_BRACKET, // ]
    CP_OPENING_BRACE, // {
    CP_CLOSING_BRACE, // }
    CP_PIPE, // |
    CP_OPENING_PAREN, // (
    CP_CLOSING_PAREN, // )
    CP_MINUS, // -,
])
const REGEX_ESCAPES = new Set([
    CP_BACK_SLASH, // \\
    CP_SLASH, // /
    CP_CARET, // ^
    CP_DOT, // .
    CP_DOLLAR, // $
    CP_STAR, // *
    CP_PLUS, // +
    CP_QUESTION, // ?
    CP_OPENING_BRACKET, // [
    CP_CLOSING_BRACKET, // ]
    CP_OPENING_BRACE, // {
    CP_CLOSING_BRACE, // }
    CP_PIPE, // |
    CP_OPENING_PAREN, // (
    CP_CLOSING_PAREN, // )
])

const POTENTIAL_ESCAPE_SEQUENCE = new Set("uxkpP")
const POTENTIAL_ESCAPE_SEQUENCE_FOR_CHAR_CLASS = new Set([
    ...POTENTIAL_ESCAPE_SEQUENCE,
    "q",
])

export default createRule("no-useless-escape", {
    meta: {
        docs: {
            description: "disallow unnecessary escape characters in RegExp",
            category: "Stylistic Issues",
            recommended: true,
        },
        fixable: "code",
        schema: [],
        messages: {
            unnecessary: "Unnecessary escape character: \\{{character}}.",
            unnecessaryInString:
                "Unnecessary escape character '\\{{character}}' (written as '{{source}}' in source code).",
        },
        type: "suggestion", // "problem",
    },
    create(context) {
        function createVisitor({
            node,
            flags,
            pattern,
            patternSource,
            getRegexpLocation,
            fixReplaceNode,
        }: RegExpContext): RegExpVisitor.Handlers {
            function report(
                cNode: Character,
                offset: number,
                character: string,
                fix: boolean,
            ) {
                const range = patternSource.getReplaceRange(cNode)?.range
                const source = range
                    ? context.sourceCode.text.slice(...range)
                    : cNode.raw
                context.report({
                    node,
                    loc: getRegexpLocation(cNode, [offset, offset + 1]),
                    messageId:
                        source === cNode.raw
                            ? "unnecessary"
                            : "unnecessaryInString",
                    data: {
                        character,
                        source,
                    },
                    fix: fix ? fixReplaceNode(cNode, character) : null,
                })
            }

            const characterClassStack: (
                CharacterClass | ExpressionCharacterClass
            )[] = []
            return {
                onCharacterClassEnter: (characterClassNode) =>
                    characterClassStack.unshift(characterClassNode),
                onCharacterClassLeave: () => characterClassStack.shift(),
                onExpressionCharacterClassEnter: (characterClassNode) =>
                    characterClassStack.unshift(characterClassNode),
                onExpressionCharacterClassLeave: () =>
                    characterClassStack.shift(),
                onCharacterEnter(cNode) {
                    if (cNode.raw[0] === "\\") {
                        // escapes
                        const char = cNode.raw.slice(1)
                        const escapedChar = String.fromCodePoint(cNode.value)
                        if (char === escapedChar) {
                            let allowedEscapes: Set<number>
                            if (characterClassStack.length) {
                                allowedEscapes = flags.unicodeSets
                                    ? REGEX_CLASS_SET_CHAR_CLASS_ESCAPE
                                    : REGEX_CHAR_CLASS_ESCAPES
                            } else {
                                allowedEscapes = REGEX_ESCAPES
                            }
                            if (allowedEscapes.has(cNode.value)) {
                                return
                            }
                            if (characterClassStack.length) {
                                const characterClassNode =
                                    characterClassStack[0]
                                if (cNode.value === CP_CARET) {
                                    if (
                                        characterClassNode.start + 1 ===
                                        cNode.start
                                    ) {
                                        // e.g. /[\^]/
                                        return
                                    }
                                }
                                if (flags.unicodeSets) {
                                    if (
                                        RESERVED_DOUBLE_PUNCTUATOR_CP.has(
                                            cNode.value,
                                        )
                                    ) {
                                        if (
                                            pattern[cNode.end] === escapedChar
                                        ) {
                                            // Escaping is valid if it is a ClassSetReservedDoublePunctuator.
                                            return
                                        }
                                        const prevIndex = cNode.start - 1
                                        if (
                                            pattern[prevIndex] === escapedChar
                                        ) {
                                            if (escapedChar !== "^") {
                                                // e.g. [&\&]
                                                //        ^ // If it's the second character, it's a valid escape.
                                                return
                                            }
                                            const elementStartIndex =
                                                characterClassNode.start +
                                                1 + // opening bracket(`[`)
                                                (characterClassNode.negate
                                                    ? 1 // `negate` caret(`^`)
                                                    : 0)
                                            if (
                                                elementStartIndex <= prevIndex
                                            ) {
                                                // [^^\^], [_^\^]
                                                //    ^       ^ // If it's the second caret(`^`) character, it's a valid escape.
                                                // But [^\^] is unnecessary escape.
                                                return
                                            }
                                        }
                                    }
                                }
                            }
                            if (!canUnwrapped(cNode, char)) {
                                return
                            }
                            report(
                                cNode,
                                0,
                                char,
                                !(
                                    characterClassStack.length
                                        ? POTENTIAL_ESCAPE_SEQUENCE_FOR_CHAR_CLASS
                                        : POTENTIAL_ESCAPE_SEQUENCE
                                ).has(char),
                            )
                        }
                    }
                },
            }
        }

        return defineRegexpVisitor(context, {
            createVisitor,
        })
    },
})
