import { ArrowUpRight } from "lucide-react";

import { CTA, CTA_HREF } from "@/app/institucional/conteudo";

/** the one call to action of the institutional pages (approved copy) */
export function Botao() {
  return (
    <a className="ins-btn" href={CTA_HREF}>
      {CTA}
      <span className="ins-btn__seta" aria-hidden="true">
        <ArrowUpRight size={18} strokeWidth={2} />
      </span>
    </a>
  );
}
