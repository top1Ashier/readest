// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
const auth = vi.hoisted(() => ({
  user: null as { id: string } | null,
  token: null as string | null,
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
// One object for every render, as in the app: the panel's loads run when it changes.
vi.mock('@/context/EnvContext', () => {
  const env = { envConfig: {}, appService: { isDesktopApp: true, isMacOSApp: true } };
  return { useEnv: () => env };
});
vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ user: auth.user, token: auth.token }),
}));
vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => (s: string, o?: Record<string, unknown>) =>
    s.replace(/\{\{(\w+)\}\}/g, (_m, k) => String(o?.[k] ?? '')),
}));
vi.mock('@/hooks/useQuotaStats', () => ({
  useQuotaStats: () => ({ userProfilePlan: 'free', customizationPurchased: false }),
}));
vi.mock('@/store/settingsStore', () => {
  const store = () => ({
    settings: {},
    requestedSubPage: null,
    setRequestedSubPage: vi.fn(),
  });
  return { useSettingsStore: Object.assign(store, { getState: store }) };
});
vi.mock('@/services/sync/dataFlow/connectors', () => ({ getFlowConnectors: () => [] }));
vi.mock('@/services/environment', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/environment')>()),
  isTauriAppPlatform: () => true,
  isWebAppPlatform: () => false,
}));
vi.mock('@tauri-apps/plugin-os', () => ({ type: () => 'macos' }));
vi.mock('@/app/opds/components/CatalogManager', () => ({ CatalogManager: () => null }));

import { useCustomTranslatorStore } from '@/store/customTranslatorStore';
import IntegrationsPanel from '@/components/settings/IntegrationsPanel';

afterEach(() => {
  cleanup();
  push.mockClear();
  auth.user = null;
  auth.token = null;
});

// Community exposes user-operated services without an account.
describe('IntegrationsPanel AI Services', () => {
  const encode = (part: object) => Buffer.from(JSON.stringify(part)).toString('base64url');
  const open = (plan?: string) => {
    if (plan) {
      auth.user = { id: 'u1' };
      auth.token = `${encode({ alg: 'none' })}.${encode({ plan })}.sig`;
    }
    useCustomTranslatorStore.setState({ translators: [], loaded: true });
    render(<IntegrationsPanel />);
    fireEvent.click(screen.getByRole('button', { name: /^AI Services/ }));
  };

  it('offers custom AI without a login and hides official cloud AI', () => {
    open();
    expect(screen.queryByRole('button', { name: /^Readest Cloud AI/ })).toBeNull();
    expect(push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Add AI Service' }));
    expect(screen.getByLabelText('Base URL')).toBeTruthy();
    expect((screen.getByLabelText('Base URL') as HTMLInputElement).value).toBe(
      'http://127.0.0.1:11434/v1',
    );
    expect(push).not.toHaveBeenCalled();
  });
});
