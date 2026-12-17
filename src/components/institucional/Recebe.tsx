import type { HTMLAttributes, ReactNode } from "react";
import { PackageCheck } from "lucide-react";
import { HoloCard } from "./HoloCard";

interface RecebeProps extends HTMLAttributes<HTMLDivElement> {
  /** What the client gets at the end of the movement; the copy stays exactly as approved. */
  children: ReactNode;
  /** "escuro" over the teal and night scenes, "claro" over paper. */
  tom: "escuro" | "claro";
}

/**
 * "O que você recebe" as a glass pass that tilts under the pointer (HoloCard, from the Profitize library, the same one
 * movement 3 uses). The sentence keeps its approved wording: the label is the original <strong>, only shown as a line.
 */
export function Recebe({ children, tom, className, ...rest }: RecebeProps): React.JSX.Element {
  return (
    <HoloCard
      className={`recebe recebe--${tom}${className ? ` ${className}` : ""}`}
      cardClassName="recebe__cartao"
      label="O que você recebe"
      maxTilt={8}
      {...rest}
    >
      <span className="recebe__selo" aria-hidden="true">
        <PackageCheck size={22} strokeWidth={1.7} />
      </span>
      <p className="recebe__texto">
        <strong>O que você recebe:</strong> {children}
      </p>
    </HoloCard>
  );
}
