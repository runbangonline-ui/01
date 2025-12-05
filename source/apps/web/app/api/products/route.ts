export async function GET(req: Request) {
  const apiUrl = process.env.NEXT_PUBLIC_BFF_URL + "/products";
  const res = await fetch(apiUrl, { cache: "no-store" });
  return Response.json(await res.json());
}
