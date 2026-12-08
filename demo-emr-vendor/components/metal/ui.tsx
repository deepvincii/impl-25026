"use client";
// Mono-metal building blocks. Class strings are copied from the mono-metal-ui skill
// (references/source/ui.tsx); keep them together so every control renders the same.

export const cls = {
    // buttons
    cta: "knob cta flex items-center justify-center gap-2 rounded-full font-medium disabled:pointer-events-none disabled:opacity-50 h-12 px-6 text-[14.5px]",
    ctaSm: "knob cta flex flex-none items-center justify-center gap-2 rounded-full font-medium disabled:pointer-events-none disabled:opacity-50 h-10 px-5 text-[13.5px]",
    line: "btn-line flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium text-ink disabled:pointer-events-none disabled:opacity-50",
    lineSm: "btn-line flex h-8 flex-none items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-soft hover:text-ink disabled:pointer-events-none disabled:opacity-50",
    icon: "flex size-8 flex-none items-center justify-center rounded-[8px] text-ink-3 transition-[color,background-color,transform] duration-100 hover:bg-tint/[0.08] hover:text-ink active:scale-[0.94] active:bg-tint/[0.16] disabled:opacity-50",
    // fields
    label: "text-[13px] font-medium leading-5 text-ink-2",
    // surfaces
    frame: "frame rounded-[16px]",
    row: "group flex min-h-11 items-center gap-3 rounded-[11px] py-2 pl-3 pr-1.5 transition-colors hover:bg-tint/[0.04]",
    h2: "text-[13px] font-medium leading-5 text-ink-2",
    // chips
    chip: "inline-flex h-[22px] flex-none items-center gap-1 rounded-[6px] px-1.5 text-[12px] leading-none bg-tint/[0.045] text-ink-2",
    count: "relative flex h-5 min-w-[28px] flex-none items-center justify-center rounded-[6px] px-1.5 text-[12px] bg-tint/[0.045] text-ink-3",
    countOn: "relative flex h-5 min-w-[28px] flex-none items-center justify-center rounded-[6px] px-1.5 text-[12px] bg-[var(--count-on)] text-ink-2",
};

/** The 60px bar at the top of the panel, then the groove. */
export function PageHeader({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
    return (
        <>
            <header className="flex min-h-[60px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-3 @wide:px-8">
                <h1 className="text-[15px] font-medium leading-[22px] tracking-[-0.005em]">
                    {title}
                    {sub && (
                        <>
                            {" "}
                            <span className="text-ink-3">{sub}</span>
                        </>
                    )}
                </h1>
                {children && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] leading-5 text-ink-3">{children}</div>}
            </header>
            <div className="groove flex-none" />
        </>
    );
}

/** Header meta: number in ink, word in ink-3, optional live dot. */
export function Meta({ n, label, live, title }: { n?: React.ReactNode; label: React.ReactNode; live?: boolean; title?: string }) {
    return (
        <p className="flex items-center gap-1.5" title={title}>
            {live && <span aria-hidden className="live-dot size-[6px] rounded-full" />}
            {n != null && <span className="font-medium text-ink">{n}</span>}
            <span>{label}</span>
        </p>
    );
}

/** "Input"/"Result"-style section head: 48px row, small grey title, actions on the right. */
export function SectionHead({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
    return (
        <div className="flex h-12 flex-none items-center justify-between gap-3">
            <h2 className={cls.h2}>{title}</h2>
            {children && <div className="flex items-center gap-1.5">{children}</div>}
        </div>
    );
}

/** Track with a knob that slides to the selected option. */
export function Segmented<T extends string>({
    value,
    options,
    onChange,
    disabled,
    small,
    label,
}: {
    value: T;
    options: { value: T; label: React.ReactNode; title?: string }[];
    onChange: (v: T) => void;
    disabled?: boolean;
    small?: boolean;
    label?: string;
}) {
    const i = Math.max(0, options.findIndex((o) => o.value === value));
    const pad = small ? 4 : 5;
    return (
        <div
            role="tablist"
            aria-label={label}
            className={`track relative grid rounded-full ${small ? "h-9 p-[4px]" : "h-11 p-[5px]"} ${disabled ? "opacity-60" : ""}`}
            style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
        >
            <span
                aria-hidden
                className="knob absolute rounded-full transition-transform duration-[260ms] ease-out-soft"
                style={{ top: pad, bottom: pad, left: pad, width: `calc((100% - ${pad * 2}px) / ${options.length})`, transform: `translateX(${i * 100}%)` }}
            />
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="tab"
                    title={o.title}
                    aria-selected={o.value === value}
                    disabled={disabled}
                    onClick={() => onChange(o.value)}
                    className={`relative z-10 flex items-center justify-center gap-2 rounded-full whitespace-nowrap font-medium transition-colors duration-150 disabled:cursor-default ${small ? "px-3 text-[12.5px]" : "px-4 text-[13px]"} ${o.value === value ? "text-ink" : "text-ink-2 enabled:hover:text-ink"}`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

/** Monochrome avatar: a raised tile with initials. */
export function Avatar({ initials, size = 32 }: { initials: string; size?: number }) {
    return (
        <span
            className="tile inline-grid shrink-0 place-items-center rounded-full font-medium text-ink-2"
            style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.36)) }}
        >
            {initials}
        </span>
    );
}

export function Empty({ icon, title, children }: { icon?: React.ReactNode; title: string; children?: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-5 px-6 py-14 text-center">
            {icon && <span className="tile glyph flex size-12 flex-none items-center justify-center rounded-[14px]">{icon}</span>}
            <div className="max-w-[420px]">
                <h2 className="text-[16px] font-medium leading-6 text-ink">{title}</h2>
                {children && <div className="mt-1 text-[14px] leading-[22px] text-ink-2">{children}</div>}
            </div>
        </div>
    );
}
