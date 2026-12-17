"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Phase = "building" | "assembled" | "merge" | "done";

const warmedAssetCache = new Set<string>();
let hasPreloaderPlayedThisLoad = false;

/**
 * Concurrency-limited background image warmer (6 parallel workers).
 * Downloads and decodes images into browser cache during the preloader window
 * so navigating to /blogs, /company, /products, /digital-solutions, or /academics is instant.
 */
function warmImagesInBackground(urls: string[]) {
    if (typeof window === "undefined" || !urls.length) return;
    const queue = urls.filter((u) => u && !warmedAssetCache.has(u));
    if (!queue.length) return;

    let cursor = 0;
    const CONCURRENCY = 2;

    const worker = () => {
        if (cursor >= queue.length) return;
        const url = queue[cursor++];
        warmedAssetCache.add(url);

        const img = new window.Image();
        img.decoding = "async";
        if ("fetchPriority" in img) {
            (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "low";
        }
        img.onload = () => {
            if (typeof img.decode === "function") {
                img.decode().catch(() => undefined).finally(worker);
            } else {
                worker();
            }
        };
        img.onerror = worker;
        img.src = url;
    };

    const workers = Math.min(CONCURRENCY, queue.length);
    for (let i = 0; i < workers; i++) {
        worker();
    }
}

/**
 * SS40 NETWORK Vector Preloader
 * Replicates the signature dot-split -> interlocking circuit -> ring-trace choreography
 * in crisp inline SVG (eliminating stray corner lines) and FLIP-glides to the Navbar logo.
 */
export function Preloader({ preloadUrls = [] }: { preloadUrls?: string[] }) {
    const pathname = usePathname();
    const [phase, setPhase] = useState<Phase>(() => (hasPreloaderPlayedThisLoad ? "done" : "building"));
    const [curtainOpen, setCurtainOpen] = useState(false);
    const [mottoVisible, setMottoVisible] = useState(true);
    const [logoMergeStyle, setLogoMergeStyle] = useState<React.CSSProperties | undefined>(undefined);

    const splashLogoRef = useRef<HTMLDivElement | null>(null);

    // Schedule background image warming ONLY after initial paint/preloader finishes so startup stays 60fps
    useEffect(() => {
        if (!preloadUrls.length) return;
        const delayMs = pathname === "/" && !hasPreloaderPlayedThisLoad ? 2950 : 1200;
        let idleId: number | undefined;

        const timerId = window.setTimeout(() => {
            const win = window as Window & {
                requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
                cancelIdleCallback?: (id: number) => void;
            };
            if (typeof win.requestIdleCallback === "function") {
                idleId = win.requestIdleCallback(() => warmImagesInBackground(preloadUrls), { timeout: 2000 });
            } else {
                warmImagesInBackground(preloadUrls);
            }
        }, delayMs);

        return () => {
            window.clearTimeout(timerId);
            const win = window as Window & { cancelIdleCallback?: (id: number) => void };
            if (idleId !== undefined && typeof win.cancelIdleCallback === "function") {
                win.cancelIdleCallback(idleId);
            }
        };
    }, [preloadUrls, pathname]);

    useEffect(() => {
        // Never re-run during client-side navigation; only run on initial Homepage load/refresh
        if (hasPreloaderPlayedThisLoad || pathname !== "/") {
            hasPreloaderPlayedThisLoad = true;
            document.body.classList.remove("preloader-active");
            document.body.classList.add("preloader-done");
            window.dispatchEvent(new CustomEvent("preloader:revealed"));
            setPhase("done");
            return;
        }

        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced) {
            hasPreloaderPlayedThisLoad = true;
            document.body.classList.remove("preloader-active");
            document.body.classList.add("preloader-done");
            window.dispatchEvent(new CustomEvent("preloader:revealed"));
            setCurtainOpen(true);
            setPhase("done");
            return;
        }

        document.body.classList.add("preloader-active");
        document.body.classList.remove("preloader-done");

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        let rafId = 0;

        // 1. Vector build completes (~1.88s)
        const assembledTimer = window.setTimeout(() => {
            setPhase("assembled");
        }, 1880);

        // 2. Brand wordmark fades out after brief hold, before FLIP glide
        const mottoTimer = window.setTimeout(() => {
            setMottoVisible(false);
        }, 2180);

        // 3. Measure exact center-to-center Navbar logo FLIP coordinates and glide to top-left
        const mergeTimer = window.setTimeout(() => {
            rafId = window.requestAnimationFrame(() => {
                const src = splashLogoRef.current?.getBoundingClientRect();
                const dst = document.querySelector(".ss40-brand-logo")?.getBoundingClientRect();

                if (src && dst && src.height > 0 && dst.height > 0) {
                    const srcCenterX = src.left + src.width / 2;
                    const srcCenterY = src.top + src.height / 2;
                    const dstCenterX = dst.left + dst.width / 2;
                    const dstCenterY = dst.top + dst.height / 2;

                    const dx = dstCenterX - srcCenterX;
                    const dy = dstCenterY - srcCenterY;
                    const scale = dst.height / src.height;

                    setLogoMergeStyle({
                        transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
                    });
                }
                setPhase("merge");
            });
        }, 2280);

        // 4. Open white backdrop curtain while logo is arriving and signal Hero to start
        const curtainTimer = window.setTimeout(() => {
            hasPreloaderPlayedThisLoad = true;
            setCurtainOpen(true);
            window.dispatchEvent(new CustomEvent("preloader:revealed"));
        }, 2480);

        // 5. Reveal real Navbar logo underneath at exact landing moment (0ms swap = zero flicker)
        const handoffTimer = window.setTimeout(() => {
            document.body.classList.remove("preloader-active");
            document.body.classList.add("preloader-done");
            document.body.style.overflow = originalOverflow;
            window.dispatchEvent(new CustomEvent("preloader:revealed"));
        }, 2820);

        // 6. Unmount preloader after 70ms buffer so underlying Navbar logo is fully painted
        const doneTimer = window.setTimeout(() => {
            setPhase("done");
        }, 2890);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.clearTimeout(assembledTimer);
            window.clearTimeout(mottoTimer);
            window.clearTimeout(mergeTimer);
            window.clearTimeout(curtainTimer);
            window.clearTimeout(handoffTimer);
            window.clearTimeout(doneTimer);
            document.body.classList.remove("preloader-active");
            document.body.classList.add("preloader-done");
            document.body.style.overflow = originalOverflow;
        };
    }, [pathname]);

    if (phase === "done") return null;

    return (
        <div className="ss40-preloader-root" aria-hidden="true">
            {/* Clean white backdrop curtain */}
            <div
                className={`ss40-preloader-backdrop ${
                    curtainOpen ? "ss40-backdrop-fading" : "ss40-backdrop-visible"
                }`}
            />

            {/* Floating center stage */}
            <div className="ss40-preloader-stage">
                <div
                    ref={splashLogoRef}
                    style={logoMergeStyle}
                    className={`ss40-preloader-logo-wrapper ${
                        phase === "merge" ? "ss40-is-merging" : ""
                    }`}
                >
                    <svg
                        viewBox="218 193 1190 1190"
                        className="ss40-preloader-svg"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {/* Beat 1: Two center nodes appear & glide cleanly to outer diagonal positions */}
                        <circle
                            cx="813"
                            cy="788"
                            r="36"
                            fill="#0F172A"
                            className="ss40-dot-top-right"
                        />
                        <circle
                            cx="813"
                            cy="788"
                            r="36"
                            fill="#0F172A"
                            className="ss40-dot-bottom-left"
                        />

                        {/* Beat 2: Interlocking double-S circuit paths (exact logo geometry, zero stray lines) */}
                        <path
                            d="M 788 832 L 698 629 L 924 522 L 1014 721"
                            fill="none"
                            stroke="#0F172A"
                            strokeWidth="26"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength={100}
                            className="ss40-circuit-path-1"
                        />
                        <path
                            d="M 854 689 L 955 915 L 718 1024 L 609 807"
                            fill="none"
                            stroke="#0F172A"
                            strokeWidth="26"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength={100}
                            className="ss40-circuit-path-2"
                        />

                        {/* Circuit joint nodes */}
                        <g className="ss40-circuit-nodes" fill="#0F172A">
                            <circle cx="788" cy="832" r="34" />
                            <circle cx="698" cy="629" r="34" />
                            <circle cx="924" cy="522" r="34" />
                            <circle cx="1014" cy="721" r="34" />
                            <circle cx="854" cy="689" r="34" />
                            <circle cx="955" cy="915" r="34" />
                            <circle cx="718" cy="1024" r="34" />
                            <circle cx="609" cy="807" r="34" />
                        </g>

                        {/* Beat 3: Outer circular ring sweep */}
                        <circle
                            cx="813"
                            cy="788"
                            r="573"
                            fill="none"
                            stroke="#0F172A"
                            strokeWidth="44"
                            strokeLinecap="round"
                            pathLength={100}
                            transform="rotate(-110 813 788)"
                            className="ss40-outer-ring"
                        />
                    </svg>
                </div>

                {/* Brief brand wordmark below emblem */}
                <div
                    className={`ss40-preloader-wordmark font-crimson ${
                        mottoVisible ? "ss40-wordmark-in" : "ss40-wordmark-out"
                    }`}
                >
                    <span className="text-lg sm:text-xl font-black tracking-tight text-[#0F172A]">
                        SS40 <span className="text-[#0F766E]">NETWORK</span>
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#0F766E] mt-1">
                        A LITTLE BIT MORE
                    </span>
                </div>
            </div>
        </div>
    );
}

