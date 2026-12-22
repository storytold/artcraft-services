import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  onAccountChange,
  reconcileAccountOwner,
  refreshSession,
  useSessionStore,
} from "./session";

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock("@storyteller/api", () => ({
  UsersApi: class {
    GetSession = getSession;
  },
}));

// Isolated in-memory storage so the test does not depend on the runner's DOM.
const store = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  clear: () => store.clear(),
});

describe("reconcileAccountOwner", () => {
  beforeEach(() => localStorage.clear());

  it("clears account caches only when the identity changes", () => {
    const clear = vi.fn();
    onAccountChange(clear);

    reconcileAccountOwner("user_a"); // first record: nothing to discard
    reconcileAccountOwner("user_a");
    expect(clear).not.toHaveBeenCalled();

    reconcileAccountOwner(undefined); // logout
    expect(clear).toHaveBeenCalledTimes(1);

    reconcileAccountOwner(undefined);
    expect(clear).toHaveBeenCalledTimes(1);

    reconcileAccountOwner("user_b"); // someone else logs in
    expect(clear).toHaveBeenCalledTimes(2);
  });
});

describe("refreshSession", () => {
  it("uses the same verified user for session state and account ownership", async () => {
    localStorage.clear();
    const user = { user_token: "user_a" };
    getSession
      .mockResolvedValueOnce({
        success: true,
        data: { loggedIn: true, user, onboarding: { password_not_set: true } },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { loggedIn: true },
      });

    await refreshSession(true);
    expect(useSessionStore.getState()).toMatchObject({
      user,
      loggedIn: true,
      authChecked: true,
      passwordNotSet: true,
    });
    const clear = vi.fn();
    onAccountChange(clear);
    reconcileAccountOwner("user_a");
    expect(clear).not.toHaveBeenCalled();

    await refreshSession(true);
    expect(useSessionStore.getState()).toMatchObject({
      user: undefined,
      loggedIn: false,
      authChecked: true,
      passwordNotSet: false,
    });
    expect(clear).toHaveBeenCalledTimes(1);
  });
});
