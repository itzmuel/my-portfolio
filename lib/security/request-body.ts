export async function readLimitedBody(
  request: Request,
  maximumBytes: number,
): Promise<{ text: string } | { tooLarge: true }> {
  const reader = request.body?.getReader();
  if (!reader) return { text: "" };
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maximumBytes) {
        await reader.cancel();
        return { tooLarge: true };
      }
      text += decoder.decode(value, { stream: true });
    }
    return { text: text + decoder.decode() };
  } finally {
    reader.releaseLock();
  }
}
