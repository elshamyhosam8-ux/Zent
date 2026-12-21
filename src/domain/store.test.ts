import { beforeEach, describe, expect, it } from "vitest";
import {
  createApiKey,
  generateCode,
  launchProject,
  parseState,
  redeemCode,
  revokeCode,
  updateSettings,
} from "./store";
import { initialState } from "./model";

describe("one-time access codes", () => {
  let state = structuredClone(initialState);

  beforeEach(() => {
    state = structuredClone(initialState);
  });

  it("generates unique high-entropy codes without duplicating existing values", () => {
    const first = generateCode(state);
    const second = generateCode(first.state);
    expect(first.code.value).toMatch(/^[A-Za-z0-9_-]{24}$/);
    expect(second.code.value).not.toBe(first.code.value);
    expect(second.state.codes).toHaveLength(2);
  });

  it("consumes a code once and refuses reuse or revoked codes", () => {
    const generated = generateCode(state);
    const redeemed = redeemCode(generated.state, generated.code.value);
    expect(redeemed.state.codes[0].status).toBe("Used");
    expect(() => redeemCode(redeemed.state, generated.code.value)).toThrow(/invalid or already used/i);

    const another = generateCode(redeemed.state);
    const revoked = revokeCode(another.state, another.code.id);
    expect(() => redeemCode(revoked, another.code.value)).toThrow(/invalid or already used/i);
  });

  it("creates a scoped API ID with a fresh secret", () => {
    const first = createApiKey(state, "Docs integration", "catalog:read");
    const second = createApiKey(first.state, "Showcase", "showcase:read");
    expect(first.key.secret).toMatch(/^zent_[A-Za-z0-9_-]{43}$/);
    expect(first.key.secret).not.toBe(second.key.secret);
    expect(first.key.scope).toBe("catalog:read");
    expect(second.key.scope).toBe("showcase:read");
  });

  it("launches a project only after redemption and sanitizes its URL", () => {
    const generated = generateCode(state);
    expect(() => launchProject(generated.state, generated.code.id, {
      clientName: "A", companyName: "B", serviceType: "Website", description: "C", url: "",
    })).toThrow(/redeem/i);

    const redeemed = redeemCode(generated.state, generated.code.value);
    const launched = launchProject(redeemed.state, generated.code.id, {
      clientName: "<Client>", companyName: "North Star", serviceType: "Website",
      description: "A useful new website.", url: "javascript:alert(1)",
    });
    expect(launched.project.clientName).toBe("<Client>");
    expect(launched.project.url).toBe("");
    expect(launched.state.projects[0].approved).toBe(true);
    expect(launched.state.codes[0].status).toBe("Used");
    expect(() => launchProject(launched.state, generated.code.id, {
      clientName: "Demo Client", companyName: "Second project", serviceType: "App", description: "A new app.", url: "",
    })).toThrow(/redeem a new code/i);
  });

  it("rejects malformed imports and unsafe contact links", () => {
    expect(() => parseState(JSON.stringify({ version: 1, codes: [], projects: ["not a project"], apiKeys: [], messages: [], settings: {} }))).toThrow(/backup format/i);
    const updated = updateSettings(state, {
      whatsapp: "javascript:alert(1)",
      instagram: "https://instagram.com/zent",
      phone: "+1 (555) 010-9999<script>",
    });
    expect(updated.settings.whatsapp).toBe("");
    expect(updated.settings.instagram).toBe("https://instagram.com/zent");
    expect(updated.settings.phone).toBe("+1 (555) 010-9999");
  });
});
