export async function GET(request: Request) {
  const { search } = new URL(request.url);
  const response = await fetch(process.env.NEXT_PUBLIC_BFF_URL + `/products${search}`);

  return Response.json(await response.json());
}
