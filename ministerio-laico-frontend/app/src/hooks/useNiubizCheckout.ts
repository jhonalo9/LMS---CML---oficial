// app/src/hooks/useNiubizCheckout.ts
import { useCallback, useRef } from 'react';

const NIUBIZ_SCRIPT_URL =
  process.env.NEXT_PUBLIC_NIUBIZ_ENV === 'production'
    ? 'https://static-content.vnforapps.com/v2/js/checkout.js'
    : 'https://static-content-qas.vnforapps.com/v2/js/checkout.js';

interface AbrirCheckoutParams {
  sessionKey: string;
  merchantId: string;
  purchaseNumber: string;
  amount: string;
}

interface NiubizResultado {
  transactionToken: string;
  [key: string]: any;
}

export default function useNiubizCheckout() {
  const contenedorRef = useRef<HTMLDivElement | null>(null);

  const abrirCheckout = useCallback((params: AbrirCheckoutParams): Promise<NiubizResultado> => {
    return new Promise((resolve, reject) => {
      try {
        if (contenedorRef.current) {
          contenedorRef.current.remove();
        }

        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.background = 'rgba(0,0,0,0.5)';
        overlay.style.zIndex = '9999';
        overlay.style.display = 'flex';
        overlay.style.alignItems = 'center';
        overlay.style.justifyContent = 'center';
        contenedorRef.current = overlay;

        const panel = document.createElement('div');
        panel.style.background = 'white';
        panel.style.padding = '16px';
        panel.style.borderRadius = '12px';
        panel.style.position = 'relative';

        const botonCerrar = document.createElement('button');
        botonCerrar.type = 'button';
        botonCerrar.textContent = '✕';
        botonCerrar.style.position = 'absolute';
        botonCerrar.style.top = '4px';
        botonCerrar.style.right = '8px';
        botonCerrar.style.background = 'transparent';
        botonCerrar.style.border = 'none';
        botonCerrar.style.fontSize = '18px';
        botonCerrar.style.cursor = 'pointer';

        const iframe = document.createElement('iframe');
        iframe.style.width = '420px';
        iframe.style.height = '480px';
        iframe.style.border = 'none';

        // Listener del mensaje que llega desde el callback de Niubiz
        function limpiar() {
          window.removeEventListener('message', onMessage);
          overlay.remove();
          contenedorRef.current = null;
        }

        function onMessage(event: MessageEvent) {
          if (event.origin !== window.location.origin) return;
          if (event.data?.type !== 'niubiz-callback') return;

          limpiar();

          if (event.data.transactionToken) {
            resolve({ transactionToken: event.data.transactionToken, raw: event.data.raw });
          } else {
            reject(new Error('No se recibió transactionToken de Niubiz'));
          }
        }

        window.addEventListener('message', onMessage);

        botonCerrar.onclick = () => {
          limpiar();
          reject(new Error('CANCELADO_USUARIO'));
        };

        panel.appendChild(botonCerrar);
        panel.appendChild(iframe);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);

        const iframeDoc = iframe.contentWindow?.document;
        if (!iframeDoc) {
          window.removeEventListener('message', onMessage);
          reject(new Error('No se pudo inicializar el checkout'));
          return;
        }

        iframeDoc.open();
        iframeDoc.write(`
          <!DOCTYPE html>
          <html>
            <body style="margin:0;display:flex;align-items:center;justify-content:center;height:100%;font-family:sans-serif;">
              <form id="formNiubiz" action="${window.location.origin}/api/niubiz/callback" method="POST">
                <script
                  src="${NIUBIZ_SCRIPT_URL}"
                  data-sessiontoken="${params.sessionKey}"
                  data-channel="web"
                  data-merchantid="${params.merchantId}"
                  data-purchasenumber="${params.purchaseNumber}"
                  data-amount="${params.amount}"
                  data-expirationminutes="20"
                  data-timeouturl="about:blank"
                  data-merchantlogo=""
                  data-formbuttoncolor="#7c3aed"
                ></script>
              </form>
            </body>
          </html>
        `);
        iframeDoc.close();
      } catch (err) {
        reject(err);
      }
    });
  }, []);

  return { abrirCheckout };
}