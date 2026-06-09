import { parseAbi } from "viem";

export const textRecordVerifierAbi = parseAbi([
  "function verifyTextRecord(bytes32 node,string key,string value) view returns (bool)",
]);
