// Adds notes_sr (Serbian) alongside every notes field in rules.v1.json
const fs = require("fs")
const path = require("path")

const RULES_PATH = path.join(
    __dirname,
    "../visa-engine/data/rules/rules.v1.json"
)

// All unique notes values found in the dataset → Serbian translation
const SR = {
    "visa is required, input your information and we'll get back to you":
        "potrebna je viza, unesite vaše podatke i javićemo vam se",
    "visa-free 90": "bez vize 90",
    "eVisa": "eViza",
    "visa-free": "bez vize",
    "e-visa on arrival 30": "eViza po dolasku 30",
    "visa-free 30": "bez vize 30",
    "visa on arrival 30": "viza po dolasku 30",
    "e-visa on arrival 90": "eViza po dolasku 90",
    "visa-free 180": "bez vize 180",
    "ETA 90": "ETA 90",
    "visa-free 60": "bez vize 60",
    "visa-free 14": "bez vize 14",
    "visa-free 120": "bez vize 120",
    "visa on arrival 45": "viza po dolasku 45",
    "ETA -90": "ETA 90",
    "tourist registration": "turistička registracija",
    "tourist card": "turistička kartica",
    "visa-free 360": "bez vize 360",
    "visa-free 15": "bez vize 15",
    "e-visa on arrival 150": "eViza po dolasku 150",
    "ETA 180": "ETA 180",
    "visa-free 21": "bez vize 21",
    "pre-enrolment 90": "prethodno prijavljivanje 90",
    "pre-enrolment": "prethodno prijavljivanje",
    "visa-free 28": "bez vize 28",
    "eTA 90": "ETA 90",
    "e-ticket": "e-karta",
    "visa on arrival 60": "viza po dolasku 60",
    "evisitors 60": "eVisitors 60",
    "e-visitors 90": "e-Visitors 90",
    "visa-free 45": "bez vize 45",
    "e-visa on arrival 15": "eViza po dolasku 15",
    "e-visa on arrival 12": "eViza po dolasku 12",
    "visa on arrival 31": "viza po dolasku 31",
    "not admitted": "ulaz nije dozvoljen",
    "ETA - 30": "ETA 30",
    "eVisa 15": "eViza 15",
    "ETA -180": "ETA 180",
    "visa-free180": "bez vize 180",
    "visa-free14": "bez vize 14",
    "visa-free 42": "bez vize 42",
    "visa on arrival 42": "viza po dolasku 42",
    "exit-entry permit": "dozvola za ulaz i izlaz",
    "evisitors 30": "eVisitors 30",
    "e-visa on arrival 120": "eViza po dolasku 120",
    "ETA - 60": "ETA 60",
    "visa on arrival": "viza po dolasku",
    "visa on arrival 15": "viza po dolasku 15",
    "visa on arrival 90": "viza po dolasku 90",
    "e-visa on arrival": "eViza po dolasku",
}

const rules = JSON.parse(fs.readFileSync(RULES_PATH, "utf8"))

let translated = 0
let untranslated = []

const updated = rules.map((rule) => {
    const notes = rule.outcome_json?.notes
    if (notes === undefined) return rule

    const sr = SR[notes]
    if (sr === undefined) {
        untranslated.push(notes)
        return rule
    }

    return {
        ...rule,
        outcome_json: {
            ...rule.outcome_json,
            notes_sr: sr,
        },
    }
    translated++
})

// Recount properly
const translatedCount = updated.filter(
    (r) => r.outcome_json?.notes_sr !== undefined
).length

fs.writeFileSync(RULES_PATH, JSON.stringify(updated, null, 2), "utf8")

console.log(`Done. ${translatedCount} rules now have notes_sr.`)
if (untranslated.length) {
    const unique = [...new Set(untranslated)]
    console.log(`Untranslated notes (${unique.length}):`)
    unique.forEach((n) => console.log(`  "${n}"`))
} else {
    console.log("All notes translated.")
}
