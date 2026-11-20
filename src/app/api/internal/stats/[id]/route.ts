import { handlers } from "@/lib/server-handlers";
export const dynamic = "force-dynamic";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handlers.stats(request, (await params).id);
}
