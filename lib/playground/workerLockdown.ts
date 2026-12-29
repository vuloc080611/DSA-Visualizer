/**
 * Runs once in a worker, before any user code.
 *
 * The worker already has no DOM, cookies or localStorage. This also removes the ways a script
 * could reach the network, same-origin storage or other tabs, so code from a shared link has
 * nothing to talk to. Names are blanked on the whole prototype chain because
 * `(function(){}).constructor("return this")()` hands out the real global object.
 */
const BLOCKED = [
  "fetch",
  "XMLHttpRequest",
  "WebSocket",
  "WebSocketStream",
  "WebTransport",
  "EventSource",
  "importScripts",
  "Worker",
  "SharedWorker",
  "BroadcastChannel",
  "MessageChannel",
  "indexedDB",
  "caches",
  "cookieStore",
  "navigator",
  "postMessage",
  "close",
] as const;

export type Reply = (message: unknown) => void;

export function lockDownWorker(scope: typeof globalThis): Reply {
  const reply = (scope as unknown as { postMessage: Reply }).postMessage.bind(scope);

  for (const name of BLOCKED) {
    Object.defineProperty(scope, name, { value: undefined, writable: false, configurable: false });
    for (let proto = Object.getPrototypeOf(scope); proto; proto = Object.getPrototypeOf(proto)) {
      if (Object.prototype.hasOwnProperty.call(proto, name)) {
        Object.defineProperty(proto, name, { value: undefined, writable: false, configurable: false });
      }
    }
  }

  return (message) => {
    try {
      reply(message);
    } catch {
      // User code may return functions or symbols, which cannot be cloned across threads.
      reply(JSON.parse(JSON.stringify(message)));
    }
  };
}
