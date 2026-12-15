import { ImageResponse } from '@vercel/og';
import { createElement } from 'react';

export const config = {
  runtime: 'edge',
};

export default function handler(req: Request) {
  const { searchParams } = new URL(req.url);
  const annual = searchParams.get('annual') || '$0';
  const monthly = searchParams.get('monthly') || '$0';

  return new ImageResponse(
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
}