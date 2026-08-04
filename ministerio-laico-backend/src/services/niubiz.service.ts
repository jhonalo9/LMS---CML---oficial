/**
 * Servicio de integración con Niubiz (VisaNet Perú)
 * Flujo: 1) Security Token -> 2) Session Token -> 3) Authorization
 */

interface NiubizConfig {
  merchantId: string;
  user: string;
  password: string;
  baseUrl: string;
}

function getNiubizConfig(): NiubizConfig {
  const isProd = process.env.NIUBIZ_ENV === 'production';

  return {
    merchantId: process.env.NIUBIZ_MERCHANT_ID || '',
    user: process.env.NIUBIZ_USER || '',
    password: process.env.NIUBIZ_PASSWORD || '',
    baseUrl: isProd
      ? 'https://apiprod.vnforapps.com'
      : 'https://apisandbox.vnforappstest.com'
  };
}

/**
 * 1. Obtener security token (válido ~2 horas)
 */
export async function getSecurityToken(): Promise<string> {
  const config = getNiubizConfig();
  const credentials = Buffer.from(`${config.user}:${config.password}`).toString('base64');

  const response = await fetch(`${config.baseUrl}/api.security/v1/security`, {
    method: 'GET',
    headers: {
      Authorization: `Basic ${credentials}`
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error obteniendo security token de Niubiz: ${response.status} ${text}`);
  }

  // Niubiz devuelve el token como texto plano
  const token = await response.text();
  return token.trim();
}

/**
 * 2. Crear sesión de pago (genera el sessionKey para el formulario embebido)
 */
export async function createSession(
  amount: number,
  antifraud?: {
    email?: string;
    documentNumber?: string;
    ipAddress?: string;
  }
) {
  const config = getNiubizConfig();
  const token = await getSecurityToken();

  const body = {
    channel: 'web',
    amount,
    antifraud: {
      clientIp: antifraud?.ipAddress || '127.0.0.1',
      merchantDefineData: {
        MDD4: antifraud?.email || '',
        MDD32: antifraud?.documentNumber || '',
        MDD75: 'N', // Registrado (N = no registrado)
        MDD77: 'N'  // Nueva cuenta
      }
    }
  };

  const response = await fetch(
    `${config.baseUrl}/api.ecommerce/v2/ecommerce/token/session/${config.merchantId}`,
    {
      method: 'POST',
      headers: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }
  );

  const data = await response.json();

  if (!response.ok || !data.sessionKey) {
    throw new Error(`Error creando sesión Niubiz: ${JSON.stringify(data)}`);
  }

  return {
    sessionKey: data.sessionKey as string,
    merchantId: config.merchantId
  };
}

/**
 * 3. Autorizar la transacción (después de que el frontend obtiene el transactionToken)
 */
export async function authorizeTransaction(params: {
  transactionToken: string;
  purchaseNumber: string;
  amount: number;
  email?: string;
}) {
  const config = getNiubizConfig();
  const token = await getSecurityToken();

  const body = {
    channel: 'web',
    captureType: 'manual',
    countable: true,
    order: {
      tokenId: params.transactionToken,   // 👈 CORREGIDO: iba en "card.cardToken", debe ir aquí
      purchaseNumber: params.purchaseNumber,
      amount: params.amount,
      currency: 'PEN'
    }
  };

  const response = await fetch(
    `${config.baseUrl}/api.authorization/v3/authorization/ecommerce/${config.merchantId}`,
    {
      method: 'POST',
      headers: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }
  );

  const data = await response.json();

  //console.log('🔍 Respuesta CRUDA de Niubiz (autorización):', JSON.stringify(data, null, 2));
  //console.log('🔍 HTTP status:', response.status);

  // 👇 CORREGIDO: el éxito se identifica por order.actionCode === "000"
  const actionCode = data?.order?.actionCode;
  const success = response.ok && actionCode === '000';

  return {
    success,
    status: actionCode,
    raw: data,
    transactionId: data?.order?.transactionId,
    authorizationCode: data?.order?.authorizationCode,
    brand: data?.dataMap?.BRAND,
    card: data?.dataMap?.CARD,
    actionCode,
    actionDescription: data?.dataMap?.ACTION_DESCRIPTION || data?.errorMessage
  };
}

export default {
  getSecurityToken,
  createSession,
  authorizeTransaction
};