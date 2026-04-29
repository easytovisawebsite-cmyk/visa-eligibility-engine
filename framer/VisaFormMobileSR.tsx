import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Opt = { code: string; name: string }

type VisaFormMobileProps = {
    apiBase: string
    lookupsPath: string
    eligibilityPath: string
    resultPath: string

    loadingGifUrl: string
    loadingText: string
}

const theme = {
    colors: {
        background: "#ffffff",
        border: "#d0d7e2",
        borderHover: "#711955",
        borderFocus: "#711955",
        disabledBorder: "rgba(208, 215, 226, 0.8)",
        disabledBackground: "rgba(245, 247, 255, 0.6)",
        disabledText: "rgba(31, 41, 51, 0.6)",
        text: "#1f2933",
        muted: "#6b7280",
        placeholder: "#9aa0a6",
        optionHoverBg: "rgba(113, 25, 85, 0.08)",
        optionSelected: "#711955",
        flagBackground: "#f1f5f9",
        error: "#d93939",
        submitText: "#ffffff",
        cta: "#711955",
    },
    shadows: {
        form: "0 20px 45px rgba(15, 23, 42, 0.12)",
        controlInner: "inset 0 1px 3px rgba(15, 23, 42, 0.06)",
        controlHover: "0 12px 30px rgba(113, 184, 244, 0.12)",
        controlDisabled: "inset 0 1px 2px rgba(15, 23, 42, 0.04)",
        controlFocus: "0 0 0 4px rgba(17, 144, 250, 0.2)",
        flag: "inset 0 0 0 1px rgba(15, 23, 42, 0.1)",
        submitBase: "0 0px 25px rgba(15, 23, 42, 0.25)",
        submitHover: "0 0px 32px rgba(113, 184, 244, 0.3)",
        submitActive: "0 8px 18px rgba(15, 23, 42, 0.25)",
        submitFocus: "0 0 0 4px rgba(15, 23, 42, 0.12)",
    },
    radii: {
        form: "18px",
        control: "14px",
        menu: "12px",
        flag: "4px",
        submit: "9999px",
    },
    sizing: {
        controlHeight: "52px",
        controlPaddingX: "18px",
        controlPaddingRight: "46px",
    },
    transition: "160ms ease",
}

const styles = {
    outer: {
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        boxSizing: "border-box" as const,
    },

    formBase: {
        display: "flex",
        flexDirection: "column" as const,
        alignItems: "stretch",
        padding: "20px",
        borderRadius: theme.radii.form,
        background: theme.colors.background,
        color: theme.colors.text,
        boxShadow: theme.shadows.form,
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        boxSizing: "border-box" as const,
        fontFamily:
            '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },

    loadingBase: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        borderRadius: theme.radii.form,
        background: theme.colors.background,
        color: theme.colors.text,
        boxShadow: theme.shadows.form,
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        boxSizing: "border-box" as const,
        fontFamily:
            '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },

    loadingInner: {
        display: "flex",
        flexDirection: "column" as const,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        textAlign: "center" as const,
        width: "100%",
    },

    loadingGif: {
        width: 88,
        height: 88,
        objectFit: "contain" as const,
        borderRadius: 12,
    },

    loadingText: {
        fontSize: 16,
        fontWeight: 800,
        color: theme.colors.text,
        letterSpacing: "0.01em",
    },

    loadingSub: {
        fontSize: 13,
        color: theme.colors.muted,
        fontWeight: 500,
    },

    fieldsGroup: {
        display: "flex",
        flexDirection: "column" as const,
        gap: "12px",
        width: "100%",
        minWidth: 0,
    },

    spacer: {
        flex: 1,
        minHeight: 12,
    },

    fieldBase: {
        display: "flex",
        flexDirection: "column" as const,
        gap: "8px",
        minWidth: 0,
        width: "100%",
    },

    label: {
        fontSize: "0.85rem",
        fontWeight: 600,
        letterSpacing: "0.02em",
        textTransform: "uppercase" as const,
        color: theme.colors.muted,
    },

    dropdown: {
        position: "relative" as const,
        width: "100%",
        minWidth: 0,
    },

    inputRow: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        width: "100%",
        minWidth: 0,
    },

    input: {
        border: "none",
        outline: "none",
        background: "transparent",
        color: theme.colors.text,
        fontSize: "1rem",
        fontWeight: 600,
        letterSpacing: "0.01em",
        width: "100%",
        minWidth: 0,
    } as const,

    flag: {
        width: "22px",
        height: "16px",
        borderRadius: theme.radii.flag,
        objectFit: "cover" as const,
        boxShadow: theme.shadows.flag,
        background: theme.colors.flagBackground,
        flexShrink: 0,
        display: "block",
    },

    flagPlaceholder: {
        width: "22px",
        height: "16px",
        borderRadius: theme.radii.flag,
        background: theme.colors.flagBackground,
        boxShadow: theme.shadows.flag,
        flexShrink: 0,
        display: "block",
    } as const,

    error: {
        padding: "16px 20px",
        borderRadius: theme.radii.control,
        background: "rgba(217, 57, 57, 0.12)",
        border: "1px solid rgba(217, 57, 57, 0.4)",
        color: theme.colors.error,
        fontWeight: 600,
        fontFamily:
            '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        boxSizing: "border-box" as const,
    },

    buttonRow: {
        width: "100%",
        paddingTop: 12,
    },

    submitBase: {
        width: "100%",
        height: theme.sizing.controlHeight,
        margin: 0,
        padding: "8px 8px 8px 24px",
        borderRadius: theme.radii.submit,
        border: "none",
        fontSize: "1rem",
        fontWeight: 600,
        letterSpacing: "0.02em",
        background: theme.colors.cta,
        color: theme.colors.submitText,
        cursor: "pointer",
        whiteSpace: "nowrap" as const,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        transition: `transform ${theme.transition}, box-shadow ${theme.transition}, opacity ${theme.transition}, filter ${theme.transition}`,
    },
}

