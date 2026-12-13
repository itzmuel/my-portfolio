import net from "node:net";

const incomplete = Symbol("incomplete");

function readLine(buffer, offset) {
  const end = buffer.indexOf("\r\n", offset, "utf8");
  return end < 0 ? incomplete : { value: buffer.toString("utf8", offset, end), next: end + 2 };
}

function parseReply(buffer, offset = 0) {
  if (offset >= buffer.length) return incomplete;
  const prefix = String.fromCharCode(buffer[offset]);
  const line = readLine(buffer, offset + 1);
  if (line === incomplete) return incomplete;
  if (prefix === "+") return { value: line.value, next: line.next };
  if (prefix === "-") throw new Error(`Redis error: ${line.value}`);
  if (prefix === ":") return { value: Number(line.value), next: line.next };
  if (prefix === "$") {
    const length = Number(line.value);
    if (length === -1) return { value: null, next: line.next };
    if (buffer.length < line.next + length + 2) return incomplete;
    return { value: buffer.toString("utf8", line.next, line.next + length), next: line.next + length + 2 };
  }
  if (prefix === "*") {
    const length = Number(line.value);
    if (length === -1) return { value: null, next: line.next };
    const values = [];
    let next = line.next;
    for (let index = 0; index < length; index += 1) {
      const item = parseReply(buffer, next);
      if (item === incomplete) return incomplete;
      values.push(item.value);
      next = item.next;
    }
    return { value: values, next };
  }
  throw new Error(`Unsupported Redis response type: ${prefix}`);
}

export function createRedisClient(port, host = "127.0.0.1") {
  return {
    command(...parts) {
      const payload = `*${parts.length}\r\n${parts.map((part) => {
        const value = String(part);
        return `$${Buffer.byteLength(value)}\r\n${value}\r\n`;
      }).join("")}`;
      return new Promise((resolve, reject) => {
        const socket = net.createConnection({ host, port });
        let response = Buffer.alloc(0);
        let complete = false;
        const finish = (error, value) => {
          if (complete) return;
          complete = true;
          socket.destroy();
          if (error) reject(error);
          else resolve(value);
        };
        socket.once("connect", () => socket.write(payload));
        socket.on("data", (chunk) => {
          response = Buffer.concat([response, chunk]);
          try {
            const parsed = parseReply(response);
            if (parsed !== incomplete) finish(null, parsed.value);
          } catch (error) {
            finish(error);
          }
        });
        socket.once("error", (error) => finish(error));
        socket.once("end", () => {
          if (!complete) finish(new Error("Redis closed the connection before replying."));
        });
      });
    },
    eval(script, keys, args) {
      return this.command("EVAL", script, keys.length, ...keys, ...args);
    },
  };
}
