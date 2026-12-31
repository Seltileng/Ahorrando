/**
 * Sample explorer links. Hashes in the demo are fake and clearly labelled as
 * samples in the UI; they open the XRPL Testnet explorer so the link format is
 * realistic for when real transactions exist.
 */
export const SAMPLE_EXPLORER_BASE = "https://testnet.xrpl.org/transactions/";

export function explorerTxUrl(hash: string): string {
  return `${SAMPLE_EXPLORER_BASE}${hash}`;
}
