/**
 * Rota /avaliar: link curto para pedir avaliação no Google com prévia bonita no WhatsApp.
 *
 * O link do Google (g.page/.../review) aparece no WhatsApp sem imagem e com texto em
 * inglês, porque a prévia vem das tags do Google e não dá para mudar. Esta rota devolve
 * um HTML 200 com as tags Open Graph da CNC (logo, título e descrição em português),
 * que é o que o robô do WhatsApp lê, e o navegador de quem clica é mandado na hora
 * para o link de avaliação por JavaScript.
 *
 * Não pode ser um redirect 301/302: o robô seguiria o redirect e mostraria de novo a
 * prévia do Google. Pelo mesmo motivo não há meta refresh, que alguns robôs seguem.
 *
 * Fala com: src/content/site.ts (googleAvaliacao) e public/og.png.
 */
import { site } from "@/content/site";

const BASE = "https://cncsistemas.com.br";

/** Devolve a página de prévia e redirecionamento. Sem efeito colateral. */
export function GET() {
  const destino = site.googleAvaliacao;
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Avalie a CNC Sistemas no Google</title><meta name="robots" content="noindex"><meta property="og:type" content="website"><meta property="og:url" content="${BASE}/avaliar"><meta property="og:site_name" content="CNC Sistemas"><meta property="og:title" content="Avalie a CNC Sistemas no Google"><meta property="og:description" content="Leva menos de um minuto e ajuda muito o nosso trabalho. Obrigado!"><meta property="og:image" content="${BASE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.ico"><script>location.replace(${JSON.stringify(destino)})</script></head><body style="font-family:system-ui;text-align:center;padding:3rem 1rem"><a href="${destino}">Abrir avaliação no Google</a></body></html>`;
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
