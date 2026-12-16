import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { getTheme } from "../theme";

/* ─────────────────────────────────────────────────────────────
   PROYECTOS DESTACADOS
   Solo los 4 más relevantes (antes eran 7). Quedan fuera Zapatillas, Menta,
   DavanteDent y Tareando: siguen en tu GitHub y la sección enlaza a ellos.
   Para cambiar la selección, edita este array.

   CAPTURAS: `image: null` dibuja una cabecera decorativa con el color del proyecto.
   Cuando tengas capturas, ponlas en public/projects/ y escribe aquí la ruta,
   por ejemplo: image: "/projects/senda.webp"  (unos 800×300, menos de 100 KB).
   ───────────────────────────────────────────────────────────── */
const PROJECTS = [
    {
        id: 0, number: "01", name: "Senda", tag: "En producción · Fullstack",
        description: "Organiza proyectos académicos grandes por fases con peso, progreso ponderado y estados automáticos. 63 tests y CI.",
        stack: ["Next.js", "TypeScript", "Spring Boot", "MySQL"],
        github: "https://github.com/auroraaviz/senda",
        demo: "https://senda-chi.vercel.app/",
        color: "#14b8a6", image: "/senda.webp",
        starX: 16, starY: 36, mobileStarX: 24, mobileStarY: 22,
    },
    {
        id: 1, number: "02", name: "ArcaneStack", tag: "En producción · Fullstack",
        description: "Gestor de mazos de Magic con búsqueda en Scryfall, reglas validadas en servidor y datos aislados por usuario.",
        stack: ["Next.js", "TypeScript", "Supabase", "Tailwind"],
        github: "https://github.com/auroraaviz/arcanestack",
        demo: "https://arcanestack.vercel.app",
        color: "#8b5cf6", image: null,
        starX: 44, starY: 14, mobileStarX: 74, mobileStarY: 16,
    },
    {
        id: 2, number: "03", name: "Turistea", tag: "Prácticas · Equipo de 4",
        description: "Agencia de viajes fullstack en equipo: reservas, pago, facturas PDF y panel admin. Branding e interfaz propios.",
        stack: ["PHP", "MySQL", "JavaScript", "Bootstrap 5"],
        github: "https://github.com/auroraaviz/turistea-agencia-viajes",
        demo: "https://turistea.infinityfreeapp.com/index.html?i=1",
        color: "#3b82f6", image: "/turistea.webp",
        starX: 82, starY: 34, mobileStarX: 76, mobileStarY: 50,
    },
    {
        id: 3, number: "04", name: "Superverde", tag: "Diseño de marca",
        description: "Supermercado vegano online con identidad de marca, banners y maquetación diseñados desde cero.",
        stack: ["HTML5", "CSS3", "JavaScript"],
        github: "https://github.com/auroraaviz/superverde_SupermercadoVegano",
        demo: "https://auroraaviz.github.io/superverde_SupermercadoVegano/",
        color: "#22c55e", image: "/superverde.webp",
        starX: 62, starY: 76, mobileStarX: 48, mobileStarY: 82,
    },
];

// Quinta estrella: no es un proyecto, es el enlace a tu GitHub (ver GithubStar)
const DECOR = { starX: 30, starY: 78, mobileStarX: 20, mobileStarY: 62 };

// Índices 0-3 = proyectos, 4 = estrella decorativa
const LINES = [[0,1],[1,2],[2,3],[0,4],[4,3],[1,3]];

const MORE_URL = "https://github.com/auroraaviz?tab=repositories";

// Título: degradados con los colores de la paleta de cada cielo, medidos contra el fondo
// de la zona alta de la pantalla. Peor contraste por parada:
//   amanecer 9,4+ · atardecer 6,7+ · noche 11+ · mediodía ~3,3 (texto grande: mínimo 3,0;
//   con letras claras sobre ese violeta medio es lo máximo que se puede)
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

