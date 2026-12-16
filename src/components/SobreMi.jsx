import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { getTheme } from "../theme";

// Contenido actualizado según el CV
const highlights = [
    { glyph: "✦", label: "Diseño propio", desc: "Logotipos, branding e interfaces en Figma e Illustrator", color: "#ec4899" },
    { glyph: "✦", label: "Frontend",       desc: "React, Next.js, TypeScript, Tailwind y Framer Motion",    color: "#8b5cf6" },
    { glyph: "✦", label: "Fullstack",      desc: "Spring Boot, PHP, MySQL, Supabase, JWT y API REST",       color: "#3b82f6" },
    { glyph: "✦", label: "Disponible",     desc: "Almería · híbrido · remoto · incorporación inmediata",    color: "#14b8a6" },
];

// 4 estrellas (una por cada highlight): ya no hay punto sobrante
const STAR_POSITIONS_DESKTOP = [
    { x: 16, y: 26 },
    { x: 60, y: 14 },
    { x: 86, y: 52 },
    { x: 40, y: 76 },
];
const STAR_POSITIONS_MOBILE = [
    { x: 24, y: 16 },
    { x: 72, y: 14 },
    { x: 80, y: 52 },
    { x: 30, y: 82 },
];

// Líneas que unen las 4 estrellas (en este orden se van dibujando)
const CONSTELLATION_LINES = [[0,1],[1,2],[2,3],[3,0],[1,3]];

const SKY_ACCENTS = { amanecer:"#f9a8d4", mediodia:"#a5b4fc", atardecer:"#5eead4", noche:"#c4b5fd" };

function useMediaQuery(q) {
    const [v, setV] = useState(() => typeof window !== "undefined" ? window.matchMedia(q).matches : false);
    useEffect(() => {
        const mq = window.matchMedia(q);
        const h = (e) => setV(e.matches);
        setV(mq.matches);
        mq.addEventListener("change", h);
        return () => mq.removeEventListener("change", h);
    }, [q]);
    return v;
}

// Fichas de cristal (pills, etiquetas y tarjeta de texto) por cielo y por posición.
//   role "top": zona alta del cielo → oscura en noche, amanecer y atardecer; clara en mediodía.
//   role "low": zona media-baja     → oscura solo en noche; blanca en amanecer, mediodía y atardecer.
// `dark` indica si el cristal es oscuro (el texto de dentro será claro) o claro (texto oscuro).
function getGlass(currentMode, role = "low") {
    const dark = role === "top"
        ? currentMode !== "mediodia"
        : currentMode === "noche";
    return dark
        ? { dark: true, bg: currentMode === "noche" ? "rgba(10,2,24,0.45)" : "rgba(10,2,24,0.55)",
            border: "1px solid rgba(255,255,255,0.2)", text: "rgba(255,250,255,0.96)",
            shadow: "0 1px 4px rgba(10,2,24,0.5)" }
        : { dark: false, bg: "rgba(255,255,255,0.58)", border: "1px solid rgba(255,255,255,0.7)",
            text: "rgba(30,5,80,0.92)", shadow: "none" };
}

/* ─────────────────────────────────────────────────────────────
   TEXTO "SOBRE MÍ" — sencillo: una pastilla y dos párrafos con las palabras clave resaltadas.
   Más grande que antes (17 a 20px) y atado también a la altura de la pantalla.
   ───────────────────────────────────────────────────────────── */
