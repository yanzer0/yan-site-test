/**
 * Runs before the first paint, so the opening (Entrada.tsx) never flashes the page behind it: a repeat visit in the
 * same browser session hides the layer at once; otherwise it drops `sem-js` (the CSS fallback that fades the layer
 * out when no script runs) and marks <html> so the page under it does not scroll. Server component on purpose: a
 * <script> rendered by a client component never runs after hydration.
 */
export const ENTRADA_VISTA = "infuser-entrada";

const DECIDE = `(function(){var h=document.documentElement,d=document.getElementById("entrada");try{if(sessionStorage.getItem("${ENTRADA_VISTA}")){h.dataset.entrada="vista";return}}catch(e){}if(d){d.classList.remove("sem-js");h.dataset.entrada="aberta"}})()`;

export function EntradaDecide() {
  return <script dangerouslySetInnerHTML={{ __html: DECIDE }} />;
}
