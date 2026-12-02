import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pessoaLogada } from "@/lib/estudos/sessao";
import { confirmarCodigoAcao, pedirCodigoAcao, trocarEmailAcao } from "./acoes";
import "../../leads/leads.css";

export const metadata: Metadata = {
  title: "Estudos | Infuser",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

/** A URL só carrega o código do recado; a frase mora aqui (nada da query é impresso). */
const ERROS: Record<string, string> = {
  email: "Esse e-mail não parece válido.",
  muitas_tentativas: "Tentativas demais. Espere alguns minutos e tente de novo.",
  indisponivel: "Não consegui concluir agora. Tente de novo em instantes.",
  dados: "Digite os 6 números do código.",
  codigo: "Código incorreto ou vencido. Confira o e-mail ou peça um novo.",
  expirou: "Faltou o e-mail. Comece de novo.",
};

export default async function EntrarEstudos({
  searchParams,
}: {
  searchParams: Promise<{ etapa?: string; erro?: string }>;
}) {
  if (await pessoaLogada()) redirect("/estudos");

  const params = await searchParams;
  const erro = params.erro ? ERROS[params.erro] : undefined;
  const jar = await cookies();
  const emailPedido = jar.get("infuser_estudos_email")?.value;
  const etapaCodigo = params.etapa === "codigo" && Boolean(emailPedido);

  return (
    <main className="lp" style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
      <div className="lp-wrap" style={{ maxWidth: 440, width: "100%" }}>
        <Card>
          <CardHeader>
            <CardTitle>Estudos de Ciência de Dados</CardTitle>
            <CardDescription>
              {etapaCodigo
                ? `Se ${emailPedido} estiver liberado, o código chega em instantes. Ele vale por 10 minutos.`
                : "Acesso só para e-mails liberados. Digite o seu e receba um código de acesso."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {erro && (
              <p className="lp-recado" data-tom="erro" role="alert">
                {erro}
              </p>
            )}
            {etapaCodigo ? (
              <div style={{ display: "grid", gap: 14 }}>
                <form action={confirmarCodigoAcao} style={{ display: "grid", gap: 12 }}>
                  <div style={{ display: "grid", gap: 6 }}>
                    <Label htmlFor="codigo">Código de 6 números</Label>
                    <Input
                      id="codigo"
                      name="codigo"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9 ]{6,7}"
                      maxLength={7}
                      required
                      autoFocus
                    />
                  </div>
                  <Button type="submit">Entrar</Button>
                </form>
                <form action={pedirCodigoAcao}>
                  <input type="hidden" name="email" value={emailPedido} />
                  <Button type="submit" variant="outline" style={{ width: "100%" }}>
                    Enviar outro código
                  </Button>
                </form>
                <form action={trocarEmailAcao}>
                  <Button type="submit" variant="ghost" style={{ width: "100%" }}>
                    Usar outro e-mail
                  </Button>
                </form>
              </div>
            ) : (
              <form action={pedirCodigoAcao} style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "grid", gap: 6 }}>
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" name="email" type="email" autoComplete="email" required autoFocus />
                </div>
                <Button type="submit">Receber código</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
