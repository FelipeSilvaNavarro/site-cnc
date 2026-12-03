"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { gsap, MIDIA, useCena } from "./gsap";
import { sistemas, sistemasIntro } from "@/content/sistemas";
import { site } from "@/content/site";

/**
 * Os três portes numa esteira horizontal: no desktop a cena trava e a rolagem
 * vertical anda a esteira para o lado, painel por painel. No celular e sem
 * movimento, os painéis empilham na vertical.
 *
 * `telas` diz, por slug, se a captura real do sistema existe (a conferência de
 * arquivo é do servidor, por isso vem de fora). Com captura, ela entra no
 * painel do porte.
 */
const ESTILO: Record<string, { fundo: string; texto: string; suave: string; linha: string; link: string }> = {
  pro: {
    fundo: "bg-brand-600",
    texto: "text-papel",
    suave: "text-brand-100",
    linha: "border-papel/20",
    link: "bg-papel text-ink hover:bg-signal-500",
  },
  medio: {
    fundo: "bg-noite-800 ring-1 ring-inset ring-papel/10",
    texto: "text-papel",
    suave: "text-papel/70",
    linha: "border-papel/15",
    link: "bg-papel text-ink hover:bg-signal-500",
  },
  simples: {
    fundo: "bg-signal-500",
    texto: "text-ink",
    suave: "text-ink/75",
    linha: "border-ink/15",
    link: "bg-ink text-papel hover:bg-noite-700",
  },
};

export default function CenaPortes({ telas }: { telas: Record<string, boolean> }) {
  const ref = useRef<HTMLElement>(null);

  useCena(ref, (mm, el) => {
    mm.add(MIDIA.desktop, () => {
      const trilho = el.querySelector<HTMLElement>("[data-trilho]");
      if (!trilho) return;
      const distancia = () => trilho.scrollWidth - window.innerWidth;
      gsap.to(trilho, {
        x: () => -distancia(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${distancia()}`,
          scrub: 0.8,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
    });
  });

  // Na esteira o trilho é um grid de uma linha só (grid-flow-col): a linha tem a altura do
  // cartão mais alto e os outros esticam até ela, então os três ficam iguais mesmo com o PRO
  // levando a captura. Com flex e items-center, cada cartão tinha a própria altura.
  return (
    <section ref={ref} className="grao relative overflow-hidden bg-noite text-papel" aria-labelledby="portes-titulo">
      <div
        data-trilho=""
        className="relative z-[2] flex flex-col gap-5 px-5 py-20 sm:px-8 lg:px-12 lg:py-28 lg:cenas:grid lg:cenas:h-screen lg:cenas:w-max lg:cenas:auto-cols-max lg:cenas:grid-flow-col lg:cenas:content-center lg:cenas:gap-6 lg:cenas:py-0"
      >
        {/* Painel de abertura */}
        <div className="flex flex-col justify-center lg:mb-8 lg:max-w-3xl lg:cenas:mb-0 lg:cenas:w-[36vw] lg:cenas:min-w-[26rem] lg:cenas:pr-10">
          <h2 id="portes-titulo" className="larga text-[clamp(2.3rem,4.6vw,4.4rem)]">
            {sistemasIntro.titulo}
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-papel/70">
            Começa em {site.precos.pisoMensalPorExtenso} e depende do tamanho da operação, com
            instalação, migração dos dados e treinamento da equipe inclusos em qualquer porte.
          </p>
          <p className="mt-8 hidden items-center gap-3 text-sm font-semibold text-papel/60 lg:cenas:flex">
            <span aria-hidden="true" className="inline-block h-px w-10 bg-papel/40" />
            Role para ver os três
          </p>
        </div>

        {sistemas.map((s) => {
          const e = ESTILO[s.slug];
          const temTela = telas[s.slug];
          return (
            <article
              key={s.slug}
              className={`relative flex flex-col overflow-hidden rounded-cartao p-7 [container-type:inline-size] sm:p-10 lg:min-h-[34rem] lg:cenas:min-h-[78vh] lg:cenas:w-[min(68vw,58rem)] lg:cenas:flex-none ${e.fundo} ${e.texto}`}
            >
              {/* O nome mede pela largura do próprio cartão (cqi) e não pela da tela, porque na
                  esteira o cartão tem 68vw e no celular a tela inteira; 17cqi deixa o "SIMPLES",
                  que é o nome mais comprido (5,5 em), dentro do cartão em qualquer largura. */}
              <h3 className="larga whitespace-nowrap text-[clamp(2.25rem,17cqi,9.5rem)] leading-[0.85]">
                {s.nome}
              </h3>
              {/* Resumo e captura dividem a mesma linha, cada um na sua coluna. Até 03/12/2026 a
                  captura era absolute no canto do cartão e, entre 1024 e 1920 px, cobria o fim
                  do resumo ("caix", "que n") e deixava um buraco vazio embaixo dele. */}
              <div className={`mb-8 mt-6 grid gap-8 ${temTela ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,42%)] lg:gap-10" : ""}`}>
                <p className="semilarga max-w-xl text-[clamp(1.25rem,3.2cqi,1.75rem)] leading-snug">
                  {s.resumo}
                </p>
                {temTela && (
                  <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
                    <Image
                      src={`/fotos/telas/${s.slug}.jpg`}
                      alt={`Tela real do sistema ${s.nome}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 30vw"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <div className={`mt-auto grid gap-6 border-t pt-6 lg:grid-cols-2 lg:gap-10 ${e.linha}`}>
                <div>
                  <h4 className="text-sm font-semibold">Indicado para</h4>
                  <p className={`mt-2 text-[0.95rem] leading-relaxed ${e.suave}`}>{s.indicadoPara}</p>
                </div>
                <div className="flex flex-col">
                  <h4 className="text-sm font-semibold">Destaques</h4>
                  <ul className={`mt-2 space-y-1 text-[0.95rem] ${e.suave}`}>
                    {s.destaques.map((d) => (
                      <li key={d} className="flex gap-2">
                        <span aria-hidden="true">+</span>
                        {d}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/sistemas#${s.slug}`}
                    className={`mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors duration-300 ${e.link}`}
                  >
                    Ver o {s.nome} em detalhe
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

            </article>
          );
        })}
        <div aria-hidden="true" className="hidden lg:cenas:block lg:cenas:w-[6vw]" />
      </div>
    </section>
  );
}
