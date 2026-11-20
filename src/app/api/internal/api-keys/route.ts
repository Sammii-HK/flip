import { handlers } from "@/lib/server-handlers";
export const dynamic = "force-dynamic";
export const GET = (request: Request) => handlers.keys(request);
export const POST = (request: Request) => handlers.keys(request);
export const DELETE = (request: Request) => handlers.keys(request);
