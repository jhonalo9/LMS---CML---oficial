// app/api/niubiz/callback/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const transactionToken = formData.get('transactionToken')?.toString() || '';
  const camposRecibidos = Object.fromEntries(formData.entries());

  const html = `
    <!DOCTYPE html>
    <html>
      <body>
        <script>
          window.parent.postMessage(
            {
              type: 'niubiz-callback',
              transactionToken: ${JSON.stringify(transactionToken)},
              raw: ${JSON.stringify(camposRecibidos)}
            },
            window.location.origin
          );
        </script>
      </body>
    </html>
  `;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html' }
  });
}