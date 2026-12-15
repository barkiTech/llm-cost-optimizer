import { ImageResponse } from '@vercel/og';
import { createElement } from 'react';

interface ApiReq {
  query?: { annual?: string | string[]; monthly?: string | string[] };
}

interface ApiRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { send: (body: Buffer) => void };
}

export default async function handler(req: ApiReq, res: ApiRes) {
  const annual = Array.isArray(req.query?.annual)
    ? req.query.annual[0]
    : req.query?.annual || '$0';
  const monthly = Array.isArray(req.query?.monthly)
    ? req.query.monthly[0]
    : req.query?.monthly || '$0';

  const imageResponse = new ImageResponse(
    createElement(
      'div',
      {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '64px',
          fontFamily: 'sans-serif',
        },
      },
      createElement(
        'div',
        { style: { fontSize: '28px', color: '#818cf8', fontWeight: 700 } },
        'METERLINE • LLM COST OPTIMIZER'
      ),
      createElement(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
        createElement(
          'div',
          { style: { fontSize: '36px', color: '#cbd5e1' } },
          'Potential Annual LLM API Savings'
        ),
        createElement(
          'div',
          { style: { fontSize: '96px', fontWeight: 800, color: '#34d399' } },
          `${annual}/yr`
        ),
        createElement(
          'div',
          { style: { fontSize: '30px', color: '#94a3b8' } },
          `(${monthly}/month saved via model routing, caching & batching)`
        )
      ),
      createElement(
        'div',
        { style: { fontSize: '24px', color: '#64748b' } },
        'Run your own free workload audit →'
      )
    ),
    { width: 1200, height: 630 }
  );

  const arrayBuffer = await imageResponse.arrayBuffer();
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  return res.status(200).send(Buffer.from(arrayBuffer));
}