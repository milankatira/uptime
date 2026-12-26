"use client";
import { domAnimation, LazyMotion } from "motion/react";

/** Loads only the animation features the landing page uses. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
    return (
        <LazyMotion features={domAnimation} strict>
            {children}
        </LazyMotion>
    );
}
