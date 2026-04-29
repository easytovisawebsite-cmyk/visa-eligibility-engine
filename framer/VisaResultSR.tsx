import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type VisaResultProps = {
    homeUrl: string
    showDebugJson: boolean
}

type Selection = {
    residence?: string
    nationality?: string
    destination?: string
}

type Country = { code: string; name: string }

const FLAG_BASE_URL =
    "https://raw.githubusercontent.com/lipis/flag-icons/main/flags/4x3"

const theme = {
    colors: {
        bg: "#ffffff",
        text: "#1f2933",
        muted: "#6b7280",
        border: "#e5e7eb",
        pillBg: "rgba(113, 25, 85, 0.08)",
        pillText: "#711955",
        cta: "#FFFFFF",
        ctaText: "#711955",
        visaPillBg: "rgba(113, 25, 85, 0.12)",
        visaPillBorder: "rgba(113, 25, 85, 0.25)",
    },
    radii: {
        card: 16,
        pill: 9999,
    },
}

function getFlag(code?: string) {
    if (!code) return null
    return `${FLAG_BASE_URL}/${code.toLowerCase()}.svg`
}

// ---------------- Visa type extraction helpers ----------------
function normalizePayload(raw: any) {
    if (raw && typeof raw === "object") {
        if (raw.result && typeof raw.result === "object") return raw.result
        if (raw.data && typeof raw.data === "object") return raw.data
    }
    return raw
}

function pickStringDeep(obj: any, paths: string[]): string | null {
    if (!obj) return null
    for (const path of paths) {
        const parts = path.split(".")
        let cur: any = obj
        let ok = true
        for (const p of parts) {
            if (!cur || typeof cur !== "object" || !(p in cur)) {
                ok = false
                break
            }
            cur = cur[p]
        }
        if (ok && typeof cur === "string" && cur.trim()) return cur.trim()
    }
    return null
}

function pickBoolDeep(obj: any, paths: string[]): boolean | null {
    if (!obj) return null
    for (const path of paths) {
        const parts = path.split(".")
        let cur: any = obj
        let ok = true
        for (const p of parts) {
            if (!cur || typeof cur !== "object" || !(p in cur)) {
                ok = false
                break
            }
            cur = cur[p]
        }
        if (ok && typeof cur === "boolean") return cur
    }
    return null
}

function normalizeNotes(s: string) {
    // handle "-" and en-dash "–" and em-dash "—"
    return s
        .replace(/visa[\s–—-]?free/gi, "Bez vize")
        .replace(/visa[\s–—-]?required/gi, "Potrebna viza")
        .trim()
}

function humanizeDecision(input: string) {
    const s = input.toLowerCase()
    if (s.includes("visa free") || s.includes("visa-free")) return "Bez vize"
    if (s.includes("on arrival") || s.includes("voa")) return "Viza po dolasku"
    if (s.includes("evisa") || s.includes("e-visa")) return "eViza"
    if (s.includes("required")) return "Potrebna viza"
    return input
}

function extractVisaInfo(raw: any): {
    type: string | null
    notes: string | null
} {
    const payload = normalizePayload(raw)

    // 1) explicit type/method fields if present
    const visaType =
        pickStringDeep(payload, [
            "visaType",
            "visa_type",
            "type",
            "method",
            "category",
            "visa.type",
            "visa.method",
        ]) || null

    if (visaType) {
        return { type: humanizeDecision(visaType), notes: null }
    }

    // 2) top-level requires_visa boolean
    const requiresTop =
        pickBoolDeep(payload, [
            "requires_visa",
            "requiresVisa",
            "visa_required",
            "visaRequired",
        ]) ?? null

    // Prefer notes_sr (Serbian); fall back to notes with English normalization
    const notesSrTop = pickStringDeep(payload, ["notes_sr"]) || null
    const notesEnTop = pickStringDeep(payload, ["notes", "note", "message"]) || null
    const notesTop = notesSrTop ?? (notesEnTop ? normalizeNotes(notesEnTop) : null)

    if (requiresTop === false) {
        return { type: "Bez vize", notes: notesTop }
    }
    if (requiresTop === true) {
        return { type: "Potrebna viza", notes: notesTop }
    }

    // 3) support nested outcome_json (future-proof)
    const requiresNested =
        pickBoolDeep(payload, [
            "outcome_json.requires_visa",
            "outcome_json.requiresVisa",
        ]) ?? null

    const notesSrNested = pickStringDeep(payload, ["outcome_json.notes_sr"]) || null
    const notesEnNested =
        pickStringDeep(payload, ["outcome_json.notes", "outcome_json.note"]) || null
    const notesNested = notesSrNested ?? (notesEnNested ? normalizeNotes(notesEnNested) : null)

    if (requiresNested === false) {
        return { type: "Bez vize", notes: notesNested }
    }
    if (requiresNested === true) {
        return { type: "Potrebna viza", notes: notesNested }
    }

    // 4) fallback decision/status fields
    const decision =
        pickStringDeep(payload, [
            "decision",
            "status",
            "result",
            "outcome",
            "visaStatus",
            "visa_status",
        ]) || null

    if (decision) {
        return { type: humanizeDecision(decision), notes: null }
    }

    // 5) last resort: notes only
    if (notesTop) return { type: null, notes: notesTop }
    if (notesNested) return { type: null, notes: notesNested }

    return { type: null, notes: null }
}

