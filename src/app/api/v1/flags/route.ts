import { handlers } from "@/lib/server-handlers";
export const dynamic = "force-dynamic";
export const GET = (request: Request) => handlers.bootstrap(request);
