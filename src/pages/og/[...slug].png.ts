import type { APIRoute } from 'astro';
import { ogTargets, renderOG, type OgTarget } from '../../lib/og';

export async function getStaticPaths() {
  const targets = await ogTargets();
  return targets.map((target) => ({ params: { slug: target.slug }, props: { target } }));
}

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOG(props.target as OgTarget);
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
