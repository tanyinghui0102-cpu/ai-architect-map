"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TextGenerateEffectProps {
  words: string;
  className?: string;
}

export function TextGenerateEffect({ words, className }: TextGenerateEffectProps) {
  const parts = words.split(" ");

  return (
    <span className={cn("inline", className)}>
      {parts.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: i * 0.08 }}
          className="inline-block"
        >
          {word}
          {i < parts.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </span>
  );
}
