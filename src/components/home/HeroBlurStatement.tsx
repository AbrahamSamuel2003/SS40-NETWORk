"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
    motion,
    useReducedMotion,
    type Variants,
} from "framer-motion";

interface WordToken {
    text: string;
    hl: boolean;
    tail: string;
}

const STAGGER = 0.12; // seconds between words (matches biz-bond)

const POINTS = [
    "We don’t just deliver **AI-generated** work.",
    "We take full **engineering responsibility** for building, testing, and delivering **reliable technology** that meets your expectations.",
    "That’s **SS40 NETWORK**",
];

function parseWords(text: string): WordToken[] {
    const words: WordToken[] = [];
    for (const part of text.split(/(\*\*[^*]+\*\*)/g)) {
        if (!part) continue;
        if (part.startsWith("**")) {
            part
                .slice(2, -2)
                .split(/\s+/)
                .filter(Boolean)
                .forEach((t) => words.push({ text: t, hl: true, tail: "" }));
            continue;
        }
        const tokens = part.split(/\s+/).filter(Boolean);
        if (tokens.length && !/^\s/.test(part) && words.length) {
            words[words.length - 1].tail += tokens.shift()!;
        }
        tokens.forEach((t) => words.push({ text: t, hl: false, tail: "" }));
    }
    return words;
}

function stepDelayMs(lineText: string): number {
    const wordCount = parseWords(lineText).length;
    // Word stagger + word reveal duration + short natural breathing pause
    return (wordCount * STAGGER + 0.5 + 0.3) * 1000;
}

const LAYOUT_TRANSITION = {
    duration: 0.55,
    ease: [0.22, 1, 0.36, 1] as const,
};

/**
 * Progressive word-by-word blur reveal (at biz-bond cadence).
 * Each line reveals in place and smoothly glides into its final position
 * as the next line and CTA buttons appear underneath.
 */
export function HeroBlurStatement() {
    const reduceMotion = !!useReducedMotion();
    const [hasStarted, setHasStarted] = React.useState<boolean>(reduceMotion);
    const [visibleSteps, setVisibleSteps] = React.useState<number>(reduceMotion ? 4 : 0);

    // Synchronize Hero reveal with Preloader completion (matching biz-bond)
    React.useEffect(() => {
        if (reduceMotion) {
            setHasStarted(true);
            setVisibleSteps(4);
            return;
        }
        if (typeof document !== "undefined" && document.body.classList.contains("preloader-done")) {
            setHasStarted(true);
            setVisibleSteps(1);
            return;
        }

        const onRevealed = () => {
            setHasStarted(true);
            setVisibleSteps((prev) => (prev === 0 ? 1 : prev));
        };

        window.addEventListener("preloader:revealed", onRevealed);
        const fallbackTimer = window.setTimeout(onRevealed, 3100);

        return () => {
            window.removeEventListener("preloader:revealed", onRevealed);
            window.clearTimeout(fallbackTimer);
        };
    }, [reduceMotion]);

    React.useEffect(() => {
        if (!hasStarted || reduceMotion || visibleSteps === 0 || visibleSteps >= 4) return;

        const currentLine = POINTS[visibleSteps - 1];
        const delay = currentLine ? stepDelayMs(currentLine) : 700;

        const timer = setTimeout(() => {
            setVisibleSteps((prev) => Math.min(prev + 1, 4));
        }, delay);

        return () => clearTimeout(timer);
    }, [hasStarted, visibleSteps, reduceMotion]);

    const parsedPoints = React.useMemo(
        () => POINTS.map((line) => parseWords(line)),
        []
    );

    const containerVariants: Variants = {
        hidden: {},
        show: {
            transition: {
                staggerChildren: reduceMotion ? 0 : STAGGER,
                delayChildren: reduceMotion ? 0 : 0.1,
            },
        },
    };

    const wordVariants: Variants = reduceMotion
        ? {
              hidden: { opacity: 0 },
              show: { opacity: 1, transition: { duration: 0.4 } },
          }
        : {
              hidden: { opacity: 0, y: 16, filter: "blur(8px)" },
              show: {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  transition: { duration: 0.5, ease: "easeOut" },
              },
          };

    const ctaVariants: Variants = reduceMotion
        ? {
              hidden: { opacity: 0 },
              show: { opacity: 1, transition: { duration: 0.4 } },
          }
        : {
              hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
              show: {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  transition: { duration: 0.5, ease: "easeOut" },
              },
          };

    const lineClasses = [
        "text-[25px] sm:text-[34px] lg:text-[42px] font-bold text-[var(--color-heading)] leading-[1.28] tracking-tight font-crimson",
        "text-[19px] sm:text-[25px] lg:text-[30px] font-semibold text-[#334155] leading-[1.45] max-w-4xl font-crimson",
        "text-[28px] sm:text-[38px] lg:text-[48px] font-bold text-[var(--color-heading)] leading-[1.2] tracking-tight font-crimson pt-1",
    ];

    return (
        <div className="w-full flex flex-col items-center">
            {/* Full accessible H1 for SEO & screen readers from initial render */}
            <h1 className="sr-only">
                We don’t just deliver AI-generated work. We take full engineering responsibility for building, testing, and delivering reliable technology that meets your expectations. That’s SS40 NETWORK
            </h1>

            <div
                aria-hidden="true"
                className="w-full max-w-5xl mx-auto flex flex-col items-center text-center gap-5 sm:gap-7 lg:gap-8 px-2 sm:px-4"
            >
                {parsedPoints.map((words, lineIndex) => {
                    if (visibleSteps < lineIndex + 1) return null;

                    return (
                        <motion.p
                            key={`hero-line-${lineIndex}`}
                            layout="position"
                            transition={{ layout: LAYOUT_TRANSITION }}
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            className={lineClasses[lineIndex]}
                        >
                            {words.map((w, wordIndex) => (
                                <React.Fragment key={`${lineIndex}-${wordIndex}`}>
                                    <motion.span
                                        variants={wordVariants}
                                        className={
                                            w.hl
                                                ? "inline-block text-[#0F766E] font-extrabold will-change-[transform,opacity,filter]"
                                                : "inline-block will-change-[transform,opacity,filter]"
                                        }
                                    >
                                        {w.text}
                                        {w.tail}
                                    </motion.span>
                                    {wordIndex < words.length - 1 ? " " : null}
                                </React.Fragment>
                            ))}
                        </motion.p>
                    );
                })}

                {visibleSteps >= 4 && (
                    <motion.div
                        layout="position"
                        transition={{ layout: LAYOUT_TRANSITION }}
                        variants={ctaVariants}
                        initial="hidden"
                        animate="show"
                        className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 sm:pt-3 w-full sm:w-auto"
                    >
                        <Link
                            href="/digital-solutions"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] active:scale-[0.98] text-white text-sm sm:text-[15px] font-bold shadow-md shadow-[#0F766E]/20 transition-all"
                        >
                            <span>Explore Solutions</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/contact"
                            className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white hover:bg-[#F8FAF9] active:scale-[0.98] text-[#0F766E] border border-[#0F766E]/25 text-sm sm:text-[15px] font-bold shadow-2xs transition-all"
                        >
                            Talk to Our Team
                        </Link>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
