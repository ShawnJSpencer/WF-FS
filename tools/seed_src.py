# Starting list for WF-FS. Fill this in from her spreadsheet or paper list, then run:
#   python3 tools/build_seed.py seed.js
# Each category: (name, emoji, rows). Each row: (item name, how many, [expiration dates]).
# Dates are written "M/YY" (e.g. "3/27") or just a year ("2045"). Leave the list empty if there are none.
# (The seed.js in the repo right now is a blank starter list — common items, all at 0.)
SEED = [
 ("Household", "🧼", [
  ("Toilet Paper", 0, []), ("Dish Soap", 0, []),
 ]),
 ("Longterm", "🌾", [
  ("Hard White Wheat", 0, ["2053"]),
 ]),
]
