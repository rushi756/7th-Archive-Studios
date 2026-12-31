import type { IncomingMessage, ServerResponse } from "node:http";
import { handleNeonApiRequest } from "../server/neonApi";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await handleNeonApiRequest(req, res);
}
