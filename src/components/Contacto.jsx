import { useState } from "react";
import { motion } from "framer-motion";

//array con todos los datos de contacto
const contactLinks = [
    { label: "Email",    icon: "mail",     value: "auroraavilaizquierdo@gmail.com", href: "mailto:auroraavilaizquierdo@gmail.com", main: true },
    { label: "LinkedIn", icon: "linkedin", value: "aurora-avila-dev",               href: "https://linkedin.com/in/aurora-avila-dev" },
    { label: "GitHub",   icon: "github",   value: "auroraaviz",                     href: "https://github.com/auroraaviz" },
    { label: "Teléfono", icon: "phone",    value: "627 355 118",                    href: "tel:+34627355118" },
];

/* Iconos SVG incrustados (estilo Feather, licencia MIT): sin descargas ni dependencias.
   Usan `currentColor`, así que toman automáticamente el color de cada cielo. */
const ICONS = {
    mail: (<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>),
    linkedin: (<><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>),
    github: (<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />),
    phone: (<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />),
};
function ContactIcon({ name, size = 22 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONS[name]}
        </svg>
    );
}

/* ─────────────────────────────────────────────────────────────
   LENGUAJE VISUAL COMÚN: mismo cristal que el botón de contacto del Hero,
   las etiquetas de Proyectos y las tarjetas de Habilidades.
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

// Título con degradado de la paleta, contraste medido (igual que en Proyectos y Habilidades)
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

export default function Contacto({ sky = {} }) {
    const [hover, setHover] = useState(null);
    const currentMode = sky?.label || "mediodia";
    const accent = SKY_ACCENTS[currentMode] || SKY_ACCENTS.noche;
    const light  = currentMode === "mediodia" || currentMode === "atardecer";
    const ink    = getInk(currentMode);
    // etiqueta pequeña: acento en cielos oscuros, tinta en cielos claros (para no perder contraste)
    const labelColor = light ? ink : accent;
    const pill = getGlass(currentMode, false);

    return (
        <section id="contacto" style={{
            position: "relative", width: "100%", minHeight: "100dvh", boxSizing: "border-box",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            padding: "clamp(40px,8dvh,80px) 24px clamp(32px,6dvh,64px)",
            background: "transparent", overflow: "hidden",
        }}>
            <style>{`
                .ct-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
                .ct-main { grid-column: 1 / -1; }
                @media (max-width: 640px) {
                    .ct-grid { grid-template-columns: 1fr; gap: 12px; }
                }
                .ct-card:focus-visible { outline: 2px solid #fde68a; outline-offset: 3px; }
                .ct-halo {
                    position: absolute; inset: -10px; border-radius: 50%; pointer-events: none;
                    background: radial-gradient(circle, var(--c) 0%, transparent 70%);
                    animation: ct-pulse 3.4s ease-in-out var(--dl) infinite;
                }
                @keyframes ct-pulse { 0%,100% { opacity: .15; transform: scale(.85); } 50% { opacity: .5; transform: scale(1.2); } }
                @media (prefers-reduced-motion: reduce) { .ct-halo { animation: none; opacity: .3; } }
            `}</style>

            <div style={{ width: "100%", maxWidth: 760, position: "relative" }}>

                {/* Título + subtítulo */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    style={{ textAlign: "center", marginBottom: "clamp(20px,4dvh,40px)", isolation: "isolate" }}
                >
                    <h2 style={{
                        fontFamily: "'Poppins',sans-serif", fontSize: "clamp(1.8rem, 4vw, 2.4rem)", fontWeight: 700,
                        margin: "0 0 clamp(10px,2dvh,16px)", letterSpacing: "clamp(4px, 1.6vw, 14px)", textTransform: "uppercase",
                        filter: TITLE_SHADOW[currentMode] || TITLE_SHADOW.noche,
                    }}>
                        <span key={currentMode} style={{
                            background: TITLE_GRADIENTS[currentMode] || TITLE_GRADIENTS.noche,
                            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                            display: "inline-block",
                        }}>Hablemos</span>
                    </h2>
                    <span style={{
                        ...pill, display: "inline-block", borderRadius: 24, padding: "8px 20px", color: ink,
                        fontFamily: "'DM Mono', monospace", fontWeight: 500, lineHeight: 1.6,
                        fontSize: "clamp(12px, 1.2vw, 14px)", letterSpacing: "2px", textTransform: "uppercase",
                    }}>
                        ✦ almería · híbrido o remoto ✦
                    </span>
                </motion.div>

                {/* Tarjetas: el email (la vía principal) ocupa toda la fila */}
                <div className="ct-grid">
                    {contactLinks.map((link, i) => {
                        const hot = hover === i;
                        const external = link.href.startsWith("http");
                        return (
                            <motion.a
                                key={link.label}
                                className={`ct-card${link.main ? " ct-main" : ""}`}
                                href={link.href}
                                target={external ? "_blank" : undefined}
                                rel="noopener noreferrer"
                                aria-label={`${link.label}: ${link.value}${external ? " (se abre en una pestaña nueva)" : ""}`}
                                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                                transition={{ delay: i * 0.1, duration: 0.5 }}
                                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                                onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                                style={{
                                    ...getGlass(currentMode, hot),
                                    display: "flex", alignItems: "center", gap: 16,
                                    padding: "1rem clamp(1rem, 3vw, 1.5rem)", borderRadius: 20,
                                    textDecoration: "none", minWidth: 0,
                                    transform: hot ? "translateY(-3px)" : "none",
                                }}
                            >
                                {/* Icono propio de cada medio de contacto */}
                                <div style={{
                                    position: "relative", width: 46, height: 46, borderRadius: "50%", flexShrink: 0,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    background: light ? "rgba(255,255,255,0.5)" : `${accent}22`,
                                    border: `1px solid ${light ? ink + "55" : accent + "66"}`,
                                    boxShadow: hot ? `0 0 18px 5px ${accent}55` : "none",
                                    transition: "box-shadow 0.3s ease",
                                }}>
                                    <span className="ct-halo" style={{ "--c": light ? "#8b5cf6" : accent, "--dl": `${i * 0.4}s` }} />
                                    <span style={{
                                        position: "relative", display: "flex",
                                        color: light ? ink : accent,
                                        filter: hot && !light ? `drop-shadow(0 0 6px ${accent})` : "none",
                                        transition: "filter 0.3s ease",
                                    }}><ContactIcon name={link.icon} /></span>
                                </div>

                                {/* Texto */}
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <p style={{
                                        fontFamily: "'DM Mono', monospace", fontSize: 12, fontWeight: 500, letterSpacing: "2px",
                                        textTransform: "uppercase", color: labelColor, margin: "0 0 4px",
                                    }}>{link.label}</p>
                                    <p style={{
                                        fontFamily: "'Poppins', sans-serif", fontSize: "clamp(0.95rem, 1.3vw, 1.05rem)", fontWeight: 600,
                                        color: ink, margin: 0, overflowWrap: "anywhere", lineHeight: 1.35,
                                    }}>{link.value}</p>
                                </div>

                                {/* Flecha: indica que es pulsable y se mueve al pasar el ratón */}
                                <span aria-hidden="true" style={{
                                    flexShrink: 0, fontFamily: "'DM Mono', monospace", fontSize: 18, color: ink,
                                    opacity: hot ? 1 : 0.6, transform: hot ? "translate(2px,-2px)" : "none",
                                    transition: "opacity 0.3s ease, transform 0.3s ease",
                                }}>{external || link.main ? "↗" : "→"}</span>
                            </motion.a>
                        );
                    })}
                </div>

                {/* Pie */}
                <motion.div
                    initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.5 }}
                    style={{ textAlign: "center", marginTop: "clamp(24px,5dvh,48px)" }}
                >
                    <span style={{
                        ...pill, display: "inline-block", borderRadius: 20, padding: "6px 16px", color: ink,
                        fontFamily: "'DM Mono', monospace", fontSize: "clamp(11px,1.1vw,12.5px)", letterSpacing: "1.8px", textTransform: "uppercase",
                    }}>
                        Aurora Ávila Izquierdo · 2026 · hecho con React
                    </span>
                </motion.div>
            </div>
        </section>
    );
}