import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import "./VisaForm.css"

type Opt = { code: string; name: string }

type VisaFormProps = {
    apiBase: string
}

export default function VisaForm(props: VisaFormProps) {
    const { apiBase } = props

    const [countries, setCountries] = React.useState<Opt[]>([])
    const [purposes, setPurposes] = React.useState<Opt[]>([])
    const [passports, setPassports] = React.useState<Opt[]>([])
    const [citizenship, setCitizenship] = React.useState("RS")
    const [residence, setResidence] = React.useState("RS")
    const [destination, setDestination] = React.useState("US")
    const [purpose, setPurpose] = React.useState("TOURISM")
    const [passportType, setPassportType] = React.useState("ORDINARY")
    const [loading, setLoading] = React.useState(true)
    const [error, setError] = React.useState("")

    React.useEffect(() => {
        async function load() {
            try {
                const r = await fetch(`${apiBase}/api/visa?action=lookups`)
                const j = await r.json()
                setCountries(j.countries || [])
                setPurposes(j.purposes || [])
                setPassports(j.passports || [])
            } catch {
                setError("Greška pri učitavanju podataka.")
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [apiBase])

    const onSubmit = async () => {
        setError("")
        try {
            const r = await fetch(`${apiBase}/api/visa?action=eligibility`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    citizenship,
                    residence,
                    destination,
                    purpose,
                    passport_type: passportType,
                }),
            })
            const j = await r.json()
            if (!r.ok) throw new Error(j.error || "Server error")
            sessionStorage.setItem("visa_result", JSON.stringify(j))
            window.location.href = "/visa-result"
        } catch {
            setError("Greška pri slanju zahteva.")
        }
    }

    const Select = (p: {
        value: string
        onChange: (value: string) => void
        options: Opt[]
        placeholder?: string
    }) => (
        <div className="visa-form__select-wrapper">
            <select
                className="visa-form__select"
                value={p.value}
                onChange={(e) => p.onChange(e.target.value)}
            >
                {p.placeholder && (
                    <option value="" disabled hidden>
                        {p.placeholder}
                    </option>
                )}
                {p.options.map((o: Opt) => (
                    <option key={o.code} value={o.code}>
                        {o.name}
                    </option>
                ))}
            </select>
        </div>
    )

    if (loading) return <div>Učitavanje…</div>
    if (error) return <div className="visa-form__error">{error}</div>

    return (
        <div className="visa-form">
            <div className="visa-form__field">
                <label className="visa-form__label">Pasoš</label>
                <Select
                    value={passportType}
                    onChange={setPassportType}
                    options={passports}
                />
            </div>

            <div className="visa-form__field">
                <label className="visa-form__label">Državljanstvo</label>
                <Select
                    value={citizenship}
                    onChange={setCitizenship}
                    options={countries}
                />
            </div>

            <div className="visa-form__field">
                <label className="visa-form__label">Boravište</label>
                <Select
                    value={residence}
                    onChange={setResidence}
                    options={countries}
                />
            </div>

            <div className="visa-form__field">
                <label className="visa-form__label">Destinacija</label>
                <Select
                    value={destination}
                    onChange={setDestination}
                    options={countries}
                />
            </div>

            <div className="visa-form__field">
                <label className="visa-form__label">Svrha</label>
                <Select value={purpose} onChange={setPurpose} options={purposes} />
            </div>

            <button className="visa-form__submit" onClick={onSubmit}>
                Proveri uslove
            </button>
        </div>
    )
}

addPropertyControls(VisaForm, {
    apiBase: {
        type: ControlType.String,
        title: "API Base",
        defaultValue: "https://visa-eligibility-engine.vercel.app",
    },
})
