export async function GET(request: Request, { params }: { params: { slug: string } }) {
  const { search } = new URL(request.url);
  const res = await fetch(process.env.NEXT_PUBLIC_BFF_URL + `/products/${params.slug}${search}`, {
    cache: "no-store",
  });

  return Response.json(await res.json());
}
