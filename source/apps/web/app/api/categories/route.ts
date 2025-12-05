export async function GET() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BFF_URL}/categories`);
  return Response.json(await response.json());
}
