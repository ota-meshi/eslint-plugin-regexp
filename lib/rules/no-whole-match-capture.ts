import type { RegExpVisitor } from "@eslint-community/regexpp/visitor"
import type { RegExpContext } from "../utils/index.ts"
import { createRule, defineRegexpVisitor } from "../utils/index.ts"

export default createRule("no-whole-match-capture", {
    meta: {
        docs: {
            description:
                "disallow capturing the whole match for indexed access or replacement",
            category: "Best Practices",
            recommended: false,
        },
        schema: [],
        messages: {
            unexpected:
                "This group captures the whole match. Use index 0 for match results or $& in replacements instead.",
        },
        type: "suggestion",
    },
    create(context) {
        function createVisitor(
            regexpContext: RegExpContext,
        ): RegExpVisitor.Handlers {
            return {
                onPatternEnter(pattern) {
                    if (pattern.alternatives.length !== 1) return
                    const { elements } = pattern.alternatives[0]
                    const group = elements[0]
                    if (
                        elements.length !== 1 ||
                        group.type !== "CapturingGroup" ||
                        group.name ||
                        group.references.length ||
                        regexpContext.getAllCapturingGroups().length !== 1
                    )
                        return

                    const refs = regexpContext.getCapturingGroupReferences({
                        strictTypes: false,
                    })
                    if (
                        !refs.length ||
                        !refs.every(
                            (ref) =>
                                (ref.type === "ArrayRef" ||
                                    ref.type === "ReplacementRef") &&
                                ref.kind === "index" &&
                                ref.ref === 1,
                        )
                    )
                        return

                    context.report({
                        node: regexpContext.node,
                        loc: regexpContext.getRegexpLocation(group),
                        messageId: "unexpected",
                    })
                },
            }
        }

        return defineRegexpVisitor(context, { createVisitor })
    },
})