export default function VisaResultSR(props: VisaResultProps) {
    const { showDebugJson } = props

    const [selection, setSelection] = React.useState<Selection | null>(null)
    const [countries, setCountries] = React.useState<Country[]>([])
    const [raw, setRaw] = React.useState<any>(null)
    const [visaType, setVisaType] = React.useState<string | null>(null)
    const [visaNotes, setVisaNotes] = React.useState<string | null>(null)

    React.useEffect(() => {
        try {
            const sel = sessionStorage.getItem("visa_selection")
            const res = sessionStorage.getItem("visa_result")
            if (sel) setSelection(JSON.parse(sel))
            if (res) {
                const parsed = JSON.parse(res)
                setRaw(parsed)
                const info = extractVisaInfo(parsed)
                setVisaType(info.type)
                setVisaNotes(info.notes)
            }
        } catch {}
    }, [])

    React.useEffect(() => {
        fetch(
            "https://visa-eligibility-engine.vercel.app/api/visa?action=lookups&lang=sr"
        )
            .then((r) => r.json())
            .then((j) => setCountries(j.countries || []))
            .catch(() => {})
    }, [])

    const nameFor = (code?: string) =>
        countries.find((c) => c.code === code)?.name || code

    const Pill = ({ label, code }: { label: string; code?: string }) => (
        <div
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 16px",
                borderRadius: theme.radii.pill,
                background: theme.colors.pillBg,
                color: theme.colors.pillText,
                fontWeight: 600,
            }}
        >
            <span>{label}</span>
            {code && (
                <>
                    <img
                        src={getFlag(code) || ""}
                        style={{ width: 22, height: 16, borderRadius: 3 }}
                        alt=""
                        aria-hidden="true"
                    />
                    <span style={{ fontWeight: 700, color: theme.colors.text }}>
                        {nameFor(code)}
                    </span>
                </>
            )}
        </div>
    )

    const VisaTypePill = ({ value }: { value: string }) => (
        <div
            style={{
                marginTop: 18,
                padding: "10px 18px",
                borderRadius: theme.radii.pill,
                background: theme.colors.visaPillBg,
                border: `1px solid ${theme.colors.visaPillBorder}`,
                fontWeight: 800,
                fontSize: 18,
                color: theme.colors.pillText,
                display: "inline-flex",
                alignSelf: "center",
            }}
        >
            {value}
        </div>
    )

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                borderRadius: "18px",
                background: theme.colors.bg,
                display: "flex",
                justifyContent: "center",
                alignItems: "stretch",
                fontFamily:
                    '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            }}
        >
            <div
                style={{
                    width: "100%",
                    borderRadius: theme.radii.card,
                    border: `1px solid ${theme.colors.border}`,
                    padding: 24,
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <h2 style={{ margin: 0, fontSize: 22 }}>Vaš odabir</h2>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        flexWrap: "wrap",
                        gap: 12,
                        marginTop: 16,
                    }}
                >
                    <Pill label="Zemlja boravka" code={selection?.residence} />
                    <Pill label="Državljanstvo" code={selection?.nationality} />
                    <Pill label="Odredište" code={selection?.destination} />
                </div>

                {visaType ? (
                    <>
                        <VisaTypePill value={visaType} />
                        {visaNotes && (
                            <p
                                style={{
                                    marginTop: 12,
                                    marginBottom: 0,
                                    color: theme.colors.muted,
                                    fontSize: 14,
                                }}
                            >
                                {visaNotes}
                            </p>
                        )}
                    </>
                ) : (
                    <>
                        <p
                            style={{
                                marginTop: 24,
                                color: theme.colors.text,
                                fontSize: 24,
                            }}
                        >
                            Nismo mogli da odredimo tačan tip vize za ovo
                            putovanje.
                        </p>

                        {visaNotes && (
                            <p
                                style={{
                                    marginTop: 12,
                                    marginBottom: 0,
                                    color: theme.colors.muted,
                                    fontSize: 14,
                                }}
                            >
                                {visaNotes}
                            </p>
                        )}
                    </>
                )}

                {!visaNotes && (
                    <p
                        style={{
                            marginTop: 16,
                            marginBottom: 16,
                            color: theme.colors.muted,
                            fontSize: 12,
                        }}
                    >
                        Nisu navedeni dodatni uslovi ili napomene.
                    </p>
                )}

                {showDebugJson && raw && (
                    <pre
                        style={{
                            fontSize: 12,
                            background: "#f9fafb",
                            padding: 12,
                            borderRadius: 8,
                            overflow: "auto",
                            textAlign: "left",
                            marginTop: 16,
                        }}
                    >
                        {JSON.stringify(raw, null, 2)}
                    </pre>
                )}

                <div style={{ flex: 1 }} />

                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        paddingBottom: 24,
                    }}
                >
                    <button
                        onClick={() => window.history.back()}
                        style={{
                            padding: "16px 24px",
                            borderRadius: theme.radii.pill,
                            border: "1px solid #711955",
                            background: theme.colors.cta,
                            color: theme.colors.ctaText,
                            fontWeight: 700,
                            fontSize: 16,
                            cursor: "pointer",
                        }}
                    >
                        Počni ponovo
                    </button>
                </div>
            </div>
        </div>
    )
}

addPropertyControls(VisaResultSR, {
    homeUrl: {
        type: ControlType.String,
        title: "Home URL",
        defaultValue: "/",
    },
    showDebugJson: {
        type: ControlType.Boolean,
        title: "Show Debug JSON",
        defaultValue: false,
    },
})
