import Image from "next/image";
import type { ReactNode } from "react";

/**
 * Closing call, from the ProfitizeBuild "Colina" template (section "rodape"): the landscape in full daylight ends the
 * night-to-day story, the closing copy sits on the calm sky, a glass panel carries the links and the giant Infuser
 * mark, and the front hill hides the foot of the mark. Landscape: Codex, day grade of the v2 palette.
 * The front hill is served as the original WebP: the image optimizer may answer JPEG, which drops its alpha.
 * motion/fecho.ts only lifts the copy and raises the mark from behind the hill when the section arrives.
 */
const LINKS = [
  { href: "#protocolo", rotulo: "O Protocolo" },
  { href: "#casos", rotulo: "Casos" },
  { href: "#duvidas", rotulo: "Dúvidas" },
] as const;

export function Fecho({ cta, base = "" }: { cta: ReactNode; base?: string }) {
  return (
    <section className="ins-sec fim" data-marco="resto" data-tema="dia" data-fecho="">
      <div className="fim__ceu" aria-hidden="true">
        <Image src="/institucional/fecho/fim-fundo.webp" alt="" fill sizes="100vw" />
      </div>

      <div className="fim__copy">
        <h3 className="fim__pergunta" data-fim="">
          E o resto da empresa?
        </h3>
        <p className="fim__texto" data-fim="">
          O Protocolo roda de novo no processo seguinte. A empresa muda um processo por vez, confirma que funcionou e
          segue para o próximo.
        </p>
        <p className="ins-fecho fim__titulo" data-fim="">
          <strong>Qual processo da sua empresa a gente olha primeiro?</strong>
        </p>
        <div className="fim__cta" data-fim="">
          {cta}
        </div>
      </div>

      <footer className="fim__painel">
        <div className="fim__topo">
          <nav className="fim__links" aria-label="Rodapé">
            {LINKS.map((l) => (
              <a key={l.href} href={base + l.href}>
                {l.rotulo}
              </a>
            ))}
          </nav>
          <p className="fim__legal">© 2026 Infuser</p>
        </div>
        <span className="fim__marca" aria-hidden="true">
          <i />
        </span>
      </footer>

      <div className="fim__frente" aria-hidden="true">
        <Image src="/institucional/fecho/fim-frente.webp" alt="" width={1920} height={720} unoptimized />
      </div>
    </section>
  );
}
