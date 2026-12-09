export type ContactView =
  { kind: 'mail'; address: string } | { kind: 'pending'; label: string };

export function contactView(address?: string): ContactView {
  if (!address || address.endsWith('@example.org'))
    return {
      kind: 'pending',
      label: 'Conference contact details are being prepared.',
    };
  return { kind: 'mail', address };
}
