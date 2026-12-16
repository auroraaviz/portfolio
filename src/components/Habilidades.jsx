import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ─────────────────────────────────────────────────────────────
   HABILIDADES — actualizadas según tu CV (más reciente que el README de tu GitHub,
   que aún no incluye TypeScript, React, Next.js, Tailwind, Supabase, Docker, CI, etc.).
   Cada habilidad lleva `uso`: una línea que sale al pasar el ratón / tocar, ligada a tus
   proyectos reales. Revísalas por si quieres retocar alguna.
   ───────────────────────────────────────────────────────────── */
// Cada tarjeta tiene su PROPIA forma de constelación (el orden de `lines` es el orden en que se dibujan):
//   Frontend  → serpiente irregular con un triángulo en medio
//   Backend   → "cazo" (como la Osa Mayor): mango + caja
//   Diseño    → cometa / diamante con diagonal
//   Herramientas → cuadrilátero irregular con una cola (como Cisne o Escorpio)
const grupos = [
    {
        categoria: "Frontend", color: "#6366f1",
        skills: [
            { nombre: "HTML5 · CSS3", uso: "Base de todos mis proyectos web (con Bootstrap 5 en Turistea)", x: 11, y: 56 },
            { nombre: "JavaScript",   uso: "ES6+, Fetch API y JS vanilla",             x: 27, y: 32 },
            { nombre: "TypeScript",   uso: "Senda y ArcaneStack",                      x: 45, y: 50 },
            { nombre: "React",        uso: "Este portfolio y apps con Next.js",        x: 58, y: 20 },
            { nombre: "Next.js",      uso: "Senda y ArcaneStack",                      x: 75, y: 40 },
            { nombre: "Tailwind",     uso: "Senda y ArcaneStack",                      x: 89, y: 66 },
        ],
        // serpiente irregular con un triángulo en medio (TypeScript · React · Next.js)
        lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[2,4]],
    },
    {
        categoria: "Backend & Datos", color: "#2563eb",
        skills: [
            { nombre: "Java",        uso: "Backend de Senda y Tareando",                            x: 12, y: 62 },
            { nombre: "Spring Boot", uso: "Senda y Tareando, con Spring Security y JWT",           x: 32, y: 44 },
            { nombre: "API REST",    uso: "Senda (documentada con Swagger) y Tareando",            x: 52, y: 34 },
            { nombre: "Supabase",    uso: "Auth, PostgreSQL y Row Level Security en ArcaneStack",  x: 82, y: 32 },
            { nombre: "MySQL",       uso: "Senda, Turistea y Tareando",                            x: 84, y: 68 },
            { nombre: "PHP",         uso: "Turistea",                                              x: 56, y: 66 },
        ],
        lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]],
    },
    {
        categoria: "Diseño & UI/UX", color: "#ec4899",
        skills: [
            { nombre: "Figma",    uso: "Diseño de Turistea y Senda",                  x: 14, y: 46 },
            { nombre: "Adobe",    uso: "Illustrator, Photoshop y Premiere Pro",       x: 40, y: 22 },
            { nombre: "UI/UX",    uso: "Interfaces y sistemas visuales propios",      x: 82, y: 38 },
            { nombre: "Branding", uso: "Identidad de Turistea y Superverde",          x: 46, y: 70 },
        ],
        lines: [[0,1],[1,2],[2,3],[3,0],[1,3]],
    },
    {
        categoria: "Herramientas & DevOps", color: "#0d9488",
        skills: [
            { nombre: "Git / GitHub",    uso: "Flujo colaborativo en las prácticas (Zaitec)", x: 12, y: 34 },
            { nombre: "GitHub Actions",  uso: "CI de Senda",                                  x: 32, y: 17 },
            { nombre: "Docker",          uso: "Docker Compose en Senda",                      x: 44, y: 48 },
            { nombre: "JUnit · Mockito", uso: "38 tests de backend en Senda",                 x: 68, y: 30 },
            { nombre: "Vercel · Render", uso: "Despliegue de Senda, ArcaneStack y portfolio", x: 86, y: 62 },
            { nombre: "Postman",         uso: "Pruebas de APIs REST",                         x: 22, y: 72 },
        ],
        // cuadrilátero irregular a la izquierda y una cola que sale hacia la derecha
        lines: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,0]],
    },
];

