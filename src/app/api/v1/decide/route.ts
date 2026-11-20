import { handlers } from "@/lib/server-handlers";
export const dynamic = "force-dynamic";
export const POST = (request: Request) => handlers.decide(request);