const FLAG_BASE_URL =
    "https://raw.githubusercontent.com/lipis/flag-icons/main/flags/4x3"
const MENU_VERTICAL_PADDING = 16
const OPTION_ROW_HEIGHT = 44
const MAX_VISIBLE_OPTIONS = 6

const ISO2_REGEX = /^[A-Z]{2}$/i

function getFlagUrl(code?: string) {
    if (!code) return undefined
    const c = code.trim()
    if (!ISO2_REGEX.test(c)) return undefined
    return `${FLAG_BASE_URL}/${c.toLowerCase()}.svg`
}

function normalizeBase(base: string) {
    if (!base) return ""
    return base.endsWith("/") ? base.slice(0, -1) : base
}

function joinUrl(base: string, path: string) {
    const b = normalizeBase(base)
    const p = path.startsWith("/") ? path : `/${path}`
    return `${b}${p}`
}

function normalizeQuery(s: string) {
    return s.trim().toLowerCase()
}

function filterOptions(options: Opt[], query: string) {
    const q = normalizeQuery(query)
    if (!q) return options
    return options.filter((o) => normalizeQuery(o.name).includes(q))
}

function LoadingCard(props: { gifUrl?: string; text?: string }) {
    return (
        <div style={styles.loadingBase}>
            <div style={styles.loadingInner}>
                {props.gifUrl ? (
                    <img
                        src={props.gifUrl}
                        alt=""
                        aria-hidden="true"
                        style={styles.loadingGif}
                    />
                ) : null}
                <div style={styles.loadingText}>
                    {props.text || "Učitavanje…"}
                </div>
                <div style={styles.loadingSub}>Molimo sačekajte trenutak.</div>
            </div>
        </div>
    )
}

