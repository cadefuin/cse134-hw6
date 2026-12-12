export async function GET() {
  const key = import.meta.env.ITCH_API_KEY;
  if (!key) throw new Error('ITCH_API_KEY is not set');

  const res = await fetch(`https://itch.io/api/1/${key}/my-games`);
  if (!res.ok) throw new Error(`itch API returned ${res.status}`);

  const data = await res.json();
  if (data.errors) throw new Error(data.errors.join(', '));

  const games = data.games
    .filter((g: any) => g.published_at) // skip drafts
    .map((g: any) => ({
      title: g.title,
      cover: g.cover_url ?? null,
      tagline: g.short_text ?? '',
      url: g.url,
    }));

  return new Response(JSON.stringify(games), {
    headers: { 'Content-Type': 'application/json' },
  });
}