/* ─────────────────────────────────────────────────────────────
   LENGUAJE VISUAL COMÚN: mismo cristal que el botón de contacto del Hero
   y que las etiquetas de la constelación de Proyectos (mismos acentos, bases,
   bordes y colores de texto por cielo).
   ───────────────────────────────────────────────────────────── */
const SKY_ACCENTS = { amanecer:"#f9a8d4", mediodia:"#a5b4fc", atardecer:"#5eead4", noche:"#c4b5fd" };

function getGlass(mode, hot) {
    const accent = SKY_ACCENTS[mode] || SKY_ACCENTS.noche;
    const light  = mode === "mediodia" || mode === "atardecer";
    const base   = mode === "atardecer" ? "rgba(255,255,255,0.22)"
                 : light ? "rgba(255,255,255,0.45)" : "rgba(20,6,45,0.6)";
    const [a1, a2] = hot ? ["52", "2e"] : ["38", "1a"];
    const edge = light
        ? (hot ? "rgba(255,255,255,0.95)" : mode === "atardecer" ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.75)")
        : `${accent}${hot ? "e6" : "99"}`;
    return {
        background: `linear-gradient(135deg, ${accent}${a1}, ${accent}${a2}), ${base}`,
        border: `1px solid ${edge}`,
        backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
        boxShadow: hot
            ? `0 0 22px ${accent}55, 0 6px 18px rgba(10,3,24,${light ? "0.18" : "0.3"}), inset 0 1px 0 rgba(255,255,255,${light ? "0.5" : "0.16"})`
            : `0 0 12px ${accent}2e, 0 3px 10px rgba(10,3,24,${light ? "0.12" : "0.22"}), inset 0 1px 0 rgba(255,255,255,${light ? "0.4" : "0.1"})`,
        transition: "background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease",
    };
}
const getInk = (mode) => mode === "mediodia" ? "#6443d3" : mode === "atardecer" ? "#2e1065" : "#ffffff";

// Título con degradado de la paleta, contraste medido (igual que en Proyectos)
const TITLE_GRADIENTS = {
    amanecer:  "linear-gradient(90deg,#ffffff 0%,#f9a8d4 55%,#fbcfe8 100%)",
    mediodia:  "linear-gradient(90deg,#ffffff 0%,#f5f3ff 55%,#eef2ff 100%)",
    atardecer: "linear-gradient(90deg,#ffffff 0%,#ccfbf1 50%,#5eead4 100%)",
    noche:     "linear-gradient(90deg,#ffffff 0%,#e9d5ff 50%,#c4b5fd 100%)",
};
const TITLE_SHADOW = {
    amanecer:  "drop-shadow(0 2px 8px rgba(30,5,60,0.45))",
    mediodia:  "drop-shadow(0 2px 10px rgba(46,16,101,0.6))",
    atardecer: "drop-shadow(0 2px 8px rgba(20,6,45,0.5))",
    noche:     "drop-shadow(0 0 14px rgba(167,139,250,0.35))",
};

// Estrella fugaz decorativa dentro de cada tarjeta (solo de noche)
function ShootingStar({ color }) {
    const [visible, setVisible] = useState(false);
    const [pos, setPos] = useState({ x: 0, y: 0, angle: 0 });
    useEffect(() => {
        let intervalId;
        const spawn = () => {
            setPos({ x: Math.random() * 60 + 5, y: Math.random() * 50 + 5, angle: Math.random() * 15 + 20 });
            setVisible(true);
            setTimeout(() => setVisible(false), 800);
        };
        const timeoutId = setTimeout(() => {
            intervalId = setInterval(() => { if (Math.random() > 0.4) spawn(); }, 6000);
        }, Math.random() * 2000 + 1000);
        return () => { clearTimeout(timeoutId); if (intervalId) clearInterval(intervalId); };
    }, []);
    if (!visible) return null;
    return (
        <motion.div
            initial={{ opacity: 0, scaleX: 0, x: -20 }}
            animate={{ opacity: [0, 1, 0.6, 0], scaleX: [0, 1.5, 1], x: 40 }}
            transition={{ duration: 0.7, ease: "linear" }}
            style={{
                position: "absolute", left: `${pos.x}%`, top: `${pos.y}%`,
                width: 110, height: 2, transformOrigin: "left center",
                transform: `rotate(${pos.angle}deg)`,
                background: `linear-gradient(to right, #fff, ${color}, transparent)`,
                pointerEvents: "none", zIndex: 10, borderRadius: "50%",
                filter: "drop-shadow(0 0 4px #fff)",
            }}
        />
    );
}