function Select(p: {
    id: string
    value: string
    onChange: (value: string) => void
    options: Opt[]
    placeholder?: string
    showFlag?: boolean
}) {
    const {
        id,
        value,
        onChange,
        options,
        placeholder = "Izaberi...",
        showFlag = false,
    } = p

    const [open, setOpen] = React.useState(false)
    const [isHovered, setIsHovered] = React.useState(false)
    const [isFocused, setIsFocused] = React.useState(false)

    const [query, setQuery] = React.useState("")
    const [activeIndex, setActiveIndex] = React.useState(0)

    const containerRef = React.useRef<HTMLDivElement | null>(null)
    const inputRef = React.useRef<HTMLInputElement | null>(null)
    const listRef = React.useRef<HTMLDivElement | null>(null)

    const [menuDirection, setMenuDirection] = React.useState<"down" | "up">(
        "down"
    )
    const [viewportMaxHeight, setViewportMaxHeight] = React.useState(240)

    const selectedOption = React.useMemo(
        () => options.find((o) => o.code === value),
        [options, value]
    )
    const isDisabled = options.length === 0

    React.useEffect(() => {
        if (open) return
        setQuery(selectedOption?.name || "")
    }, [selectedOption?.name, open])

    const filtered = React.useMemo(
        () => filterOptions(options, query),
        [options, query]
    )

    React.useEffect(() => {
        setActiveIndex((i) => {
            if (filtered.length === 0) return 0
            return Math.max(0, Math.min(i, filtered.length - 1))
        })
    }, [filtered.length])

    React.useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false)
            }
        }
        if (open) document.addEventListener("mousedown", handleClickOutside)
        return () =>
            document.removeEventListener("mousedown", handleClickOutside)
    }, [open])

    React.useLayoutEffect(() => {
        if (!open || !containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()
        const viewportHeight =
            typeof window !== "undefined" ? window.innerHeight : 0
        const spaceBelow = viewportHeight - rect.bottom
        const spaceAbove = rect.top
        const preferredHeight = 240
        const spacing = 12
        const availableBelow = Math.max(spaceBelow - spacing, 0)
        const availableAbove = Math.max(spaceAbove - spacing, 0)

        const resolveHeight = (available: number) => {
            if (!available) return preferredHeight
            const clamped = Math.min(preferredHeight, available)
            return available >= 160 ? Math.max(clamped, 160) : clamped
        }

        if (
            availableBelow >= preferredHeight ||
            availableBelow >= availableAbove
        ) {
            setMenuDirection("down")
            setViewportMaxHeight(resolveHeight(availableBelow))
        } else {
            setMenuDirection("up")
            setViewportMaxHeight(resolveHeight(availableAbove))
        }
    }, [open, filtered.length])

    React.useEffect(() => {
        if (!open) return
        const el = listRef.current?.querySelector(
            `[data-index="${activeIndex}"]`
        ) as HTMLElement | null
        if (el) el.scrollIntoView({ block: "nearest" })
    }, [activeIndex, open])

    const selectOption = (opt: Opt) => {
        onChange(opt.code)
        setQuery(opt.name)
        setOpen(false)
        requestAnimationFrame(() => inputRef.current?.focus())
    }

    const selectedFlagUrl =
        showFlag && selectedOption ? getFlagUrl(selectedOption.code) : undefined

    const triggerStyle: React.CSSProperties = {
        width: "100%",
        height: theme.sizing.controlHeight,
        borderRadius: theme.radii.control,
        border: `1px solid ${
            isDisabled
                ? theme.colors.disabledBorder
                : isFocused || open
                  ? theme.colors.borderFocus
                  : isHovered
                    ? theme.colors.borderHover
                    : theme.colors.border
        }`,
        background: isDisabled
            ? theme.colors.disabledBackground
            : theme.colors.background,
        color: isDisabled ? theme.colors.disabledText : theme.colors.text,
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: `0 ${theme.sizing.controlPaddingRight} 0 ${theme.sizing.controlPaddingX}`,
        cursor: isDisabled ? "not-allowed" : "text",
        boxShadow: isDisabled
            ? theme.shadows.controlDisabled
            : isFocused || open
              ? `${theme.shadows.controlInner}, ${theme.shadows.controlFocus}`
              : isHovered
                ? theme.shadows.controlHover
                : theme.shadows.controlInner,
        transform:
            isDisabled || !(isHovered || open) ? "none" : "translateY(-1px)",
        transition: `border-color ${theme.transition}, box-shadow ${theme.transition}, transform ${theme.transition}`,
        position: "relative",
        minWidth: 0,
        boxSizing: "border-box",
    }

    const arrowStyle: React.CSSProperties = {
        position: "absolute",
        top: "50%",
        right: "18px",
        width: "10px",
        height: "10px",
        display: "inline-block",
        border: "2px solid transparent",
        borderRightColor: isDisabled
            ? theme.colors.disabledBorder
            : theme.colors.borderHover,
        borderBottomColor: isDisabled
            ? theme.colors.disabledBorder
            : theme.colors.borderHover,
        transform: `translateY(-50%) rotate(${open ? -135 : 45}deg)`,
        transition: `transform ${theme.transition}, border-color ${theme.transition}`,
        pointerEvents: "none",
    }

    const visibleOptions = filtered.length
        ? Math.min(filtered.length, MAX_VISIBLE_OPTIONS)
        : MAX_VISIBLE_OPTIONS
    const idealMenuHeight =
        visibleOptions * OPTION_ROW_HEIGHT + MENU_VERTICAL_PADDING
    const computedMenuHeight = Math.min(viewportMaxHeight, idealMenuHeight)

    const menuStyle: React.CSSProperties = {
        position: "absolute",
        left: 0,
        width: "100%",
        maxHeight: `${computedMenuHeight}px`,
        overflowY: "auto",
        borderRadius: theme.radii.menu,
        border: `1px solid ${theme.colors.border}`,
        background: theme.colors.background,
        boxShadow: "0 18px 40px rgba(15, 23, 42, 0.16)",
        padding: "8px 0",
        opacity: open ? 1 : 0,
        visibility: open ? "visible" : "hidden",
        transform: open
            ? "translateY(0)"
            : menuDirection === "down"
              ? "translateY(6px)"
              : "translateY(-6px)",
        transition: `opacity ${theme.transition}, transform ${theme.transition}`,
        pointerEvents: open ? "auto" : "none",
        zIndex: 20,
        top: menuDirection === "down" ? "calc(100% + 6px)" : undefined,
        bottom: menuDirection === "up" ? "calc(100% + 6px)" : undefined,
        boxSizing: "border-box",
    }

    const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
        if (isDisabled) return

        if (e.key === "ArrowDown") {
            e.preventDefault()
            setOpen(true)
            setActiveIndex((i) =>
                Math.min(i + 1, Math.max(filtered.length - 1, 0))
            )
        } else if (e.key === "ArrowUp") {
            e.preventDefault()
            setOpen(true)
            setActiveIndex((i) => Math.max(i - 1, 0))
        } else if (e.key === "Enter") {
            if (!open) {
                setOpen(true)
                return
            }
            e.preventDefault()
            const opt = filtered[activeIndex]
            if (opt) selectOption(opt)
        } else if (e.key === "Escape") {
            e.preventDefault()
            setOpen(false)
        }
    }

    return (
        <div style={styles.dropdown} ref={containerRef}>
            <div
                style={triggerStyle}
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onMouseDown={(e) => {
                    if (isDisabled) return
                    e.preventDefault()
                    inputRef.current?.focus()
                    setOpen(true)
                }}
            >
                {showFlag &&
                    (selectedFlagUrl ? (
                        <img
                            src={selectedFlagUrl}
                            alt=""
                            style={styles.flag}
                            loading="lazy"
                            aria-hidden="true"
                        />
                    ) : (
                        <span
                            style={styles.flagPlaceholder}
                            aria-hidden="true"
                        />
                    ))}

                <div style={styles.inputRow}>
                    <input
                        id={id}
                        ref={inputRef}
                        style={{
                            ...styles.input,
                            fontWeight: selectedOption ? 600 : 500,
                            color:
                                selectedOption || query
                                    ? theme.colors.text
                                    : theme.colors.placeholder,
                        }}
                        value={query}
                        placeholder={isDisabled ? "Učitavanje…" : placeholder}
                        disabled={isDisabled}
                        onFocus={() => {
                            if (isDisabled) return
                            setIsFocused(true)
                            setOpen(true)
                            requestAnimationFrame(() =>
                                inputRef.current?.select()
                            )
                        }}
                        onBlur={() => setIsFocused(false)}
                        onChange={(e) => {
                            setQuery(e.target.value)
                            setOpen(true)
                            setActiveIndex(0)
                        }}
                        onKeyDown={onKeyDown}
                        aria-autocomplete="list"
                        aria-controls={`${id}-listbox`}
                    />
                </div>

                <span style={arrowStyle} aria-hidden="true" />
            </div>

            <div
                id={`${id}-listbox`}
                ref={listRef}
                style={menuStyle}
                role="listbox"
                aria-hidden={!open}
            >
                {filtered.length === 0 ? (
                    <div
                        style={{
                            padding: "10px 16px",
                            color: theme.colors.muted,
                            fontSize: "0.95rem",
                        }}
                    >
                        Nema rezultata
                    </div>
                ) : (
                    filtered.map((option, idx) => {
                        const isSelected = option.code === value
                        const isActive = idx === activeIndex
                        const optionFlagUrl = showFlag
                            ? getFlagUrl(option.code)
                            : undefined

                        const optionStyle: React.CSSProperties = {
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "10px 16px",
                            backgroundColor: isActive
                                ? theme.colors.optionHoverBg
                                : "transparent",
                            border: "none",
                            fontSize: "0.95rem",
                            color: isSelected
                                ? theme.colors.optionSelected
                                : theme.colors.text,
                            cursor: "pointer",
                            transition: `background ${theme.transition}, color ${theme.transition}`,
                            textAlign: "left",
                            fontWeight: isSelected ? 600 : 500,
                        }

                        return (
                            <button
                                key={option.code}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                style={optionStyle}
                                data-index={idx}
                                onMouseEnter={() => setActiveIndex(idx)}
                                onMouseDown={(e) => {
                                    e.preventDefault()
                                    selectOption(option)
                                }}
                                tabIndex={-1}
                            >
                                {showFlag &&
                                    (optionFlagUrl ? (
                                        <img
                                            src={optionFlagUrl}
                                            alt=""
                                            style={styles.flag}
                                            loading="lazy"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <span
                                            style={styles.flagPlaceholder}
                                            aria-hidden="true"
                                        />
                                    ))}
                                <span>{option.name}</span>
                            </button>
                        )
                    })
                )}
            </div>
        </div>
    )
}

