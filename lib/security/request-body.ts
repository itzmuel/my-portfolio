export async function readLimitedBody(
  request: Request,
  maximumBytes: number,
  signal?: AbortSignal,
): Promise<{ text: string } | { tooLarge: true }> {
  const reader = request.body?.getReader();
  if (!reader) return { text: "" };
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await readChunk(reader, signal);
      if (done) break;
      size += value.byteLength;
      if (size > maximumBytes) {
        await reader.cancel();
        return { tooLarge: true };
      }

      function readChunk(
        reader: ReadableStreamDefaultReader<Uint8Array>,
        signal?: AbortSignal,
      ): Promise<ReadableStreamReadResult<Uint8Array>> {
        if (!signal) return reader.read();
        if (signal.aborted) return Promise.reject(signal.reason);
        return new Promise((resolve, reject) => {
          const cleanup = () => signal.removeEventListener("abort", onAbort);
          const onAbort = () => {
            cleanup();
            void reader.cancel(signal.reason).catch(() => undefined);
            reject(signal.reason);
          };
          signal.addEventListener("abort", onAbort, { once: true });
          reader.read().then((result) => {
            cleanup();
            resolve(result);
          }, (error: unknown) => {
            cleanup();
            reject(error);
          });
        });
      }
      text += decoder.decode(value, { stream: true });
    }
    return { text: text + decoder.decode() };
  } finally {
    reader.releaseLock();
  }
}
