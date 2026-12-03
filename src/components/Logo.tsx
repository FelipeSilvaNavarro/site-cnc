"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Logo da CNC no cabeçalho.
 *
 * Usa /public/logo.png, tirado do PNG mestre por ~/Scripts/cnc/gerar_logos_web.py. Se faltar,
 * exibe a marca em texto como fallback. O SVG antigo perdeu o olho do pégaso,
 * por isso não volta.
 */
export default function Logo({ className = "" }: { className?: string }) {
  const [erro, setErro] = useState(false);

  if (erro) {
    return (
      <span className="flex items-baseline gap-2">
        <span className="text-2xl font-extrabold tracking-tightest text-brand-700">
          CNC
        </span>
        <span className="hidden text-xs font-semibold text-ink-muted sm:block">
          Sistemas &amp; Representações
        </span>
      </span>
    );
  }

  return (
    <Image
      src="/logo.png"
      alt="CNC Sistemas & Representações"
      width={600}
      height={534}
      priority
      className={`h-12 w-auto lg:h-16 ${className}`}
      onError={() => setErro(true)}
    />
  );
}
