import { handlers } from "@/lib/server-handlers";
export const dynamic = "force-dynamic";
export const GET = (request: Request) => handlers.listFlags(request);
export const POST = (request: Request) => handlers.createFlag(request);
export const PATCH = (request: Request) => handlers.patchFlag(request);