//colores de las pills del stack en modos claros
const stackColorsLight = {
    "PHP":        { bg:"rgba(109,40,217,0.18)", border:"rgba(139,92,246,0.5)",  text:"rgba(55,8,130,0.95)" },
    "MySQL":      { bg:"rgba(29,78,216,0.14)",  border:"rgba(59,130,246,0.45)", text:"rgba(10,38,130,0.95)" },
    "JavaScript": { bg:"rgba(133,77,14,0.14)",  border:"rgba(202,138,4,0.45)",  text:"rgba(95,48,0,0.95)"  },
    "Bootstrap 5":{ bg:"rgba(109,40,217,0.14)", border:"rgba(139,92,246,0.4)",  text:"rgba(55,8,130,0.9)"  },
    "HTML5":      { bg:"rgba(154,52,18,0.14)",  border:"rgba(234,88,12,0.4)",   text:"rgba(115,38,0,0.95)" },
    "CSS3":       { bg:"rgba(3,105,161,0.14)",  border:"rgba(14,165,233,0.4)",  text:"rgba(4,65,115,0.95)" },
    "Spring Boot":{ bg:"rgba(21,128,61,0.15)",  border:"rgba(34,197,94,0.45)",  text:"rgba(15,80,40,0.95)"  },
    "Next.js":    { bg:"rgba(30,30,60,0.12)",   border:"rgba(60,60,110,0.4)",   text:"rgba(25,25,70,0.95)"  },
    "TypeScript": { bg:"rgba(29,78,216,0.14)",  border:"rgba(59,130,246,0.45)", text:"rgba(10,38,130,0.95)" },
    "Supabase":   { bg:"rgba(21,128,61,0.15)",  border:"rgba(34,197,94,0.45)",  text:"rgba(15,80,40,0.95)"  },
    "Tailwind":   { bg:"rgba(15,118,110,0.14)", border:"rgba(20,184,166,0.4)",  text:"rgba(8,70,65,0.95)"   },
};

function useMediaQuery(query) {
    const [v, setV] = useState(() => typeof window !== "undefined" ? window.matchMedia(query).matches : false);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const h = (e) => setV(e.matches);
        setV(mq.matches);
        mq.addEventListener("change", h);
        return () => mq.removeEventListener("change", h);
    }, [query]);
    return v;
}

//estrella fugaz decorativa
function ShootingStar({ color }) {
    const [visible, setVisible] = useState(false);
    const [pos, setPos] = useState({ x:0, y:0, angle:0 });
    useEffect(() => {
        let iv;
        const spawn = () => {
            setPos({ x:Math.random()*75+5, y:Math.random()*25+3, angle:Math.random()*20+18 });
            setVisible(true);
            setTimeout(() => setVisible(false), 750);
        };
        const t = setTimeout(() => {
            spawn();
            iv = setInterval(() => { if (Math.random()>0.35) spawn(); }, Math.random()*9000+7000);
        }, Math.random()*4000+2000);
        return () => { clearTimeout(t); clearInterval(iv); };
    }, []);
    if (!visible) return null;
    return (
        <motion.div
            initial={{ opacity:0, scaleX:0 }}
            animate={{ opacity:[0,1,0.6,0], scaleX:[0,1,1] }}
            transition={{ duration:0.65, ease:"easeOut" }}
            style={{
                position:"absolute", left:`${pos.x}%`, top:`${pos.y}%`,
                width:100, height:1.5, transformOrigin:"left center",
                transform:`rotate(${pos.angle}deg)`,
                background:`linear-gradient(to right,${color},transparent)`,
                pointerEvents:"none", zIndex:1, borderRadius:"1px",
            }}
        />
    );
}

//Pastilla de tecnología dentro del panel
function StackPill({ tech, dark }) {
    const c = stackColorsLight[tech] || { bg:"rgba(109,40,217,0.12)", border:"rgba(139,92,246,0.4)", text:"rgba(55,8,130,0.9)" };
    if (dark) {
        return (
            <span style={{ padding:"4px 11px", borderRadius:"20px",
                background:"rgba(139,92,246,0.32)", border:"1px solid rgba(167,139,250,0.5)",
                fontFamily:"'DM Mono',monospace", fontSize:"11px", color:"#ede9fe" }}>{tech}</span>
        );
    }
    return (
        <span style={{
            padding:"4px 11px", borderRadius:"20px",
            background:c.bg, border:`1px solid ${c.border}`,
            fontFamily:"'DM Mono',monospace", fontSize:"11px", fontWeight:"500",
            color:c.text, letterSpacing:"0.2px", display:"inline-block",
        }}>{tech}</span>
    );
}

