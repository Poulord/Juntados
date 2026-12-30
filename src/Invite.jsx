import React, { useMemo } from "react";
import qrcode from "qrcode-generator";

// Un enlace completo (con http://) evita que cada navegador interprete la dirección a su manera.
export default function Invite({ code, origin, notify }) {
  // La web puede vivir en una subcarpeta (GitHub Pages: /Juntados/).
  const url =
    (origin ? origin + "/" : new URL(".", location.href).href) +
    "?sala=" +
    code;
  const local = /\/\/(localhost|127\.|\[::1\])/.test(url);
  const { path, size } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(url);
    qr.make();
    const n = qr.getModuleCount();
    let d = "";
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (qr.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`;
    return { path: d, size: n + 6 };
  }, [url]);
  async function copy(text, done) {
    try {
      await navigator.clipboard.writeText(text);
      notify(done);
    } catch {
      notify(text);
    }
  }
  async function share() {
    if (!navigator.share) return copy(url, "Enlace copiado.");
    try {
      await navigator.share({ url });
    } catch (e) {
      if (e.name !== "AbortError") copy(url, "Enlace copiado.");
    }
  }
  if (local)
    return (
      <div className="invite invite-local">
        <h2>Los móviles aún no pueden entrar</h2>
        <p>
          Este ordenador no está en ninguna red. Conéctalo a la misma Wi-Fi que
          los móviles y recarga la página.
        </p>
      </div>
    );
  return (
    <div className="invite">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={"Código QR para entrar en la sala " + code}
        shapeRendering="crispEdges"
      >
        <rect width={size} height={size} fill="#fff" />
        <path d={path} fill="#17130F" />
      </svg>
      <div className="invite-texto">
        <h2>Apunta con la cámara del móvil</h2>
        <p>¿No va? Escribe esta dirección entera en el navegador:</p>
        <code>{url}</code>
        <div className="invite-botones">
          <button type="button" className="button secondary" onClick={share}>
            Mandar enlace
          </button>
          <button
            type="button"
            className="button secondary"
            onClick={() => copy(code, "Código copiado.")}
          >
            Copiar código
          </button>
        </div>
      </div>
    </div>
  );
}
