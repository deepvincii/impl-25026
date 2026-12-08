"use client";

import { useEffect, useRef } from "react";

const VERTEX = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

// Adapted from the portfolio's project-card halftone: a fixed grid of dots
// whose sizes follow a slow noise field. No circular reveal or lens here.
// Hover lifts the whole field, and the pattern slides with the pointer
// like a parallax layer.
const FRAGMENT = `
precision highp float;
uniform vec2 r;      // canvas size, device px
uniform float t;     // seconds
uniform float dpr;
uniform vec2 m;      // pointer, 0..1 across the canvas (origin bottom-left)
uniform float hv;    // hover 0..1
uniform vec3 c0, c1, c2, c3;

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x),
               mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * n(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
}

void main() {
    float s = 6.0 * dpr;                       // cell pitch
    vec2 g = gl_FragCoord.xy / s;
    vec2 cell = (floor(g) + 0.5) * s;          // this dot's centre
    float d = length(fract(g) - 0.5) * s;      // px from centre

    // Slow, large-scale noise; the pointer pans it a little (parallax).
    vec2 q = cell / r.y + (m - 0.5) * vec2(0.35, 0.2) * hv;
    float v = fbm(q * 1.8 + vec2(t * 0.05, -t * 0.035));
    v = smoothstep(0.38, 0.72, v);             // clusters with quiet gaps

    // Quiet at rest, fuller on hover.
    float level = mix(0.55, 1.0, hv);
    float rad = clamp((0.035 + 0.36 * v) * level, 0.0, 0.47) * s;
    float mask = 1.0 - smoothstep(rad - 0.9, rad + 0.3, d);

    // Deep green in the quiet parts, brighter where the field is strong,
    // lifted toward the highlight on hover.
    vec3 dotc = mix(c2, c1, clamp(v * 0.8 + cell.x / r.x * 0.35, 0.0, 1.0));
    dotc = mix(dotc, c3, v * hv * 0.45);
    float alpha = (0.3 + 0.55 * v) * mix(0.6, 1.0, hv);
    vec3 col = mix(c0, dotc, mask * clamp(alpha, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
}
`;

export type Palette = [string, string, string, string];

/** ground, strong-field tone, quiet-field tone, hover highlight */
export const GREEN: Palette = ["#06120b", "#18703f", "#0b3520", "#45d088"];

function hexToRgb(hex: string): [number, number, number] {
    const v = parseInt(hex.replace("#", ""), 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/**
 * Halftone background. Place it in a positioned box; `active` says whether
 * the box is hovered. Animates only while on screen.
 */
export function HalftoneField({
    active,
    palette = GREEN,
    className,
}: {
    active: boolean;
    palette?: Palette;
    className?: string;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const activeRef = useRef(active);
    activeRef.current = active;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const gl = canvas.getContext("webgl", { antialias: false });
        if (!gl) return;

        const compile = (type: number, src: string) => {
            const sh = gl.createShader(type)!;
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            return sh;
        };
        const prog = gl.createProgram()!;
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "a");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        const u = (name: string) => gl.getUniformLocation(prog, name);
        const uR = u("r"), uT = u("t"), uDpr = u("dpr"), uM = u("m"), uHv = u("hv");
        ["c0", "c1", "c2", "c3"].forEach((name, i) => gl.uniform3fv(u(name), hexToRgb(palette[i])));

        // Pointer as 0..1 across the canvas, smoothed each frame.
        const target = { x: 0.5, y: 0.5 };
        const pos = { x: 0.5, y: 0.5 };
        let hover = 0;
        const onMove = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            target.x = (e.clientX - rect.left) / rect.width;
            target.y = 1 - (e.clientY - rect.top) / rect.height;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let time = Math.random() * 40;
        let last = performance.now();
        let frame = 0;
        let running = false;

        const draw = (dt: number) => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
            const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
            if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }

            const k = 1 - Math.exp(-dt * 4);        // slow, floaty follow
            pos.x += (Math.min(Math.max(target.x, -0.5), 1.5) - pos.x) * k;
            pos.y += (Math.min(Math.max(target.y, -0.5), 1.5) - pos.y) * k;
            hover += ((activeRef.current ? 1 : 0) - hover) * (1 - Math.exp(-dt * 5));

            gl.viewport(0, 0, w, h);
            gl.uniform2f(uR, w, h);
            gl.uniform1f(uT, time);
            gl.uniform1f(uDpr, dpr);
            gl.uniform2f(uM, reduce ? 0.5 : pos.x, reduce ? 0.5 : pos.y);
            gl.uniform1f(uHv, reduce ? (activeRef.current ? 1 : 0) : hover);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        const loop = (now: number) => {
            const dt = Math.min(now - last, 50) / 1000;
            last = now;
            if (!reduce) time += dt;
            draw(dt);
            frame = requestAnimationFrame(loop);
        };
        const start = () => {
            if (running) return;
            running = true;
            last = performance.now();
            frame = requestAnimationFrame(loop);
        };
        const stop = () => { running = false; cancelAnimationFrame(frame); };

        // Only animate while on screen. Judge by the box itself, not the
        // intersection: an ancestor's clip-path entrance makes the first report
        // "not intersecting", and Chrome doesn't re-report as the clip opens.
        const io = new IntersectionObserver(([entry]) => {
            const b = entry.boundingClientRect;
            const onScreen = b.bottom > 0 && b.right > 0 && b.top < window.innerHeight && b.left < window.innerWidth;
            if (onScreen) start();
            else stop();
        });
        io.observe(canvas);
        start();

        // Free our own objects only; losing the context would leave a dead
        // canvas when React re-runs the effect (StrictMode, fast refresh).
        return () => {
            stop();
            io.disconnect();
            window.removeEventListener("pointermove", onMove);
            gl.deleteBuffer(buf);
            gl.deleteProgram(prog);
        };
    }, [palette]);

    return <canvas ref={canvasRef} aria-hidden="true" className={`size-full ${className ?? ""}`} />;
}