// Cabecera visual del panel: captura real si existe; si no, una mini maqueta con el color del proyecto
function PanelBanner({ p }) {
    return (
        <div style={{ position:"relative", height:84, borderRadius:12, overflow:"hidden", flexShrink:0,
            border:`1px solid ${p.color}55` }}>
            {p.image ? (
                <img src={p.image} alt={`Captura de ${p.name}`} loading="lazy"
                    style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:"top" }} />
            ) : (
                <div style={{ position:"absolute", inset:0,
                    background:`radial-gradient(circle at 20% 30%, ${p.color}cc 0%, transparent 60%), linear-gradient(135deg, ${p.color}66, #1a0a3a)` }}>
                    <div style={{ position:"absolute", right:12, top:12, bottom:-8, width:"52%", borderRadius:"10px 10px 0 0",
                        background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.28)", borderBottom:"none" }}>
                        <div style={{ display:"flex", gap:4, padding:"6px 8px" }}>
                            {[0,1,2].map(i => <span key={i} style={{ width:5, height:5, borderRadius:"50%", background:"rgba(255,255,255,0.55)" }} />)}
                        </div>
                        <div style={{ margin:"2px 8px", height:6, width:"70%", borderRadius:3, background:"rgba(255,255,255,0.5)" }} />
                        <div style={{ margin:"6px 8px", height:6, width:"45%", borderRadius:3, background:"rgba(255,255,255,0.3)" }} />
                    </div>
                </div>
            )}
        </div>
    );
}

// Contenido del panel de detalle
function PanelContent({ p, theme }) {
    const dark = theme.dark;
    const numberColor = dark ? "rgba(196,165,253,0.8)" : theme.tagColor;
    const nameColor   = dark ? "#fff" : "rgba(20,10,45,0.95)";
    const descColor   = dark ? "rgba(225,208,255,0.95)" : "rgba(45,30,75,0.9)";
    const btnBorder   = dark ? "rgba(167,139,250,0.55)" : theme.panelBorder;
    const btnBg       = dark ? "rgba(109,40,217,0.32)" : "rgba(120,90,200,0.1)";
    const btnBgStrong = dark ? "rgba(139,92,246,0.55)"  : `${p.color}33`;
    const btnText     = dark ? "#f5eeff" : "rgba(40,20,90,0.95)";
    const linkBase = {
        flex:1, display:"inline-flex", alignItems:"center", justifyContent:"center", minHeight:40,
        borderRadius:12, textDecoration:"none", fontFamily:"'Poppins',sans-serif", fontSize:13, fontWeight:600,
        border:`1px solid ${btnBorder}`, color:btnText,
    };
    return (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            <PanelBanner p={p} />
            <div style={{ display:"flex", alignItems:"baseline", gap:8 }}>
                <span style={{ fontFamily:"'DM Mono',monospace", fontSize:20, color:numberColor, flexShrink:0 }}>{p.number}</span>
                <span style={{ fontFamily:"'Poppins',sans-serif", letterSpacing:"0.5px", fontSize:"1.2rem", fontWeight:700, color:nameColor, lineHeight:1.2 }}>{p.name}</span>
            </div>
            <span style={{ fontFamily:"'DM Mono',monospace", fontSize:12, letterSpacing:"1.2px", textTransform:"uppercase", color:numberColor, marginTop:-4 }}>{p.tag}</span>
            <p style={{ fontFamily:"'Poppins',sans-serif", fontSize:"0.95rem", color:descColor, lineHeight:1.6, margin:0 }}>{p.description}</p>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {p.stack.map(t => <StackPill key={t} tech={t} dark={dark} />)}
            </div>
            <div style={{ display:"flex", gap:8, marginTop:2 }}>
                <a href={p.github} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                    style={{ ...linkBase, background:btnBg }}>GitHub</a>
                {p.demo && (
                    <a href={p.demo} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                        style={{ ...linkBase, background:btnBgStrong }}>Demo →</a>
                )}
            </div>
        </div>
    );
}

