import json
from pathlib import Path

import periodictable as pt

output_path = Path("src/data/isotope-data.json")

def format_isotope(symbol: str, mass_number: int) -> str:
    return f"{symbol}-{mass_number}"

entries = {}
for element in pt.elements:
    if element.number is None or element.number < 1 or element.number > 118:
        continue

    isotope_entries = []
    for isotope in element:
        abundance = getattr(isotope, "abundance", None)
        if abundance is None or abundance == 0:
            continue
        mass_number = getattr(isotope, "mass_number", None)
        if mass_number is None:
            mass_number = int(round(isotope.mass))
        isotope_entries.append((mass_number, abundance))

    isotope_entries.sort(key=lambda item: item[1], reverse=True)
    if not isotope_entries:
        entries[str(element.number)] = {
            "commonIsotopes": None,
            "naturalOccurrence": "Synthetic"
        }
        continue

    common_list = []
    for mass_number, abundance in isotope_entries:
        label = format_isotope(element.symbol, mass_number)
        common_list.append(label)

    entries[str(element.number)] = {
        "commonIsotopes": ", ".join(common_list[:3]),
        "naturalOccurrence": "Naturally occurring"
    }

output_path.write_text(json.dumps(entries, indent=2), encoding="utf-8")
print(f"Wrote {output_path} with {len(entries)} elements")
