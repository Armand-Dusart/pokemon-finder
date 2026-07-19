const SPECIAL_CASES = new Map<string, string>([
  ["farfetch d", "farfetchd"],
  ["farfetchd", "farfetchd"],
  ["sirfetch d", "sirfetchd"],
  ["sirfetchd", "sirfetchd"],
  ["mr mime", "mr-mime"],
  ["mime jr", "mime-jr"],
  ["nidoran female", "nidoran-f"],
  ["nidoran f", "nidoran-f"],
  ["nidoran male", "nidoran-m"],
  ["nidoran m", "nidoran-m"],
  ["type null", "type-null"],
  ["jangmo o", "jangmo-o"],
  ["hakamo o", "hakamo-o"],
  ["kommo o", "kommo-o"],
  ["porygon z", "porygon-z"],
  ["wo chien", "wo-chien"],
  ["chien pao", "chien-pao"],
  ["ting lu", "ting-lu"],
  ["chi yu", "chi-yu"],
]);

export function normalizePokemonSlug(query: string) {
  const normalized = query
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[♀]/g, " female ")
    .replace(/[♂]/g, " male ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

  return SPECIAL_CASES.get(normalized) ?? normalized.replace(/\s+/g, "-");
}