// Dónde abrir el tooltip para que no se salga de la tarjeta
function tooltipPosition(x, y) {
    const vertical   = y < 32 ? "bottom" : "top";
    const horizontal = x > 68 ? "right" : x < 32 ? "left" : "center";
    return { vertical, horizontal };
}

function ConstellationGroup({ grupo, gi, currentMode }) {
    const [active, setActive] = useState(null);   // estrella con tooltip abierto
    const [cardHot, setCardHot] = useState(false);
    const [seen, setSeen] = useState(false);   // true cuando la tarjeta entra en pantalla → arranca el dibujo de líneas
    const isNight = currentMode === "noche";
    const darkGlass = currentMode === "noche" || currentMode === "amanecer";
    const ink = getInk(currentMode);
    const card = getGlass(currentMode, cardHot);
    const chip = getGlass(currentMode, false);

    // Tooltip: cristal casi opaco para que se lea sobre las líneas y las etiquetas
    const tipBg   = darkGlass ? "rgba(12,4,28,0.94)" : "rgba(255,255,255,0.95)";
    const tipName = darkGlass ? "#ffffff" : "#2e1065";
    const tipUso  = darkGlass ? "rgba(225,208,255,0.95)" : "#4c1d95";

    // Intensidad de las líneas por cielo (hex de transparencia: más bajo = más suave).
    // Más suaves en los cielos claros, donde el color saturado del grupo resaltaba demasiado.
    const LINE_ALPHA = {
        noche:     { main: "b0", halo: "30" },
        amanecer:  { main: "99", halo: "28" },
        atardecer: { main: "80", halo: "20" },
        mediodia:  { main: "66", halo: "1a" },
    };
    const la = LINE_ALPHA[currentMode] || LINE_ALPHA.noche;
    const lineColor     = `${grupo.color}${la.halo}`;
    const lineColorMain = `${grupo.color}${la.main}`;

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            onViewportEnter={() => setSeen(true)}
            transition={{ delay: (gi % 2) * 0.12, duration: 0.7, ease: "easeOut" }}
        >
            {/* Cabecera: etiqueta de cristal (así se lee sobre cualquier cielo) + línea */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <span style={{
                    ...chip, display: "inline-flex", alignItems: "center", gap: 8,
                    borderRadius: 20, padding: "6px 16px", color: ink,
                    fontFamily: "'Poppins', sans-serif", fontSize: "clamp(0.95rem,1.4vw,1.1rem)", fontWeight: 700, letterSpacing: "0.5px",
                }}>
                    <span aria-hidden="true" style={{ color: grupo.color, filter: "brightness(1.15)", fontSize: "0.95em" }}>✦</span>
                    {grupo.categoria}
                </span>
                <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, ${grupo.color}80, transparent)` }} />
            </div>

            {/* Tarjeta con la constelación */}
            <div
                onMouseEnter={() => setCardHot(true)}
                onMouseLeave={() => { setCardHot(false); setActive(null); }}
                onClick={() => setActive(null)}
                style={{
                    ...card,
                    position: "relative", width: "100%",
                    height: "clamp(150px, 24dvh, 220px)",
                    borderRadius: 24, isolation: "isolate", overflow: "hidden",
                    transform: cardHot ? "translateY(-2px)" : "none",
                }}
            >
                {isNight && <ShootingStar color={grupo.color} />}

                <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", zIndex: 1 }}>
                    <defs>
                        <filter id={`glow-${gi}`} x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="3" result="blur"/>
                            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                    </defs>
                    {grupo.lines.map(([a, b], li) => {
                        const pa = grupo.skills[a], pb = grupo.skills[b];
                        if (!pa || !pb) return null;
                        return (
                            <g key={li}>
                                {/* halo suave bajo la línea */}
                                <motion.line
                                    x1={`${pa.x}%`} y1={`${pa.y}%`} x2={`${pb.x}%`} y2={`${pb.y}%`}
                                    stroke={lineColor} strokeWidth="3.5" strokeLinecap="round"
                                    initial={{ opacity: 0 }} animate={{ opacity: seen ? 1 : 0 }}
                                    transition={{ delay: li * 0.25 + 0.4, duration: 1.1 }}
                                />
                                {/* línea que se va "dibujando" de una estrella a la siguiente, despacio */}
                                <motion.line
                                    x1={`${pa.x}%`} y1={`${pa.y}%`} x2={`${pb.x}%`} y2={`${pb.y}%`}
                                    stroke={lineColorMain} strokeWidth="1.3" strokeLinecap="round"
                                    filter={isNight ? `url(#glow-${gi})` : "none"}
                                    initial={{ opacity: 0, pathLength: 0 }}
                                    animate={seen ? { opacity: 1, pathLength: 1 } : { opacity: 0, pathLength: 0 }}
                                    transition={{ delay: li * 0.25, duration: 1.5, ease: "easeOut" }}
                                />
                            </g>
                        );
                    })}
                </svg>

                {grupo.skills.map((skill, si) => {
                    const open = active === si;
                    const { vertical, horizontal } = tooltipPosition(skill.x, skill.y);
                    const tipV = vertical === "bottom" ? { top: "calc(100% + 16px)" } : { bottom: "calc(100% + 16px)" };
                    const tipH = horizontal === "left" ? { left: -6 }
                               : horizontal === "right" ? { right: -6 }
                               : { left: "50%", transform: "translateX(-50%)" };
                    return (
                        <div key={si}
                            onMouseEnter={() => setActive(si)} onMouseLeave={() => setActive(null)}
                            style={{ position: "absolute", left: `${skill.x}%`, top: `${skill.y}%`, transform: "translate(-50%, -50%)", zIndex: open ? 20 : 5 }}
                        >
                            <span className={`hb-halo${open ? " hot" : ""}`}
                                style={{ "--c": grupo.color, "--dl": `${(si * 0.35).toFixed(2)}s` }} />
                            <div style={{
                                position: "relative", width: 12, height: 12, borderRadius: "50%", zIndex: 2,
                                background: `radial-gradient(circle at 35% 35%, #ffffff 40%, ${grupo.color})`,
                                transform: open ? "scale(1.7)" : "scale(1)",
                                transition: "transform 0.22s ease, box-shadow 0.22s ease",
                                boxShadow: open ? `0 0 18px 6px ${grupo.color}, 0 0 6px 2px #fff`
                                         : isNight ? `0 0 10px 3px ${grupo.color}bb, 0 0 4px 1px #fff`
                                         : `0 2px 6px ${grupo.color}66, 0 0 2px #fff`,
                                pointerEvents: "none",
                            }} />
                            {/* Zona clicable de 40px + accesible por teclado/toque */}
                            <button type="button" aria-label={`${skill.nombre}: ${skill.uso}`}
                                onClick={(e) => { e.stopPropagation(); setActive(open ? null : si); }}
                                onFocus={() => setActive(si)} onBlur={() => setActive(null)}
                                className="hb-hit" />
                            {/* Nombre fijo, algo más grande que antes (11-12,5px) */}
                            <span style={{
                                position: "absolute", top: "calc(100% + 9px)", left: "50%", transform: "translateX(-50%)",
                                fontFamily: "'Poppins', sans-serif", fontSize: "clamp(11px, 1.15vw, 12.5px)", fontWeight: 600,
                                color: ink, whiteSpace: "nowrap", pointerEvents: "none", opacity: open ? 0 : 1, transition: "opacity 0.15s",
                            }}>{skill.nombre}</span>

                            <AnimatePresence>
                                {open && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.88 }}
                                        transition={{ duration: 0.16 }}
                                        style={{
                                            position: "absolute", ...tipV, ...tipH,
                                            width: "max-content", maxWidth: 210,
                                            background: tipBg, border: `1px solid ${grupo.color}99`, borderRadius: 12,
                                            padding: "8px 13px", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
                                            boxShadow: `0 6px 22px -4px ${grupo.color}66`, pointerEvents: "none", zIndex: 30,
                                        }}
                                    >
                                        <span style={{ display: "block", fontFamily: "'Poppins', sans-serif", fontSize: "0.9rem", fontWeight: 700, color: tipName }}>{skill.nombre}</span>
                                        <span style={{ display: "block", marginTop: 2, fontFamily: "'Poppins', sans-serif", fontSize: "0.78rem", lineHeight: 1.4, color: tipUso }}>{skill.uso}</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
}

export default function Habilidades({ sky = {} }) {
    const currentMode = sky?.label || "mediodia";
    const hint = getGlass(currentMode, false);

    return (
        <section id="habilidades" style={{
            position: "relative", width: "100%", padding: "clamp(40px,7dvh,80px) 24px",
            background: "transparent", overflow: "hidden", isolation: "isolate",
        }}>
            <style>{`
                .habilidades-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px 32px; }
                @media (max-width: 768px) { .habilidades-grid { grid-template-columns: 1fr; gap: 16px; } }
                .hb-halo {
                    position: absolute; top: 50%; left: 50%; width: 46px; height: 46px; margin: -23px 0 0 -23px;
                    border-radius: 50%; pointer-events: none;
                    background: radial-gradient(circle, var(--c) 0%, transparent 72%);
                    animation: hb-pulse 3.2s ease-in-out var(--dl) infinite;
                }
                .hb-halo.hot { animation-duration: 1.4s; }
                @keyframes hb-pulse { 0%,100% { opacity: .12; transform: scale(.9); } 50% { opacity: .45; transform: scale(1.4); } }
                .hb-hit {
                    position: absolute; top: 50%; left: 50%; width: 40px; height: 40px; margin: -20px 0 0 -20px;
                    border-radius: 50%; background: transparent; border: none; padding: 0; cursor: pointer; z-index: 3;
                }
                .hb-hit:focus-visible { outline: 2px solid #fde68a; outline-offset: 2px; }
                @media (prefers-reduced-motion: reduce) { .hb-halo { animation: none; opacity: .25; } }
            `}</style>

            <div style={{ maxWidth: 1000, margin: "0 auto" }}>
                <motion.div
                    initial={{ opacity: 0, y: -20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    style={{ textAlign: "center", marginBottom: "clamp(18px,4dvh,36px)", isolation: "isolate" }}
                >
                    <h2 style={{
                        fontFamily: "'Poppins',sans-serif", fontSize: "clamp(1.8rem, 4vw, 2.4rem)", fontWeight: 700, margin: 0,
                        letterSpacing: "clamp(4px, 1.6vw, 14px)", textTransform: "uppercase",
                        filter: TITLE_SHADOW[currentMode] || TITLE_SHADOW.noche,
                    }}>
                        <span key={currentMode} style={{
                            background: TITLE_GRADIENTS[currentMode] || TITLE_GRADIENTS.noche,
                            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                            display: "inline-block",
                        }}>Mis habilidades técnicas</span>
                    </h2>
                </motion.div>

                <div className="habilidades-grid">
                    {grupos.map((grupo, gi) => (
                        <ConstellationGroup key={grupo.categoria} grupo={grupo} gi={gi} currentMode={currentMode} />
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }}
                    style={{ textAlign: "center", marginTop: "clamp(16px,3dvh,30px)" }}
                >
                    <span style={{
                        ...hint, display: "inline-block", borderRadius: 24, padding: "10px 24px",
                        fontFamily: "'DM Mono', monospace", fontWeight: 500, color: getInk(currentMode),
                        fontSize: "clamp(12px, 1.2vw, 14px)", letterSpacing: "2px", textTransform: "uppercase", lineHeight: 1.6,
                    }}>
                        ✦ explora las estrellas ✦
                    </span>
                </motion.div>
            </div>
        </section>
    );
}