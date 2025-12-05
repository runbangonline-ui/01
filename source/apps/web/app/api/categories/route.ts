export async function GET() {
  const res = await fetch(process.env.NEXT_PUBLIC_BFF_URL + "/categories", {
    cache: "no-store",
  });
  return Response.json(await res.json());
}
