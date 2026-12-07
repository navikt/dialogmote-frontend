import { afterEach, describe, expect, it, vi } from "vitest";
import { isTiltakspakke2UiPreviewEnabled } from "./publicEnv";

describe("Tiltakspakke 2 UI preview flag", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is enabled only by an explicit public preview setting", () => {
    vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_UI_PREVIEW_ENABLED", "false");
    expect(isTiltakspakke2UiPreviewEnabled()).toBe(false);

    vi.stubEnv("NEXT_PUBLIC_TILTAKSPAKKE_2_UI_PREVIEW_ENABLED", "true");
    expect(isTiltakspakke2UiPreviewEnabled()).toBe(true);
  });
});
