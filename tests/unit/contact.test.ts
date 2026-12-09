import { describe, expect, it } from 'vitest';
import { contactView } from '../../src/lib/contact';

describe('public conference contact', () => {
  it('shows a pending state until a real address is configured', () => {
    expect(contactView(undefined)).toEqual({
      kind: 'pending',
      label: 'Conference contact details are being prepared.',
    });
    expect(contactView('conference@example.org')).toEqual({
      kind: 'pending',
      label: 'Conference contact details are being prepared.',
    });
    expect(contactView('chairs@eurovis.example')).toEqual({
      kind: 'mail',
      address: 'chairs@eurovis.example',
    });
  });
});
