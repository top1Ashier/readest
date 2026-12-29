// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { ReadestVoiceProvider, fetchReadestVoicePreview } from '@/services/tts/providers/readest';

describe('Community does not contact official Readest Voice', () => {
  it('never fetches the catalog, warms up, or requests synthesis', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    try {
      const provider = new ReadestVoiceProvider();
      const signal = new AbortController().signal;
      expect(await provider.init()).toBe(false);
      expect(await provider.getAllVoices()).toEqual([]);
      provider.warmup();
      await expect(
        provider.synthesize({ text: 'test', lang: 'en', voice: 'test', pitch: 1 }, signal),
      ).rejects.toThrow('disabled');
      await expect(
        fetchReadestVoicePreview({ text: 'test', lang: 'en', voice: 'test' }, signal),
      ).rejects.toThrow('disabled');
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
