import { motion, type Variants } from 'motion/react';
import { REDUCED, easeOut } from '../../lib/motion';
import styles from './Hero.module.css';

interface Props {
  word: string;
  /** atraso inicial da entrada, em segundos */
  delay?: number;
  /** letras reagem ao cursor/toque (desligado na cópia fantasma) */
  playful?: boolean;
  /** respiro acima da letra (acentos) */
  bleed?: string;
  className?: string;
}

// inclinações fixas por posição: o "pulo" de cada letra é sempre o mesmo, sem sorteio
const TILT = [-7, 5, -4, 8, -6, 4, -5, 7];

const drop: Variants = REDUCED
  ? { hidden: {}, show: {} }
  : {
      hidden: ({ i }: { i: number }) => ({ y: '160%', rotate: TILT[i % TILT.length] * 0.9 }),
      show: ({ i, delay }: { i: number; delay: number }) => ({
        y: '0%',
        rotate: 0,
        transition: { duration: 0.95, ease: easeOut, delay: delay + i * 0.07 },
      }),
    };

/**
 * Palavra do cartaz, letra a letra: cada letra sobe de dentro da própria máscara
 * (entrada em cascata) e, depois, pula quando o cursor passa ou o dedo toca.
 */
export function HeroWord({ word, delay = 0, playful = false, bleed, className }: Props) {
  const letters = [...word];
  const hop = playful && !REDUCED;

  return (
    <span className={`${styles.word} ${className ?? ''}`} aria-hidden="true">
      {letters.map((ch, i) => (
        <motion.span
          key={i}
          className={`${styles.letter} ${hop ? styles.letterLive : ''}`}
          tabIndex={hop ? -1 : undefined}
          whileHover={hop ? { y: '-9%', rotate: TILT[i % TILT.length], transition: { type: 'spring', stiffness: 420, damping: 11 } } : undefined}
          whileTap={hop ? { y: '-14%', scale: 0.96, rotate: -TILT[i % TILT.length] } : undefined}
        >
          <span className={styles.letterMask} style={bleed ? { paddingTop: bleed, marginTop: `-${bleed}` } : undefined}>
            <motion.span
              className={styles.letterInk}
              variants={drop}
              custom={{ i, delay }}
              initial="hidden"
              animate="show"
            >
              {ch === ' ' ? '\u00a0' : ch}
            </motion.span>
          </span>
        </motion.span>
      ))}
    </span>
  );
}
