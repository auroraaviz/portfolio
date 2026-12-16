import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// Color de acento que cambia según el modo de cielo activo.
const SKY_ACCENTS = {
    amanecer:  "#f9a8d4",
    mediodia:  "#a5b4fc",
    atardecer: "#5eead4",
    noche:     "#c4b5fd",
};

export default function Hero({ sky = {}, onNameClick }) {
    const [hoverBtn, setHoverBtn]   = useState(false);
    const [focusBtn, setFocusBtn]   = useState(false);
    const [scrolled, setScrolled]   = useState(false);
    const [hoverName, setHoverName] = useState(false);
    //clicked: animación de desvanecer del nombre antes de ir a sobremi
    const [clicked, setClicked]     = useState(false);
    const label  = sky?.label || "noche";
    const accent = SKY_ACCENTS[label] || SKY_ACCENTS.noche;

    const isDay = label === "mediodia";

    // COLORES DE TEXTO: exactamente los originales en los 4 cielos.
    const cDW   = "#e9d5ff";
    const cHint = isDay ? "#2e1065" : "#f4f1ff";   // como en tu versión inicial
    const cSub  = "#f5f0ff";

    // Realce sutil: una sombra suave y difuminada (sin contorno) que se suma a tus sombras
    // originales. Solo en mediodía y atardecer, que son los cielos claros.
    const soft = label === "mediodia" || label === "atardecer";
    const softShadow = ",0 1px 2px rgba(30,11,54,0.55),0 3px 12px rgba(30,11,54,0.4)";
    const outlineFx  = soft ? " drop-shadow(0 2px 8px rgba(46,16,101,0.45))" : "";

    const shDW   = `0 0 20px ${accent}cc,0 1px 3px rgba(0,0,0,0.6)` + (soft ? softShadow : "");
    const shHint = (isDay ? "0 0 12px rgba(255,255,255,0.8)" : "0 0 18px rgba(111,63,255,0.6)")
                 + (label === "atardecer" ? softShadow : "");
    const shSub  = "0 1px 4px rgba(0,0,0,0.55),0 0 24px rgba(109,40,217,0.4)" + (soft ? softShadow : "");
    const nameGradient = `linear-gradient(135deg, #ffffff 55%, ${accent} 130%)`;

    // Indicador de scroll: tu color original, algo más grande y opaco
    const cScroll  = "rgba(245,238,255,0.8)";
    const shScroll = "0 1px 3px rgba(10,3,24,0.7)";

    // Botón de contacto: cristal translúcido con un tinte suave del acento de cada cielo.
    //   amanecer y noche → cristal OSCURO con texto blanco (contraste 8,5 y 12,5).
    //   mediodía y atardecer → cristal CLARO con texto violeta oscuro, para que se funda
    //   con el cielo claro en vez de verse como una mancha oscura (contraste ~7,5 en mediodía con #4c1d95 y ~6,4 en atardecer).
    // Mínimo AA: 4,5. Medido con el peor fondo del degradado.
    const lightBtn = label === "mediodia" || label === "atardecer";
    // Atardecer: base más translúcida (0,22) para que deje ver más el cielo. Mediodía: 0,45.
    const btnBase  = label === "atardecer" ? "rgba(255,255,255,0.22)"
                   : lightBtn ? "rgba(255,255,255,0.45)" : "rgba(20,6,45,0.6)";
    const btnGlass = (a1, a2) => `linear-gradient(135deg, ${accent}${a1}, ${accent}${a2}), ${btnBase}`;
    const btnBg    = hoverBtn ? btnGlass("52", "2e") : btnGlass("38", "1a");
    // Texto: en mediodía, el violeta oscuro del propio cielo (#4c1d95, familia del #7c3aed de arriba).
    const btnText  = label === "mediodia" ? "#6443d3" : label === "atardecer" ? "#2e1065" : "#ffffff";
    const btnEdge  = lightBtn
        ? (hoverBtn ? "rgba(255,255,255,0.95)" : label === "atardecer" ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.75)")
        : `${accent}${hoverBtn ? "e6" : "99"}`;

    // Oculta el indicador de scroll en cuanto se empieza a bajar.
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 60);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Al pulsar el nombre: dispara la animación de salida y va sobre mi
    // El segundo setTimeout solo resetea el
    // estado `clicked` por si el usuario vuelve atrás rápido.
    const handleNameClick = () => {
        if (clicked) return;
        setClicked(true);
        setTimeout(() => {
            onNameClick?.();
            setTimeout(() => setClicked(false), 300);
        }, 420);
    };

    // Scroll suave a #contacto (respeta prefers-reduced-motion).
    // Si el elemento no existe, deja que el enlace funcione normal.
    const handleContactClick = (e) => {
        const el = document.getElementById("contacto");
        if (!el) return;
        e.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    };

    const fx = (blur, state) => {
    const hover = state === "hover";
    return [
        `blur(${blur}px)`,
        `drop-shadow(0 2px ${hover ? 10 : 6}px ${hover ? "rgba(196,165,253,0.6)" : "rgba(167,139,250,0.4)"})`,
        `drop-shadow(0 0 ${hover ? 18 : 10}px ${accent}${hover ? "88" : "55"})`,
        `drop-shadow(0 2px 8px rgba(46,16,101,${soft ? 0.45 : 0}))`,
    ].join(" ");
};

    return (
        <div style={{
            position: "relative", width: "100%", minHeight: "100dvh",
            display: "flex", alignItems: "center", justifyContent: "center",
            overflowX: "clip",
        }}>
            <div style={{ position: "relative", textAlign: "center", zIndex: 10, padding: "0 20px", marginTop: "-4vh" }}>

                {/* Antes 11px. Ahora entre ~14px y ~19px */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    style={{
                        fontFamily: "'DM Mono',monospace",
                        fontSize: "clamp(0.9rem, 2.4vw, 1.2rem)",
                        fontWeight: 500,
                        letterSpacing: "clamp(3px, 1vw, 6px)",
                        color: cDW, marginBottom: "16px", textTransform: "uppercase",
                        textShadow: shDW,
                    }}
                >
                    Desarrollo Web
                </motion.p>

                {/* El gradiente se aplica en un <span> interno para evitar un bug de compositing en Chromium
                al combinar `filter` animado con `background-clip: text`. */}
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={clicked
                        ? { opacity: 0, scale: 1.18, filter: "blur(12px)" }
                        : { opacity: 1, y: 0, scale: hoverName ? 1.035 : 1,
                            // El filter se construye como array→join 
                            // evita errores de sintaxis, evita bugs silenciosos
                            // y hace el codigo mas fácil de entender.
                            filter: hoverName
                                ? [
                                    "blur(0px)",
                                    "drop-shadow(0 2px 10px rgba(196,165,253,0.6))",
                                    `drop-shadow(0 0 18px ${accent}88)`,
                                  ].join(" ") + outlineFx
                                : [
                                    "blur(0px)",
                                    "drop-shadow(0 2px 6px rgba(167,139,250,0.4))",
                                    `drop-shadow(0 0 10px ${accent}55)`,
                                  ].join(" ") + outlineFx
                          }
                    }
                    transition={clicked
                        ? { duration: 0.42, ease: [0.4, 0, 0.2, 1] }
                        : { opacity: { delay: 0.4, duration: 0.6 }, scale: { duration: 0.3 }, filter: { duration: 0.3 } }
                    }
                    onClick={handleNameClick}
                    onMouseEnter={() => setHoverName(true)}
                    onMouseLeave={() => setHoverName(false)}
                    style={{
                        fontSize: "clamp(3rem,9vw,6rem)",
                        lineHeight: 1.05, marginBottom: "10px",
                        fontFamily: "'Syncopate', sans-serif",
                        fontWeight: "400",
                        textTransform: "uppercase",
                        letterSpacing: hoverName ? "9px" : "3px",
                        cursor: "pointer", userSelect: "none",
                        transition: "letter-spacing 0.45s cubic-bezier(0.25,0.46,0.45,0.94)",
                    }}
                >
                    <span style={{
                        display: "inline-block",
                        //uso background image para evitar que react sobreescriba propiedades y cause parpadeos o glitches.
                        backgroundImage: nameGradient,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        //forzamos a span a su propia capa para aislarlo de las animaciones del padre 
                        transform: "translateZ(0)",
                        willChange: "transform",
                        isolation: "isolate",
                    }}>
                        Aurora Ávila
                    </span>
                </motion.h1>

                {/* Antes 12px. Ahora entre ~15px y ~19px, con más peso */}
                <p
                    className={`hint-text${clicked ? " clicked" : ""}`}
                    style={{
                        fontFamily: "'DM Mono',monospace",
                        fontSize: "clamp(0.95rem, 2.6vw, 1.2rem)",
                        fontWeight: 500,
                        letterSpacing: "clamp(2px, 0.8vw, 4px)",
                        textTransform: "uppercase", marginBottom: "clamp(14px, 3vw, 22px)",
                        pointerEvents: "none", transition: "all 0.4s ease",
                        color: cHint,
                        textShadow: shHint,
                    }}
                >
                    ✦ pulsa para conocerme ✦
                </p>

                {/* Antes 300 de grosor y ~16px; ahora 400 y hasta ~22px */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: clicked ? 0 : 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    style={{
                        fontSize: "clamp(1.05rem, 2.8vw, 1.4rem)", color: cSub,
                        maxWidth: "640px", margin: "0 auto clamp(24px, 5vw, 40px)", lineHeight: 1.5,
                        fontFamily: "'Poppins',sans-serif", fontWeight: "400", letterSpacing: "0.3px",
                        textShadow: shSub,
                    }}
                >
                    Frontend · React · Next.js · UI/UX
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: clicked ? 0 : 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                >
                    <a
                        href="#contacto"
                        onClick={handleContactClick}
                        onMouseEnter={() => setHoverBtn(true)}
                        onMouseLeave={() => setHoverBtn(false)}
                        onFocus={() => setFocusBtn(true)}
                        onBlur={() => setFocusBtn(false)}
                        style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px",
                            minHeight: "52px",
                            padding: "12px clamp(30px, 8vw, 52px)",
                            borderRadius: "40px",
                            border: `1.5px solid ${btnEdge}`,
                            background: btnBg,
                            backdropFilter: "blur(14px)",
                            WebkitBackdropFilter: "blur(14px)",
                            color: btnText,
                            textDecoration: "none",
                            fontFamily: "'DM Mono',monospace",
                            fontSize: "clamp(0.95rem, 2.4vw, 1.1rem)", fontWeight: "500",
                            letterSpacing: "3px", textTransform: "uppercase",
                            transition: "transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease, border-color 0.3s ease",
                            transform: hoverBtn ? "translateY(-2px) scale(1.03)" : "none",
                            outline: focusBtn ? `3px solid ${lightBtn ? "#6d28d9" : "#fde68a"}` : "none",
                            outlineOffset: "4px",
                            boxShadow: hoverBtn
                                ? `0 0 28px ${accent}55, 0 6px 18px rgba(10,3,24,${lightBtn ? "0.18" : "0.3"}), inset 0 1px 0 rgba(255,255,255,${lightBtn ? "0.5" : "0.16"})`
                                : `0 0 14px ${accent}2e, 0 3px 10px rgba(10,3,24,${lightBtn ? "0.12" : "0.22"}), inset 0 1px 0 rgba(255,255,255,${lightBtn ? "0.4" : "0.1"})`,
                        }}
                    >
                        contacto
                        <span aria-hidden="true" style={{
                            transition: "transform 0.3s ease",
                            transform: hoverBtn ? "translateX(4px)" : "translateX(0)",
                            display: "inline-block",
                            fontSize: "0.85em",
                        }}>✦</span>
                    </a>
                </motion.div>
            </div>

             {/* Indicador de scroll, oculto al bajar o al pulsar el nombre (clicked) */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: scrolled || clicked ? 0 : 1 }}
                transition={{ delay: 1.8, duration: 0.6 }}
                style={{ position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", pointerEvents: "none" }}
            >
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: cScroll, textShadow: shScroll }}>scroll</span>
                <div style={{ width: "1px", height: "32px", background: "rgba(196,165,253,0.35)", position: "relative", overflow: "hidden" }}>
                    <motion.div animate={{ y: ["-100%","200%"] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "50%", background: accent }} />
                </div>
            </motion.div>
        </div>
    );
}