function AboutText({ currentMode, isMobile }) {
    const glass  = getGlass(currentMode, "top");
    const dark   = glass.dark;
    const accent = SKY_ACCENTS[currentMode] || SKY_ACCENTS.noche;

    const isNight = currentMode === "noche";
    const isBright = currentMode === "amanecer" || currentMode === "atardecer";
    const textColor   = isNight ? "rgba(225,208,255,0.95)" : isBright ? "rgba(255,248,251,0.97)" : "rgba(15,2,55,0.92)";
    const bodyColor   = isNight ? "rgba(218,198,255,0.88)" : isBright ? "rgba(255,248,251,0.95)" : "rgba(35,8,90,0.92)";
    const strongColor = isNight ? "#e9d5ff" : isBright ? "#fff2f8" : "rgba(80,10,180,0.95)";
    const shadow      = isBright ? "0 1px 10px rgba(30,4,40,0.55)" : "none";
    const pSize = "clamp(1.05rem,min(2.7vw,2.5dvh),1.25rem)";
    const S = (props) => <strong style={{ color: strongColor, fontWeight: 600 }} {...props} />;

    return (
        <div style={{ textAlign:"center", width:"min(640px,90vw)" }}>
            <p style={{
                display:"inline-block", margin:"0 0 16px",
                fontFamily:"'DM Mono',monospace", fontSize:"clamp(12px,1.6vw,13px)",
                letterSpacing: isMobile ? "1.5px" : "2.5px", textTransform:"uppercase",
                color: glass.text, textShadow: glass.shadow,
                background: glass.bg, backdropFilter:"blur(6px)", border: glass.border,
                borderRadius:"20px", padding: isMobile ? "6px 14px" : "7px 18px",
            }}>
                {isMobile ? "✦ desarrolladora frontend · almería" : "✦ desarrolladora web frontend · almería"}
            </p>
            <p style={{ fontFamily:"'Poppins',sans-serif", fontSize:pSize, fontWeight:500, color:textColor, textShadow:shadow, lineHeight:1.65, margin:"0 0 12px" }}>
                Desarrolladora web graduada en DAW, con experiencia real. En mis prácticas en{" "}
                <S>Zaitec</S> participé en <S>Turistea</S>, una app fullstack para agencia de viajes, en un equipo de 4 durante 11 semanas.
            </p>
            <p style={{ fontFamily:"'Poppins',sans-serif", fontSize:pSize, fontWeight:400, color:bodyColor, textShadow:shadow, lineHeight:1.65, margin:0 }}>
                Además he desplegado en producción <S>Senda</S> y <S>ArcaneStack</S>, con Next.js, Spring Boot y Supabase.
                Me especializo en <S>frontend</S>: código junto a diseño propio de interfaces, logotipos y sistemas visuales.
            </p>
        </div>
    );
}

// Variación sutil del halo pulsante por estrella
const HALO_AMPLITUDES = [1.22, 1.32, 1.16, 1.26];

