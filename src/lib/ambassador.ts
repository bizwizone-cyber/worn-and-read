/** User-facing line for a public ambassador, partner, or face-of role. */
export function ambassadorSentence(person: string, brand: string, title: string): string {
  const role = title.trim().toLowerCase();
  if (role === "brand ambassador") return `${person} is a brand ambassador for ${brand}.`;
  if (role === "partner") return `${person} is a partner of ${brand}.`;
  if (role === "signature partner") return `${person} is a signature partner of ${brand}.`;
  return `${person} holds the role of ${title} with ${brand}.`;
}