export default function VisaFormMobileSR(props: VisaFormMobileProps) {
    const { apiBase, lookupsPath, eligibilityPath, resultPath } = props
    const { loadingGifUrl, loadingText } = props

    const [countries, setCountries] = React.useState<Opt[]>([])
    const [residence, setResidence] = React.useState("")
    const [nationality, setNationality] = React.useState("")
    const [destination, setDestination] = React.useState("")
    const [loading, setLoading] = React.useState(true)
    const [error, setError] = React.useState("")

    React.useEffect(() => {
        if (typeof window === "undefined") return
        const url = window.location.pathname + window.location.search
        sessionStorage.setItem("visa_last_page", url)
    }, [])

    React.useEffect(() => {
        async function load() {
            setLoading(true)
            setError("")
            try {
                const url = joinUrl(apiBase, lookupsPath)
                const r = await fetch(url, {
                    method: "GET",
                    headers: { Accept: "application/json" },
                })
                const text = await r.text()
                const j = text ? JSON.parse(text) : {}
                if (!r.ok)
                    throw new Error(
                        j?.error || `Greška pri učitavanju (${r.status})`
                    )
                setCountries(Array.isArray(j.countries) ? j.countries : [])
            } catch (e: any) {
                setError(e?.message || "Greška pri učitavanju podataka.")
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [apiBase, lookupsPath])

    const isReady = React.useMemo(() => {
        const inList = (arr: Opt[], v: string) =>
            !!v && arr.some((o) => o.code === v)
        return (
            inList(countries, residence) &&
            inList(countries, nationality) &&
            inList(countries, destination)
        )
    }, [residence, nationality, destination, countries])

    React.useEffect(() => {
        if (typeof window === "undefined") return
        sessionStorage.setItem(
            "visa_selection",
            JSON.stringify({ residence, nationality, destination })
        )
    }, [residence, nationality, destination])

    const onSubmit = async () => {
        if (!isReady) return
        setError("")
        sessionStorage.setItem(
            "visa_selection",
            JSON.stringify({ residence, nationality, destination })
        )

        try {
            const url = joinUrl(apiBase, eligibilityPath)
            const r = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({ residence, nationality, destination }),
            })
            const text = await r.text()
            const j = text ? JSON.parse(text) : {}
            if (!r.ok)
                throw new Error(
                    j?.error || `Greška na serveru (${r.status})`
                )
            sessionStorage.setItem("visa_result", JSON.stringify(j))
            window.location.href = resultPath || "/visa-result"
        } catch (e: any) {
            setError(e?.message || "Greška pri slanju zahteva.")
        }
    }

    const [submitHover, setSubmitHover] = React.useState(false)
    const [submitActive, setSubmitActive] = React.useState(false)
    const [submitFocused, setSubmitFocused] = React.useState(false)

    let submitBoxShadow = theme.shadows.submitBase
    if (submitHover && !submitActive)
        submitBoxShadow = theme.shadows.submitHover
    if (submitActive) submitBoxShadow = theme.shadows.submitActive
    if (submitFocused)
        submitBoxShadow = `${submitBoxShadow}, ${theme.shadows.submitFocus}`

    const submitStyle: React.CSSProperties = {
        ...styles.submitBase,
        transform: !isReady
            ? "none"
            : submitHover && !submitActive
              ? "translateY(-2px) scale(1.01)"
              : submitActive
                ? "translateY(0) scale(0.99)"
                : "none",
        boxShadow: isReady ? submitBoxShadow : "none",
        cursor: isReady ? "pointer" : "not-allowed",
        opacity: isReady ? 1 : 0.6,
        filter: isReady ? "none" : "grayscale(15%)",
    }

    const iconCircleSize = 40
    const iconCircleStyle: React.CSSProperties = {
        flex: "0 0 auto",
        width: iconCircleSize,
        height: iconCircleSize,
        borderRadius: "50%",
        background: "#fff",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
    }

    const arrowTransform = submitActive
        ? "translate(0,0)"
        : submitHover
          ? "translate(1px,-1px)"
          : "none"

    if (loading)
        return (
            <div style={styles.outer}>
                <LoadingCard gifUrl={loadingGifUrl} text={loadingText} />
            </div>
        )

    if (error) return <div style={styles.error}>{error}</div>

    return (
        <div style={styles.outer}>
            <div style={styles.formBase}>
                <div style={styles.fieldsGroup}>
                    <div style={styles.fieldBase}>
                        <label
                            style={styles.label}
                            htmlFor="residence-select-mobile"
                        >
                            Zemlja boravka
                        </label>
                        <Select
                            id="residence-select-mobile"
                            value={residence}
                            onChange={setResidence}
                            options={countries}
                            showFlag
                            placeholder="Izaberi..."
                        />
                    </div>

                    <div style={styles.fieldBase}>
                        <label
                            style={styles.label}
                            htmlFor="nationality-select-mobile"
                        >
                            Državljanstvo
                        </label>
                        <Select
                            id="nationality-select-mobile"
                            value={nationality}
                            onChange={setNationality}
                            options={countries}
                            showFlag
                            placeholder="Izaberi..."
                        />
                    </div>

                    <div style={styles.fieldBase}>
                        <label
                            style={styles.label}
                            htmlFor="destination-select-mobile"
                        >
                            Odredište
                        </label>
                        <Select
                            id="destination-select-mobile"
                            value={destination}
                            onChange={setDestination}
                            options={countries}
                            showFlag
                            placeholder="Izaberi..."
                        />
                    </div>
                </div>

                <div style={styles.spacer} />

                <div style={styles.buttonRow}>
                    <button
                        style={submitStyle}
                        onClick={onSubmit}
                        disabled={!isReady}
                        onMouseEnter={() => setSubmitHover(true)}
                        onMouseLeave={() => {
                            setSubmitHover(false)
                            setSubmitActive(false)
                        }}
                        onMouseDown={() => isReady && setSubmitActive(true)}
                        onMouseUp={() => setSubmitActive(false)}
                        onBlur={() => setSubmitFocused(false)}
                        onFocus={() => setSubmitFocused(true)}
                    >
                        <span>Proveri pravo na vizu</span>
                        <span style={iconCircleStyle} aria-hidden="true">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                style={{
                                    display: "block",
                                    transform: arrowTransform,
                                    transition: `transform ${theme.transition}`,
                                }}
                            >
                                <path
                                    d="M8 16L16 8"
                                    stroke={theme.colors.cta}
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M10 8H16V14"
                                    stroke={theme.colors.cta}
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>
                    </button>
                </div>
            </div>
        </div>
    )
}

addPropertyControls(VisaFormMobileSR, {
    apiBase: {
        type: ControlType.String,
        title: "API Base",
        defaultValue: "https://visa-eligibility-engine.vercel.app",
    },
    lookupsPath: {
        type: ControlType.String,
        title: "Lookups Path",
        defaultValue: "/api/visa?action=lookups&lang=sr",
    },
    eligibilityPath: {
        type: ControlType.String,
        title: "Eligibility Path",
        defaultValue: "/api/visa?action=eligibility",
    },
    resultPath: {
        type: ControlType.String,
        title: "Result Page Path",
        defaultValue: "/visa-result",
    },
    loadingGifUrl: {
        type: ControlType.String,
        title: "Loading GIF URL",
        defaultValue: "",
    },
    loadingText: {
        type: ControlType.String,
        title: "Loading Text",
        defaultValue: "Učitavanje…",
    },
})
