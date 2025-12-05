export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const { search } = new URL(req.url);
  const apiUrl = process.env.NEXT_PUBLIC_BFF_URL + `/products/${params.slug}${search}`;
  const res = await fetch(apiUrl, { cache: "no-store" });
  return Response.json(await res.json());
}
