import { handlers } from "@/lib/server-handlers";
export const dynamic = "force-dynamic";
export const GET = (request: Request) => handlers.listExperiments(request);
export const POST = (request: Request) => handlers.createExperiment(request);
export const PATCH = (request: Request) => handlers.patchExperiment(request);
