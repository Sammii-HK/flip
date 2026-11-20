import { FlipClient } from "./client";
declare global {
  interface Window {
    Flip: {
      init: (options: { apiKey: string; baseUrl?: string }) => FlipClient;
    };
  }
}
window.Flip = { init: (options) => new FlipClient(options) };
