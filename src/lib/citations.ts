import type { Publication } from "@/types/portfolio";

function citeKey(pub: Publication): string {
  const firstWord =
    pub.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .split(/\s+/)[0] || "work";
  return `salunkhe${pub.year}${firstWord}`;
}

export function formatBibTex(pub: Publication): string {
  const key = citeKey(pub);
  const type =
    pub.category === "patent"
      ? "misc"
      : pub.category === "magazine"
        ? "article"
        : "article";
  const author = pub.authors?.trim() || "Prathamesh Dattatraya Salunkhe";
  const lines = [
    `@${type}{${key},`,
    `  author = {${author}},`,
    `  title = {${pub.title}},`,
    pub.category === "patent"
      ? `  howpublished = {${pub.venue} (${pub.patentStatus || "Published"})},`
      : `  journal = {${pub.venue}},`,
    `  year = {${pub.year}},`,
  ];
  if (pub.doi) {
    lines.push(`  doi = {${pub.doi}},`);
  }
  if (pub.externalUrl) {
    lines.push(`  url = {${pub.externalUrl}},`);
  }
  lines.push(`  note = {${pub.publicationDate}}`);
  lines.push("}");
  return lines.join("\n");
}

export function formatApa(pub: Publication): string {
  const author = pub.authors?.trim() || "Salunkhe, P. D.";
  const doiPart = pub.doi ? ` https://doi.org/${pub.doi}` : "";
  const statusPart =
    pub.category === "patent" ? " [Patent publication]." : "";
  return `${author} (${pub.year}). ${pub.title}. ${pub.venue}.${statusPart}${doiPart}`;
}

export function bibFilename(pub: Publication): string {
  return `${citeKey(pub)}.bib`;
}
