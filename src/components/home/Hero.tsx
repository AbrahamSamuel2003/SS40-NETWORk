import * as React from "react";
import { Container } from "@/components/ui/Container";
import { HeroBlurStatement } from "./HeroBlurStatement";

export function Hero() {
    return (
        <section className="relative w-full overflow-hidden bg-white min-h-[100svh] pt-20 sm:pt-24 pb-12 sm:pb-16 flex flex-col justify-center">

            {/* 1. Minimalist Flowing Wave Gradients with Soft Top Border Fade */}
            <div
                className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none"
                style={{
                    maskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 100%)",
                    WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 100%)"
                }}
            >
                {/* Smooth Flowing Wave Curves with Soft Feathered Contour */}
                <svg
                    className="absolute inset-0 w-full h-full object-cover opacity-50"
                    viewBox="0 0 1440 650"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                >
                    <defs>
                        {/* Soft Feather Filter to eliminate sharp vector edges along the wave crests */}
                        <filter id="heroWaveFeather" x="-10%" y="-10%" width="120%" height="120%">
                            <feGaussianBlur stdDeviation="3.5" />
                        </filter>
                        <linearGradient id="heroWaveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.22" />
                            <stop offset="45%" stopColor="#0F766E" stopOpacity="0.08" />
                            <stop offset="100%" stopColor="#D8E8E2" stopOpacity="0.02" />
                        </linearGradient>
                        <linearGradient id="heroWaveGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#0F766E" stopOpacity="0.10" />
                            <stop offset="55%" stopColor="#2DD4BF" stopOpacity="0.06" />
                            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    {/* Minimalist Top/Center Wave with Feather Filter */}
                    <path
                        d="M -100 240 C 260 150, 480 340, 880 210 C 1180 120, 1380 250, 1600 190 L 1600 650 L -100 650 Z"
                        fill="url(#heroWaveGrad1)"
                        filter="url(#heroWaveFeather)"
                    />

                    {/* Minimalist Base Layer Wave with Feather Filter */}
                    <path
                        d="M -50 380 C 340 270, 680 430, 1080 310 C 1340 240, 1490 330, 1650 290 L 1650 650 L -50 650 Z"
                        fill="url(#heroWaveGrad2)"
                        filter="url(#heroWaveFeather)"
                    />
                </svg>

                {/* Soft Top Border Dissolve into Navbar */}
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white via-white/80 to-transparent pointer-events-none" />
            </div>

            <Container className="relative z-20">
                {/* Center Focused Editorial Hero */}
                <div className="flex flex-col items-center text-center max-w-5xl mx-auto">
                    <HeroBlurStatement />
                </div>
            </Container>
        </section>
    );
}
