# Flashcard Design & Export Formats

## Atomic Card Types
- **Definition**: `What is [Term]?` → Concise formal definition.
- **Theorem**: `State [Theorem Name] and its required hypotheses.` → Hypotheses + Conclusion.
- **Formula**: `Write the formula for [Quantity] and define each symbol.` → LaTeX equation + variable meanings.
- **Trap / Mistake**: `When does [Common Rule] fail?` → Counterexample or violated assumption.

## Anki-Compatible CSV Format
- Quote fields containing commas or newlines.
- Use `\( ... \)` for inline LaTeX in Anki MathJax.
- Include a `Tags` column (e.g., `SIM1002::Week3::Derivatives`) and a `Source` column or footer.
