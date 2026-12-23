import { useRef, useState, type PointerEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion, useScroll } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { site } from '../../data/site';
import { sections, sectionMeta } from '../../data/sections';
import { useFinePointer } from '../../hooks/useMediaQuery';
import { RetroWindow } from '../../components/ui/RetroWindow';
import { Sticker } from '../../components/ui/Sticker';
import { Marquee } from '../../components/ui/Marquee';
import { CropMarks } from '../../components/decor/CropMarks';
import { FloatingSticker } from '../../components/stickers/FloatingSticker';
import { fadeUp, pasteIn, enter } from '../../lib/motion';
import { HeroWord } from './HeroWord';
import styles from './Hero.module.css';

/**
 * 01 — INÍCIO
 * Folha de rosto: nome em escala de cartaz, camada vermelha "fora de registro"
 * que reage ao cursor, recortes sobrepostos e janela leia-me.txt arrastável.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const interactive = fine && !reduce;

  // Cursor normalizado (-1..1) dentro da seção
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const sx = useSpring(nx, { stiffness: 80, damping: 18 });
  const sy = useSpring(ny, { stiffness: 80, damping: 18 });

  // Camadas com profundidades diferentes
  const misX = useTransform(sx, [-1, 1], [-14, 14]);
  const misY = useTransform(sy, [-1, 1], [-8, 8]);
  const deepX = useTransform(sx, [-1, 1], [18, -18]);
  const deepY = useTransform(sy, [-1, 1], [12, -12]);
  const nearX = useTransform(sx, [-1, 1], [-30, 30]);
  const nearY = useTransform(sy, [-1, 1], [-20, 20]);

  // ao sair da folha de rosto, as duas palavras se afastam (só com mouse e movimento liberado)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const splitL = useTransform(scrollYProgress, [0, 1], ['0vw', '-9vw']);
  const splitR = useTransform(scrollYProgress, [0, 1], ['0vw', '12vw']);

  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!interactive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    nx.set((px / r.width) * 2 - 1);
    ny.set((py / r.height) * 2 - 1);
    setCoords({ x: Math.round(px), y: Math.round(py) });
  };

  const onLeave = () => {
    nx.set(0);
    ny.set(0);
  };

  const pad = (n: number) => String(n).padStart(4, '0');

  return (
    <section
      id="inicio"
      ref={ref}
      className={styles.hero}
      aria-labelledby="hero-title"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <CropMarks inset="calc(var(--header-h) + 0.75rem) var(--gutter) 0.75rem" />

      {/* ——— Camada de fundo: recortes geométricos ——— */}
      <motion.div className={styles.bgLayer} style={interactive ? { x: deepX, y: deepY } : undefined} aria-hidden="true">
        <motion.span className={styles.wineSlab} variants={pasteIn} initial="hidden" animate="show" custom={-3} />
        <motion.span className={styles.blueChip} variants={pasteIn} initial="hidden" animate="show" custom={8} />
        <span className={styles.halftone} />
        <span className={styles.gridLines} />
      </motion.div>

      {/* ——— Cabeçalho editorial ——— */}
      <motion.div className={styles.meta} variants={fadeUp} initial="hidden" animate="show">
        <p className="mono">
          Portfólio <span className={styles.dim}>/</span> Edição {site.edition}
        </p>
        <p className={`mono ${styles.metaCenter}`}>Folha de rosto</p>
        <p className="mono">
          Nº 01 <span className={styles.dim}>—</span> {String(sections.length).padStart(2, '0')}
        </p>
      </motion.div>

      {/* ——— Nome ——— */}
      <h1 id="hero-title" className={styles.name}>
        <span className="visually-hidden">{site.name}</span>

        <motion.span className={styles.first} aria-hidden="true" style={interactive ? { x: splitL } : undefined}>
          <HeroWord word={site.firstName.toUpperCase()} delay={0.15} bleed="0.32em" playful />
        </motion.span>

        <motion.span className={styles.lastWrap} aria-hidden="true" style={interactive ? { x: splitR } : undefined}>
          {/* cópia vermelha fora de registro: chega desalinhada e "encaixa" no lugar */}
          <motion.span className={styles.lastGhost} style={interactive ? { x: misX, y: misY } : undefined}>
            <motion.span
              className={styles.ghostIn}
              initial={enter({ x: '0.22em', y: '-0.12em' })}
              animate={{ x: 0, y: 0, transition: { delay: 1.05, type: 'spring', stiffness: 260, damping: 12 } }}
            >
              <HeroWord word={site.lastName.toUpperCase()} delay={0.45} />
            </motion.span>
          </motion.span>
          <span className={styles.last}>
            <HeroWord word={site.lastName.toUpperCase()} delay={0.45} playful />
          </span>
        </motion.span>
      </h1>

      {/* ——— Áreas de atuação (índice a/b/c) ——— */}
      <motion.ul className={styles.roles} initial="hidden" animate="show" aria-label="Áreas de atuação">
        {site.roles.map((role, i) => (
          <motion.li key={role} variants={fadeUp} custom={8 + i}>
            <span className={styles.roleKey}>{String.fromCharCode(97 + i)})</span>
            {role}
          </motion.li>
        ))}
      </motion.ul>

      {/* ——— Janela leia-me ——— */}
      <motion.div
        className={styles.winSlot}
        style={interactive ? { x: nearX, y: nearY } : undefined}
        initial={enter({ opacity: 0, y: 30 })}
        animate={{ opacity: 1, y: 0, transition: { delay: 1.1, duration: 0.6 } }}
      >
        <RetroWindow
          title="leia-me.txt"
          rotate={-2.5}
          dragBounds={ref}
          tone="blue"
          status={fine ? 'arraste pela barra ↔' : 'toque em − para minimizar'}
        >
          <p className={styles.intro}>{site.intro}</p>
        </RetroWindow>
      </motion.div>

      {/* ——— Chamadas ——— */}
      <motion.div className={styles.ctaRow} variants={fadeUp} initial="hidden" animate="show" custom={12}>
        <a href="#trabalhos" className={styles.cta} data-cursor="ver">
          <span className={styles.ctaIdx}>{sectionMeta('trabalhos').num}</span>
          <span>Ver trabalhos</span>
          <ArrowRight size={18} aria-hidden="true" />
        </a>
        <a href="#contato" className={styles.ctaGhost} data-cursor="falar">
          Contato
        </a>
      </motion.div>

      <motion.div
        className={styles.stickerSlot}
        initial={enter({ scale: 0, rotate: -40 })}
        animate={{ scale: 1, rotate: 12, transition: { delay: 1.3, type: 'spring', stiffness: 160, damping: 14 } }}
      >
        <Sticker href={`#${sections[1]?.id ?? 'contato'}`} label={`Ir para ${sections[1]?.label ?? 'Contato'}`} />
      </motion.div>

      <FloatingSticker
        name="cursor"
        pos={{ top: 'calc(var(--header-h) + 19rem)', right: 'calc(var(--gutter) + 26rem)' }}
        size="clamp(4.5rem, 3rem + 3vw, 6.5rem)"
        rotate={-12}
        hideOnMobile
        delay={1.5}
      />

      {/* ——— Fita ——— */}
      <div className={styles.tape} aria-hidden="true">
        <Marquee items={[...site.roles, 'Portfólio ' + site.edition, 'João Vitor']} speed={30} />
      </div>

      {/* ——— Indicadores de interface ——— */}
      <div className={`mono ${styles.hud}`} aria-hidden="true">
        <span>
          {fine ? (
            <>
              X <b>{pad(coords.x)}</b> &nbsp;Y <b>{pad(coords.y)}</b>
            </>
          ) : (
            <>toque · role</>
          )}
        </span>
        <span className={styles.hudScroll}>
          role <span className={styles.scrollBar} />
        </span>
      </div>
    </section>
  );
}