// Estilo de las etiquetas con el nombre de cada estrella: el MISMO que el botón de contacto del Hero
// (mismos acentos, misma base de cristal por cielo, mismo borde y mismos colores de texto).
// `hot` = estrella abierta o con el ratón encima → tinte, borde y brillo algo más intensos, como el hover del botón.
const SKY_ACCENTS = { amanecer:"#f9a8d4", mediodia:"#a5b4fc", atardecer:"#5eead4", noche:"#c4b5fd" };
function getStarLabel(mode, hot) {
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
        color: mode === "mediodia" ? "#6443d3" : mode === "atardecer" ? "#2e1065" : "#ffffff",
        backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
        boxShadow: hot
            ? `0 0 22px ${accent}55, 0 4px 14px rgba(10,3,24,${light ? "0.18" : "0.3"}), inset 0 1px 0 rgba(255,255,255,${light ? "0.5" : "0.16"})`
            : `0 0 12px ${accent}2e, 0 2px 8px rgba(10,3,24,${light ? "0.12" : "0.22"}), inset 0 1px 0 rgba(255,255,255,${light ? "0.4" : "0.1"})`,
        transition: "background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease",
    };
}

function ProjectStar({ p, pos, index, isOpen, compact, theme, isNight, mode, reduce, onHoverStart, onHoverEnd, onToggle }) {
    const [focus, setFocus] = useState(false);
    const sz = isOpen ? 20 : 14;
    const lbl = getStarLabel(mode, isOpen);

    // El panel se abre hacia el lado con más espacio y se alinea arriba o abajo según la altura de la estrella
    const alignRight = pos.x < 50;
    const alignTop   = pos.y < 45;
    const panelPos = {
        ...(alignRight ? { left:"calc(100% + 28px)" } : { right:"calc(100% + 28px)" }),
        ...(alignTop ? { top:-14 } : { bottom:-14 }),
    };

    return (
        <div
            onMouseEnter={onHoverStart} onMouseLeave={onHoverEnd}
            style={{ position:"absolute", left:`${pos.x}%`, top:`${pos.y}%`, transform:"translate(-50%,-50%)", zIndex:isOpen?40:10 }}
        >
            {/* Halo */}
            <motion.div
                animate={reduce ? { opacity:0.3 } : { opacity:[0.15,0.45,0.15], scale:[0.9,1.15,0.9] }}
                transition={{ duration:3+index*0.45, repeat:Infinity, ease:"easeInOut" }}
                style={{ position:"absolute", top:"50%", left:"50%", width:isOpen?110:60, height:isOpen?110:60, transform:"translate(-50%,-50%)", borderRadius:"50%",
                    background:theme.starGlow, pointerEvents:"none", transition:"width 0.3s,height 0.3s" }} />
            {/* Rayos al abrir (como en tu versión original) */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div initial={{opacity:0,scale:0.6}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.6}}
                        style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", pointerEvents:"none", zIndex:3 }}>
                        {[0,90,45,135].map((angle,ri) => (
                            <div key={ri} style={{ position:"absolute", top:"50%", left:"50%", width:38, height:1.5,
                                transform:`translate(-50%,-50%) rotate(${angle}deg)`,
                                background:`linear-gradient(to right,transparent,${theme.rays},transparent)` }} />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Estrella */}
            <motion.div
                animate={reduce ? { opacity:1 } : { scale:[1,1.2,1], opacity:[0.88,1,0.88] }}
                transition={{ duration:2.5+index*0.4, repeat:Infinity, ease:"easeInOut" }}
                style={{ position:"relative", width:sz, height:sz, borderRadius:"50%", background:theme.starCore,
                    boxShadow:isOpen?theme.starShadowHover:theme.starShadow, transition:"width 0.25s,height 0.25s,box-shadow 0.25s", zIndex:2, pointerEvents:"none" }} />
            {/* Zona clicable/táctil de 44px y accesible por teclado */}
            <button type="button"
                aria-label={`${p.name}: ${p.tag}`} aria-expanded={isOpen}
                onClick={e => { e.stopPropagation(); onToggle(); }}
                onFocus={() => { setFocus(true); onHoverStart(); }}
                onBlur={() => { setFocus(false); onHoverEnd(); }}
                style={{ position:"absolute", top:"50%", left:"50%", width:44, height:44, transform:"translate(-50%,-50%)",
                    borderRadius:"50%", background:"transparent", border:"none", padding:0, cursor:"pointer", zIndex:4,
                    outline: focus ? "2px solid #fde68a" : "none", outlineOffset:2 }} />
            {/* Nombre siempre visible junto a la estrella */}
            <div aria-hidden="true" style={{
                position:"absolute", top:`calc(50% + ${compact ? 20 : 25}px)`, left:"50%", transform:"translateX(-50%)",
                whiteSpace:"nowrap", pointerEvents:"none", zIndex:3,
                ...lbl, borderRadius: compact ? 12 : 14, padding: compact ? "3px 11px" : "5px 16px",
                fontFamily:"'Poppins',sans-serif", fontWeight:600,
                // Desktop: 15px en pantallas pequeñas hasta 18px en grandes (antes máx. 14px). Móvil: 12-14px como antes.
                fontSize: compact ? "clamp(12px,3.4vw,14px)" : "clamp(15px,1.25vw,18px)",
            }}>{p.name}</div>

            {/* Panel desplegable (desktop). En móvil se usa la hoja inferior de más abajo */}
            <AnimatePresence>
                {isOpen && !compact && (
                    <motion.div
                        initial={{ opacity:0, scale:0.85, y:alignTop?-8:8 }}
                        animate={{ opacity:1, scale:1, y:0 }}
                        exit={{ opacity:0, scale:0.9 }}
                        transition={{ type:"spring", stiffness:380, damping:26 }}
                        onClick={e => e.stopPropagation()}
                        style={{
                            position:"absolute", ...panelPos, width:"min(330px,40vw)",
                            transformOrigin:`${alignRight?"left":"right"} ${alignTop?"top":"bottom"}`,
                            background:theme.panelBg, backdropFilter:"blur(28px)", WebkitBackdropFilter:"blur(28px)",
                            border:`1.5px solid ${p.color}99`, borderRadius:18, padding:18,
                            boxShadow:`0 16px 44px ${p.color}45`, zIndex:30,
                        }}>
                        <div style={{ position:"absolute", top:0, left:"15%", right:"15%", height:1, background:`linear-gradient(to right,transparent,${theme.panelHairline},transparent)` }} />
                        <PanelContent p={p} theme={theme} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// Estrella-enlace a tu perfil de GitHub: mismo aspecto que las demás, pero al pulsar abre GitHub
function GithubStar({ pos, theme, isNight, mode, compact, reduce }) {
    const [hover, setHover] = useState(false);
    const [focus, setFocus] = useState(false);
    const on = hover || focus;
    const lbl = getStarLabel(mode, on);
    return (
        <a
            href={MORE_URL} target="_blank" rel="noopener noreferrer"
            aria-label="Ver más proyectos en GitHub (se abre en una pestaña nueva)"
            onClick={e => e.stopPropagation()}
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
            onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
            style={{ position:"absolute", left:`${pos.x}%`, top:`${pos.y}%`, transform:"translate(-50%,-50%)", zIndex:10,
                display:"block", width:44, height:44, borderRadius:"50%", textDecoration:"none",
                outline: focus ? "2px solid #fde68a" : "none", outlineOffset:2 }}
        >
            <motion.div
                animate={reduce ? { opacity:0.3 } : { opacity:[0.15,0.45,0.15], scale:[0.9,1.15,0.9] }}
                transition={{ duration:3.6, repeat:Infinity, ease:"easeInOut" }}
                style={{ position:"absolute", top:"50%", left:"50%", width:on?110:60, height:on?110:60, transform:"translate(-50%,-50%)", borderRadius:"50%",
                    background:theme.starGlow, pointerEvents:"none", transition:"width 0.3s,height 0.3s" }} />
            <AnimatePresence>
                {on && (
                    <motion.div initial={{opacity:0,scale:0.6}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.6}}
                        style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", pointerEvents:"none", zIndex:3 }}>
                        {[0,90,45,135].map((angle,ri) => (
                            <div key={ri} style={{ position:"absolute", top:"50%", left:"50%", width:38, height:1.5,
                                transform:`translate(-50%,-50%) rotate(${angle}deg)`,
                                background:`linear-gradient(to right,transparent,${theme.rays},transparent)` }} />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
            <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)",
                width:on?20:14, height:on?20:14, borderRadius:"50%", background:theme.starCore,
                boxShadow:on?theme.starShadowHover:theme.starShadow, transition:"width 0.25s,height 0.25s,box-shadow 0.25s", zIndex:2 }} />
            <div aria-hidden="true" style={{
                position:"absolute", top:`calc(50% + ${compact ? 20 : 25}px)`, left:"50%", transform:"translateX(-50%)",
                whiteSpace:"nowrap", pointerEvents:"none", zIndex:3,
                ...lbl, borderRadius: compact ? 12 : 14, padding: compact ? "3px 11px" : "5px 16px",
                fontFamily:"'Poppins',sans-serif", fontWeight:600,
                // Desktop: 15px en pantallas pequeñas hasta 18px en grandes (antes máx. 14px). Móvil: 12-14px como antes.
                fontSize: compact ? "clamp(12px,3.4vw,14px)" : "clamp(15px,1.25vw,18px)",
            }}>GitHub ↗</div>
        </a>
    );
}

export default function Projects({ sky = {}, isNight: isNightProp = false }) {
    const currentMode = sky?.label || (isNightProp ? "noche" : "mediodia");
    const theme = getTheme(currentMode);
    const isNight = currentMode === "noche";
    const compact = useMediaQuery("(max-width: 899px)");
    const reduce = useReducedMotion();
    const canHover = typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;

    // openId: panel abierto · pinned: fijado por clic/toque (no se cierra al salir el ratón)
    const [openId, setOpenId] = useState(null);
    const [pinned, setPinned] = useState(false);
    const [seen, setSeen]     = useState(false);   // true al entrar la constelación en pantalla → arranca el dibujo de líneas
    const closeTimer = useRef(null);
    const pinnedRef = useRef(false);
    useEffect(() => { pinnedRef.current = pinned; }, [pinned]);
    const clearTimer = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
    const hoverStart = (id) => { clearTimer(); if (!pinnedRef.current) setOpenId(id); };
    const hoverEnd   = () => { clearTimer(); closeTimer.current = setTimeout(() => { if (!pinnedRef.current) setOpenId(null); }, 220); };
    const toggle = (id) => {
        clearTimer();
        if (openId === id && pinnedRef.current) { setOpenId(null); setPinned(false); }
        else { setOpenId(id); setPinned(true); }
    };
    const closeAll = () => { clearTimer(); setOpenId(null); setPinned(false); };
    useEffect(() => () => clearTimer(), []);
    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape") closeAll(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const posOf = (o) => compact ? { x:o.mobileStarX, y:o.mobileStarY } : { x:o.starX, y:o.starY };
    const nodes = [...PROJECTS, DECOR];
    const openProject = openId !== null ? PROJECTS.find(p => p.id === openId) : null;

    // Alto de la constelación atado a la altura de la pantalla: todo cabe sin hacer scroll
    const canvasH = compact ? "clamp(260px,46dvh,380px)" : "clamp(340px,58dvh,540px)";

    const pill = getStarLabel(currentMode, false);

    return (
        <section
            id="proyectos"
            onClick={closeAll}
            style={{
                position:"relative", width:"100%", minHeight:"100dvh", boxSizing:"border-box",
                display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                padding:"clamp(36px,7dvh,72px) 16px clamp(28px,5dvh,56px)",
            }}
        >
            <ShootingStar color={theme.rays} />

            {/* Título: degradado de la paleta, con contraste medido por cielo */}
            <motion.div initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
                style={{ textAlign:"center", marginBottom:"clamp(10px,2.5dvh,28px)", isolation:"isolate" }}>
                <h2 style={{
                    fontFamily:"'Poppins',sans-serif", fontSize:"clamp(1.8rem,4vw,2.4rem)", fontWeight:700, margin:0,
                    letterSpacing:"clamp(4px,1.6vw,16px)", textTransform:"uppercase",
                    filter: TITLE_SHADOW[currentMode] || TITLE_SHADOW.noche,
                }}>
                    <span key={currentMode} style={{
                        background: TITLE_GRADIENTS[currentMode] || TITLE_GRADIENTS.noche,
                        WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
                        display:"inline-block",
                    }}>Proyectos</span>
                </h2>
            </motion.div>

            {/* Constelación (misma en desktop y móvil, con posiciones distintas) */}
            <motion.div
                onViewportEnter={() => setSeen(true)} viewport={{ once:true, amount:0.3 }}
                style={{ position:"relative", width: compact ? "min(100%,520px)" : "min(1100px,96vw)", height:canvasH }}>
                <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:1, overflow:"visible" }}>
                    <defs>
                        <filter id="pj-lg" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="2" result="b"/>
                            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                    </defs>
                    {LINES.map(([a,b], i) => {
                        const pa = posOf(nodes[a]), pb = posOf(nodes[b]), main = i < 3;
                        return (
                            <g key={i}>
                                <motion.line x1={`${pa.x}%`} y1={`${pa.y}%`} x2={`${pb.x}%`} y2={`${pb.y}%`}
                                    stroke={theme.lineGlowMain} strokeWidth={main?"4":"2.5"} strokeLinecap="round"
                                    initial={{opacity:0}} animate={{opacity: seen ? 1 : 0}} transition={{delay:i*0.3+0.4,duration:1.2}} />
                                <motion.line x1={`${pa.x}%`} y1={`${pa.y}%`} x2={`${pb.x}%`} y2={`${pb.y}%`}
                                    stroke={main?theme.lineCore:theme.lineCoreSoft} strokeWidth={main?"1.3":"1"}
                                    strokeDasharray={main?"none":"4 6"} strokeLinecap="round" filter="url(#pj-lg)"
                                    initial={{opacity:0,pathLength:0}} animate={seen ? {opacity:1,pathLength:1} : {opacity:0,pathLength:0}}
                                    transition={{delay:i*0.3,duration:1.5,ease:"easeOut"}} />
                            </g>
                        );
                    })}
                </svg>

                {PROJECTS.map((p, i) => (
                    <ProjectStar key={p.id} p={p} index={i} pos={posOf(p)}
                        isOpen={openId === p.id} compact={compact} theme={theme} isNight={isNight} mode={currentMode} reduce={reduce}
                        onHoverStart={() => { if (canHover) hoverStart(p.id); }}
                        onHoverEnd={() => { if (canHover) hoverEnd(); }}
                        onToggle={() => toggle(p.id)} />
                ))}

                {/* Estrella-enlace a GitHub */}
                <GithubStar pos={posOf(DECOR)} theme={theme} isNight={isNight} mode={currentMode} compact={compact} reduce={reduce} />
            </motion.div>

            {/* Pie: pista de uso */}
            <div style={{ marginTop:"clamp(12px,2.5dvh,26px)", display:"flex", flexWrap:"wrap", gap:10, alignItems:"center", justifyContent:"center", position:"relative", zIndex:2 }}>
                <span style={{ ...pill, padding: compact ? "8px 16px" : "10px 24px", borderRadius:24,
                    fontFamily:"'DM Mono',monospace", fontWeight:500,
                    fontSize: compact ? "clamp(12px,3.2vw,13px)" : "clamp(13px,1.2vw,15px)",
                    letterSpacing: compact ? "1px" : "2.5px", textTransform:"uppercase" }}>
                    {compact ? "✦ toca una estrella ✦" : "✦ pasa el ratón por las estrellas ✦"}
                </span>
            </div>

            {/* Móvil / tablet: el detalle sale como hoja inferior fija, sin empujar el contenido */}
            <AnimatePresence>
                {compact && openProject && (
                    <motion.div key={openProject.id}
                        initial={{ opacity:0, y:40 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:30 }}
                        transition={{ type:"spring", stiffness:340, damping:30 }}
                        onClick={e => e.stopPropagation()}
                        style={{
                            position:"fixed", left:12, right:12, bottom:"max(12px, env(safe-area-inset-bottom, 12px))",
                            maxWidth:520, margin:"0 auto", maxHeight:"64dvh", overflowY:"auto", zIndex:60,
                            background:theme.panelBg, backdropFilter:"blur(28px)", WebkitBackdropFilter:"blur(28px)",
                            border:`1.5px solid ${openProject.color}99`, borderRadius:20, padding:"18px 18px 20px",
                            boxShadow:`0 -8px 40px ${openProject.color}40, 0 12px 40px rgba(10,3,24,0.4)`,
                        }}>
                        <button type="button" onClick={closeAll} aria-label="Cerrar"
                            style={{ position:"absolute", top:10, right:10, width:36, height:36, borderRadius:"50%", zIndex:2,
                                background:`${openProject.color}22`, border:`1px solid ${openProject.color}77`, color:theme.dark?"#f5eeff":"rgba(40,20,90,0.95)",
                                fontSize:20, lineHeight:1, cursor:"pointer", padding:0 }}>×</button>
                        <PanelContent p={openProject} theme={theme} />
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}