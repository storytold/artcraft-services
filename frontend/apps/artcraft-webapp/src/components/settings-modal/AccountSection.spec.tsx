import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { UserInfo } from "@storyteller/api";
import { AccountSection } from "./AccountSection";

const { login, editUsername, updateUser } = vi.hoisted(() => ({
  login: vi.fn(), editUsername: vi.fn(), updateUser: vi.fn(),
}));
vi.mock("@storyteller/api", () => ({
  UsersApi: class {
    Login = login;
    EditUsername = editUsername;
  },
}));
vi.mock("../../lib/session", () => ({
  refreshSession: async () => {},
  updateSessionUser: updateUser,
}));
vi.mock("../toast/toast", () => ({ toast: { success: vi.fn() } }));

const account = { username: "original", display_name: "Original", user_token: "usr_fixture" } as UserInfo;

beforeEach(() => {
  login.mockReset();
  editUsername.mockReset().mockResolvedValue({ success: true });
  updateUser.mockReset();
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("routes shared credentials to ArtCraft ID while keeping the original product username editable", async () => {
  render(<AccountSection user={{ ...account, uses_artcraft_id: true }} passwordNotSet={false} />);
  expect(screen.getByRole("link", { name: "Manage ArtCraft ID" }).getAttribute("href")).toBe("/auth/craft");
  expect(screen.queryByText("Password", { exact: true })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Change" }));
  expect(screen.queryByPlaceholderText("Confirm password")).toBeNull();
  fireEvent.change(screen.getByPlaceholderText("Your username"), { target: { value: "NewHandle" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ username: "newhandle", display_name: "NewHandle" }));
  expect(editUsername).toHaveBeenCalledWith({ displayName: "NewHandle" });
  expect(login).not.toHaveBeenCalled();
});

it("retains the native password and email options for a legacy session", () => {
  render(<AccountSection user={account} passwordNotSet={false} />);
  expect(screen.queryByRole("link", { name: "Manage ArtCraft ID" })).toBeNull();
  expect(screen.getByText("Password", { exact: true })).toBeTruthy();
  expect(screen.getByText("Email", { exact: true })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Connect your existing ArtCraft profile" })).toBeNull();
});

it("opens legacy account reconciliation in the enabled frontend", () => {
  vi.stubEnv("VITE_ARTCRAFT_ID_WEB", "true");
  render(<AccountSection user={account} passwordNotSet={false} />);
  expect(screen.getByRole("link", { name: "Connect your existing ArtCraft profile" }).getAttribute("href"))
    .toBe("/auth/craft?mode=connect");
});
