// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  getAccessToken,
  isCustomTranslatorAllowed,
  isCustomTTSAllowed,
  isAbsOfflineAllowed,
  isAnkiAllowed,
  isNearbyPairingAllowed,
  isCloudSyncAllowed,
  isTTSCacheAllowed,
  isCustomizationAllowed,
  isEmailInPlan,
  isTTSInPlan,
  isSelfHosted,
} from '@/utils/access';

describe('Community local feature access', () => {
  it('allows locally supplied endpoints and local integrations without a subscription', async () => {
    expect(isSelfHosted()).toBe(false);
    expect(isCustomTranslatorAllowed(null)).toBe(true);
    expect(isCustomTTSAllowed(null)).toBe(true);
    expect(isAbsOfflineAllowed('free', false)).toBe(true);
    expect(isAnkiAllowed('free', false)).toBe(true);
    expect(isNearbyPairingAllowed('free', false)).toBe(true);
    expect(isCloudSyncAllowed('free', false)).toBe(true);
    expect(isTTSCacheAllowed('free', false)).toBe(true);
    expect(await getAccessToken()).toBeNull();
    expect(isCustomizationAllowed('free', false)).toBe(false);
    expect(isEmailInPlan('free', false)).toBe(false);
    expect(isTTSInPlan('free')).toBe(false);
  });
});
