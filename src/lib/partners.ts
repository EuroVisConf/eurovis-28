export type PartnerTier =
  'partner' | 'platinum' | 'gold' | 'silver' | 'supporter';
export type PartnerState = 'draft' | 'scheduled' | 'published';

export interface PartnerRecord {
  id: string;
  name: string;
  tier: PartnerTier;
  website: string;
  state: PartnerState;
  order: number;
  logo?: string;
  logoAlt?: string;
  logoWidth?: number;
  logoHeight?: number;
}

const tierOrder: Record<PartnerTier, number> = {
  partner: 0,
  platinum: 1,
  gold: 2,
  silver: 3,
  supporter: 4,
};

export function hasValidLogoMetadata(partner: PartnerRecord): boolean {
  if (!partner.logo) return true;
  return Boolean(
    partner.logoAlt?.trim() &&
    partner.logoWidth &&
    partner.logoWidth > 0 &&
    partner.logoHeight &&
    partner.logoHeight > 0,
  );
}

export function publishedPartners(partners: PartnerRecord[]): PartnerRecord[] {
  return partners
    .filter((partner) => partner.state === 'published')
    .sort(
      (a, b) =>
        tierOrder[a.tier] - tierOrder[b.tier] ||
        a.order - b.order ||
        a.name.localeCompare(b.name),
    );
}

export function partnerBandView(partners: PartnerRecord[]) {
  const published = publishedPartners(partners);
  return published.length
    ? { kind: 'published' as const, partners: published }
    : { kind: 'pending' as const };
}