function ConstellationStar({ highlight, pos, delay, isOpen, onToggle, onHoverStart, onHoverEnd, isNight, isMobile, currentMode, index, reduce }) {
    const [focus, setFocus] = useState(false);
    const sz = isOpen ? 20 : 14;
    const theme = getTheme(currentMode);
    const glass = getGlass(currentMode, "low");
    const haloAmp = HALO_AMPLITUDES[index % HALO_AMPLITUDES.length];

    const starBg     = isNight
        ? `radial-gradient(circle at 35% 35%,#ffffff,${highlight.color}cc)`
        : `radial-gradient(circle at 35% 35%,#ffffff,${highlight.color})`;
    const glowHover  = `0 0 18px 7px ${highlight.color}88,0 0 40px 14px ${highlight.color}44`;
    const glowIdle   = isNight
        ? `0 0 9px 3px ${highlight.color}66,0 0 20px 5px ${highlight.color}33`
        : `0 0 6px 2px ${highlight.color}55,0 0 14px 4px ${highlight.color}22`;
    const haloOpacity = isNight ? [0.12,0.38,0.12] : [0.08,0.28,0.08];

    // El panel se abre hacia el lado con más espacio para no salirse de pantalla
    const anchorLeft  = pos.x < 50;
    const anchorBelow = pos.y < 50;
    const panelLeft   = anchorLeft ? "0" : "auto";
    const panelRight  = !anchorLeft ? "0" : "auto";
    const panelBottom = anchorBelow ? "auto" : "calc(100% + 14px)";
    const panelTop    = anchorBelow ? "calc(100% + 14px)" : "auto";

    const panelBg  = theme.panelBg;
    const labelClr = isNight ? "#fff" : "rgba(20,4,70,0.95)";
    const descClr  = isNight ? "rgba(220,200,255,0.88)" : "rgba(45,8,100,0.85)";

    return (
        <div
            onMouseEnter={onHoverStart}
            onMouseLeave={onHoverEnd}
            style={{ position:"absolute", left:`${pos.x}%`, top:`${pos.y}%`, transform:"translate(-50%,-50%)", zIndex: isOpen ? 40 : 10 }}
        >
            <motion.div
                animate={reduce ? { opacity: 0.25, scale: 1 } : { opacity: haloOpacity, scale:[0.88, haloAmp, 0.88] }}
                transition={{ duration:3.2+delay, repeat:Infinity, ease:"easeInOut" }}
                style={{ position:"absolute", top:"50%", left:"50%", width:56, height:56, transform:"translate(-50%,-50%)", borderRadius:"50%", background:`radial-gradient(circle,${highlight.color}50 0%,transparent 70%)`, pointerEvents:"none" }}
            />
            <motion.div
                animate={reduce ? { opacity: 1 } : { scale:[1,1.2,1], opacity:[0.85,1,0.85] }}
                transition={{ duration:2.6+delay*0.4, repeat:Infinity, ease:"easeInOut" }}
                style={{
                    position:"relative", width:sz, height:sz, borderRadius:"50%",
                    background: starBg, boxShadow: isOpen ? glowHover : glowIdle,
                    transition:"width 0.22s,height 0.22s,box-shadow 0.22s", zIndex:2, pointerEvents:"none",
                }}
            />
            {/* Zona clicable/táctil de 44px y accesible por teclado */}
            <button
                type="button"
                aria-label={`${highlight.label}: ${highlight.desc}`}
                aria-expanded={isOpen}
                onClick={e => { e.stopPropagation(); onToggle(); }}
                onFocus={() => { setFocus(true); onHoverStart(); }}
                onBlur={() => { setFocus(false); onHoverEnd(); }}
                style={{
                    position:"absolute", top:"50%", left:"50%", width:44, height:44,
                    transform:"translate(-50%,-50%)", borderRadius:"50%",
                    background:"transparent", border:"none", padding:0, cursor:"pointer", zIndex:3,
                    outline: focus ? "2px solid #fde68a" : "none", outlineOffset:2,
                }}
            />
            {/* Nombre siempre visible junto a la estrella */}
            <div aria-hidden="true" style={{
                position:"absolute", top:"calc(50% + 18px)", left:"50%", transform:"translateX(-50%)",
                whiteSpace:"nowrap", pointerEvents:"none", zIndex:4,
                opacity: isOpen ? 0 : 1, transition:"opacity 0.2s",
                background: glass.bg, backdropFilter:"blur(6px)", border: glass.border,
                borderRadius:12, padding:"3px 10px",
                fontFamily:"'Poppins',sans-serif", fontSize:"clamp(12px,1.5vw,13px)", fontWeight:600,
                color: glass.text, textShadow: glass.shadow,
            }}>{highlight.label}</div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="status"
                        initial={{ opacity:0, scale:0.8, rotate:-4, y:10 }}
                        animate={{ opacity:1, scale:1, rotate:0, y:0 }}
                        exit={{ opacity:0, scale:0.85, y:6 }}
                        transition={{ type:"spring", stiffness:380, damping:24 }}
                        onClick={e => e.stopPropagation()}
                        style={{
                            position:"absolute", top:panelTop, bottom:panelBottom, left:panelLeft, right:panelRight,
                            width: isMobile ? "min(230px,72vw)" : "min(290px,72vw)",
                            background: panelBg, backdropFilter:"blur(28px)",
                            border: `1.5px solid ${highlight.color}70`,
                            borderRadius:18, overflow: "hidden",
                            boxShadow:`0 16px 44px ${highlight.color}45`,
                            zIndex:30,
                        }}
                    >
                        <button
                            type="button"
                            onClick={e => { e.stopPropagation(); onToggle(true); }}
                            aria-label="Cerrar"
                            style={{
                                position:"absolute", top:10, right:10,
                                width:30, height:30, borderRadius:"50%",
                                background: `${highlight.color}18`, border: `1px solid ${highlight.color}50`,
                                cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
                                fontFamily:"'Poppins',sans-serif", fontSize:18, lineHeight:1,
                                color: highlight.color, padding:0, zIndex:2,
                            }}
                        >×</button>
                        <div style={{ padding: isMobile ? "20px 18px 18px" : "24px 22px 22px", display:"flex", flexDirection:"column", alignItems:"center", gap:8, textAlign:"center" }}>
                            <motion.span
                                initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15, duration:0.3 }}
                                style={{ fontFamily:"'Poppins',sans-serif", fontSize:"1.2rem", fontWeight:700, color: labelClr, letterSpacing:"0.2px" }}
                            >{highlight.label}</motion.span>
                            <motion.p
                                initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.22, duration:0.3 }}
                                style={{ fontFamily:"'Poppins',sans-serif", fontSize:"0.98rem", color: descClr, lineHeight:1.6, margin:0 }}
                            >{highlight.desc}</motion.p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function SobreMi({ sky = {}, isNight: isNightProp = false, onBack }) {
    const [openStar, setOpenStar] = useState(null);
    const [pinned, setPinned]     = useState(false);
    const closeTimer = useRef(null);
    const pinnedRef  = useRef(false);
    const isMobile  = useMediaQuery("(max-width: 767px)");
    const reduce    = useReducedMotion();
    const STAR_POSITIONS = isMobile ? STAR_POSITIONS_MOBILE : STAR_POSITIONS_DESKTOP;
    const lineDelays = [0, 0.25, 0.5, 0.75, 1.0];

    const currentMode = sky?.label || (isNightProp ? "noche" : "mediodia");
    const isNight  = currentMode === "noche";
    const isBright = currentMode === "amanecer" || currentMode === "atardecer";
    const glass    = getGlass(currentMode, "low");

    const canHover = typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;
    const clearTimer = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
    const hoverStart = (i) => { clearTimer(); if (!pinned) setOpenStar(i); };
    const hoverEnd   = () => { clearTimer(); closeTimer.current = setTimeout(() => { if (!pinnedRef.current) setOpenStar(null); }, 150); };
    useEffect(() => { pinnedRef.current = pinned; }, [pinned]);
    useEffect(() => () => clearTimer(), []);

    const toggle = (i, forceClose = false) => {
        clearTimer();
        if (forceClose || (openStar === i && pinned)) { setOpenStar(null); setPinned(false); }
        else { setOpenStar(i); setPinned(true); }
    };
    const closeAll = () => { clearTimer(); setOpenStar(null); setPinned(false); };

    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape") closeAll(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const lineHalo  = isNight ? "rgba(167,139,250,0.10)" : isBright ? "rgba(30,4,25,0.18)" : "rgba(80,40,180,0.12)";
    const lineMain  = isNight ? "rgba(196,165,253,0.40)" : isBright ? "rgba(255,255,255,0.7)"  : "rgba(100,50,200,0.30)";
    const labelTop  = isNight ? "rgba(233,213,255,0.75)" : isBright ? "rgba(255,246,250,0.95)" : "rgba(255,255,255,0.96)";
    const labelTopShadow = isNight ? "0 0 18px rgba(167,139,250,0.5)" : isBright ? "0 1px 8px rgba(30,4,40,0.5)" : "0 1px 8px rgba(30,5,80,0.45)";
    const backBg    = isNight ? "rgba(5,1,18,0.65)"      : "rgba(255,255,255,0.55)";
    const backBorder= isNight ? "rgba(167,139,250,0.35)"  : "rgba(100,50,200,0.3)";
    const backColor = isNight ? "rgba(233,213,255,0.92)"  : "rgba(30,5,80,0.92)";

    return (
        <>
            <style>{`
                .sm-back {
                    position: fixed; top: 16px; right: max(16px, env(safe-area-inset-right, 16px)); z-index: 200;
                    padding: 10px 20px; min-height: 40px; border-radius: 24px;
                    background: ${backBg}; backdrop-filter: blur(14px); border: 1px solid ${backBorder};
                    color: ${backColor}; font-family: 'DM Mono', monospace; font-size: 12px;
                    letter-spacing: 1.5px; text-transform: uppercase; cursor: pointer;
                    box-shadow: 0 2px 14px rgba(109,40,217,0.25);
                }
                .sm-back:focus-visible { outline: 2px solid #fde68a; outline-offset: 3px; }
            `}</style>

            <motion.div
                key="sobremi"
                initial={{ opacity:0, scale:1.1 }}
                animate={{ opacity:1, scale:1 }}
                exit={{ opacity:0, scale:0.94, filter:"blur(6px)" }}
                transition={{ duration:0.5, ease:[0.22,1,0.36,1] }}
                style={{ position:"fixed", inset:0, zIndex:10 }}
            >
                <motion.button className="sm-back" type="button"
                    initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.4 }}
                    onClick={onBack} whileHover={{ scale:1.05, x:-2 }} whileTap={{ scale:0.96 }}>
                    ← volver
                </motion.button>

                <motion.p
                    initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.28 }}
                    style={{
                        position: "fixed", top: "clamp(22px, 3vw, 28px)", left: "50%", transform: "translateX(-50%)",
                        fontFamily: "'DM Mono',monospace", fontSize: "clamp(14px,2.4vw,16px)", letterSpacing: "4px",
                        textTransform: "uppercase", color: labelTop, textShadow: labelTopShadow,
                        pointerEvents: "none", whiteSpace: "nowrap", zIndex: 150, margin: 0,
                    }}
                >
                    ✦ sobre mí
                </motion.p>

                {/* Contenedor con scroll vertical; el wrapper interno (margin:auto) centra sin cortar la parte de arriba.
                    El relleno superior es mayor para que el texto no quede pegado arriba. */}
                <div onClick={closeAll} style={{ position:"absolute", inset:0, overflowY:"auto", overflowX:"hidden", display:"flex", flexDirection:"column", alignItems:"center", padding:"clamp(72px,12dvh,110px) 24px clamp(24px,5dvh,44px)", boxSizing:"border-box" }}>
                  <div style={{ margin:"auto 0", display:"flex", flexDirection:"column", alignItems:"center", width:"100%" }}>

                    <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3, duration:0.55 }} style={{ marginBottom:"clamp(20px,4dvh,40px)", zIndex:6 }}>
                        <AboutText currentMode={currentMode} isMobile={isMobile} />
                    </motion.div>

                <div style={{ position:"relative", width:"min(560px,90vw)", height: isMobile ? "clamp(240px,34dvh,300px)" : "clamp(210px,32dvh,320px)", flexShrink:0 }}>
                        <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:5, overflow:"visible" }}>
                            <defs>
                                <filter id="smgl2">
                                    <feGaussianBlur stdDeviation="1.5" result="b"/>
                                    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                                </filter>
                            </defs>
                            {CONSTELLATION_LINES.map(([a, b], i) => {
                                const pa = STAR_POSITIONS[a], pb = STAR_POSITIONS[b];
                                return (
                                    <g key={i}>
                                        <motion.line x1={`${pa.x}%`} y1={`${pa.y}%`} x2={`${pb.x}%`} y2={`${pb.y}%`}
                                            stroke={lineHalo} strokeWidth="3" strokeLinecap="round"
                                            initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:lineDelays[i]+0.4, duration:1.1 }} />
                                        <motion.line x1={`${pa.x}%`} y1={`${pa.y}%`} x2={`${pb.x}%`} y2={`${pb.y}%`}
                                            stroke={lineMain} strokeWidth="1.2" strokeDasharray="4 6"
                                            strokeLinecap="round" filter="url(#smgl2)"
                                            initial={{ opacity:0, pathLength:0 }} animate={{ opacity:1, pathLength:1 }}
                                            transition={{ delay:lineDelays[i], duration:1.5, ease:"easeOut" }} />
                                    </g>
                                );
                            })}
                        </svg>

                        {highlights.map((h, i) => (
                            <ConstellationStar
                                key={i} highlight={h}
                                pos={STAR_POSITIONS[i]}
                                delay={0.28 + i * 0.12}
                                isOpen={openStar === i}
                                isNight={isNight}
                                isMobile={isMobile}
                                currentMode={currentMode}
                                index={i}
                                reduce={reduce}
                                onHoverStart={() => { if (canHover) hoverStart(i); }}
                                onHoverEnd={() => { if (canHover) hoverEnd(); }}
                                onToggle={(forceClose) => toggle(i, forceClose === true)}
                            />
                        ))}
                    </div>

                    <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:1.2 }}
                        style={{
                            display: "inline-block", textAlign:"center",
                            fontFamily:"'DM Mono',monospace", fontSize:"clamp(12px,1.6vw,13px)", letterSpacing: isMobile ? "1.2px" : "2.5px", textTransform:"uppercase",
                            color: glass.text, textShadow: glass.shadow,
                            background: glass.bg, backdropFilter: "blur(6px)", border: glass.border,
                            borderRadius: "20px", padding: isMobile ? "7px 14px" : "8px 18px",
                            margin:"clamp(14px,2.5dvh,24px) 0 0", pointerEvents:"none",
                         }}>
                        {canHover ? "✦ pasa el ratón por las estrellas para descubrir más ✦" : "✦ toca las estrellas para descubrir más ✦"}
                    </motion.p>

                  </div>
                </div>
            </motion.div>
        </>
    );
}