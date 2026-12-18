/**
 * Marks <html> as an institutional page before the first paint, so the page scrollbar takes the v2 identity
 * (institucional.css, html[data-ins]). It replaced html:has(.ins), which made every DOM change of the swarm in
 * movement 3 re-check <html> (round 39). Server component on purpose: a <script> rendered by a client component never
 * runs after hydration. These pages reach the rest of the site only through full page loads, so the mark never leaks.
 */
export function MarcaHtml() {
  return <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.setAttribute("data-ins","")' }} />;
}
