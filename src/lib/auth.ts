// Data-plane and single-operator management authorisation live together in
// service.ts. Production routes use server-handlers.ts; browser SDK keys never
// grant management privileges. No authentication helper returns a raw API key.
export { flipHandlers } from "./service";
