import type { FC, ReactNode } from "react";
import { motion, useReducedMotion, type MotionStyle } from "framer-motion";
import { useSlideScroll } from "../slideScroll";

interface AnimatedCardProps {
  className: string;
  style?: MotionStyle;
  children: ReactNode;
  delay?: number;
}

/**
 * One bento card: driven by the slide's scroll inside a slide, faded in once
 * elsewhere.
 *
 * At module level on purpose. Declared inside BentoGrid it was a new component
 * type on every render, so React remounted all the cards each time.
 */
const AnimatedCard: FC<AnimatedCardProps> = ({
  className,
  style,
  children,
  delay = 0,
}) => {
  const slideProgress = useSlideScroll();
  const prefersReducedMotion = useReducedMotion();

  if (slideProgress) {
    return (
      <motion.div style={style} className={className}>
        {children}
      </motion.div>
    );
  }

  const fadeIn = prefersReducedMotion
    ? undefined
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
      };
  return (
    <motion.div
      className={className}
      {...fadeIn}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedCard;
