"use client";

import { ArrowUpRight } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { pedirContato, type EstadoPedido } from "./acoes";

const inicial: EstadoPedido = { status: "inicial" };

export function FormularioImplantacao({ canal }: { canal?: string }) {
  const [estado, enviar, pendente] = useActionState(pedirContato.bind(null, canal), inicial);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [resumo, setResumo] = useState("");
  const [consentiu, setConsentiu] = useState(false);

  const tituloConfirmacao = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (estado.status === "enviado") tituloConfirmacao.current?.focus();
  }, [estado.status]);

  if (estado.status === "enviado") {
    return (
      <div role="status" className="implantacao-confirmacao">
        <h2 ref={tituloConfirmacao} tabIndex={-1}>Pedido recebido.</h2>
        <p>A Infuser vai usar o e-mail informado para falar sobre este processo.</p>
      </div>
    );
  }

  return (
    <form action={enviar} className="implantacao-form" aria-labelledby="implantacao-form-titulo" aria-busy={pendente}>
      <h2 id="implantacao-form-titulo">Pedir contato</h2>
      {estado.status === "erro" && <p role="alert" className="implantacao-erro">{estado.mensagem}</p>}
      <div className="implantacao-campo">
        <label htmlFor="implantacao-nome">Seu nome</label>
        <input id="implantacao-nome" name="nome" autoComplete="name" required minLength={2} maxLength={100}
          value={nome} onChange={(event) => setNome(event.target.value)} />
      </div>
      <div className="implantacao-campo">
        <label htmlFor="implantacao-email">E-mail para retorno</label>
        <input id="implantacao-email" name="email" type="email" autoComplete="email" required maxLength={254}
          value={email} onChange={(event) => setEmail(event.target.value)} />
      </div>
      <div className="implantacao-campo">
        <label htmlFor="implantacao-resumo">Resumo do processo <span>(opcional)</span></label>
        <textarea id="implantacao-resumo" name="resumo" rows={4} maxLength={1500} aria-describedby="implantacao-resumo-ajuda"
          value={resumo} onChange={(event) => setResumo(event.target.value)} />
        <p id="implantacao-resumo-ajuda">Cole só o trecho que quiser compartilhar, sem dados de clientes ou credenciais.</p>
      </div>
      <label className="implantacao-consentimento">
        <input name="consentimento" type="checkbox" required value="sim"
          checked={consentiu} onChange={(event) => setConsentiu(event.target.checked)} />
        <span>Autorizo a Infuser a entrar em contato sobre este pedido.</span>
      </label>
      <div className="implantacao-acoes">
        <button type="submit" disabled={pendente}>
          {pendente ? "Enviando…" : "Enviar pedido"}
          {!pendente && <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />}
        </button>
        <a className="implantacao-privacidade" href="/privacidade">Política de privacidade</a>
      </div>
    </form>
  );
}
