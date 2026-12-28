import { useEffect, useState } from "react";
import { Modal } from "@storyteller/ui-modal";
import {
  CreditCardIcon,
  KeyIcon,
  KeyboardIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";
import { DynamicIcon } from "@storyteller/icons";
import { Switch } from "@storyteller/ui-switch";
import { KeybindsSettings, useKeybindsStore } from "@storyteller/keybinds";
import { useModelPickerStyleStore } from "@storyteller/ui-popover";
import { twMerge } from "tailwind-merge";
import { useEnterToGenerateStore } from "../../lib/enter-to-generate-store";
import { useLightboxSoundStore } from "../../lib/lightbox-sound-store";
import { useSession } from "../../lib/session";
import { AccountSection } from "./AccountSection";
import { ApiKeySection } from "./ApiKeySection";
import { BillingSection } from "./BillingSection";

type Tab = "general" | "keybinds" | "account" | "billing" | "apiKeys";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TABS: { id: Tab; label: string; icon: typeof SettingsIcon }[] = [
  { id: "general", label: "General", icon: SettingsIcon },
  { id: "keybinds", label: "Keybinds", icon: KeyboardIcon },
  { id: "account", label: "Account", icon: UserIcon },
  { id: "billing", label: "Billing", icon: CreditCardIcon },
  { id: "apiKeys", label: "API Keys", icon: KeyIcon },
];

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [tab, setTab] = useState<Tab>("general");

  useEffect(() => {
    if (isOpen) setTab("general");
  }, [isOpen]);

  const activeLabel = TABS.find((t) => t.id === tab)?.label ?? "";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-4xl"
      childPadding={false}
    >
      <div className="h-dvh sm:h-[min(600px,calc(100dvh-2rem))]">
        <div className="flex h-full flex-col sm:grid sm:grid-cols-12">
          <div className="min-w-0 shrink-0 border-b border-ui-panel-border sm:col-span-4 sm:overflow-y-auto sm:border-b-0 sm:border-r">
            <div className="flex h-12 items-center border-b border-ui-panel-border px-4">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                Settings
              </h2>
            </div>
            <div className="grid grid-cols-5 gap-1 p-2 sm:block sm:space-y-1 sm:p-3">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  aria-pressed={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={twMerge(
                    "min-h-11 py-1 transition-colors sm:min-h-9 sm:w-full sm:px-2",
                    tab === t.id
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <div className="flex flex-col items-center gap-1 text-[11px] sm:flex-row sm:gap-2.5 sm:text-sm">
                    <DynamicIcon icon={t.icon} className="h-4 w-4" />
                    {t.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col min-w-0 sm:col-span-8 sm:h-full">
            <div className="hidden h-12 shrink-0 items-center border-b border-ui-panel-border px-4 sm:flex">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white/80">
                {activeLabel}
              </h2>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4 text-sm">
              {tab === "general" && <GeneralPanel />}
              {tab === "keybinds" && <KeybindsSettings />}
              {tab === "account" && <AccountPanel />}
              {tab === "billing" && <BillingPanel onCloseModal={onClose} />}
              {tab === "apiKeys" && <ApiKeysPanel />}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function GeneralPanel() {
  const enterToGenerate = useEnterToGenerateStore((s) => s.enabled);
  const setEnterToGenerate = useEnterToGenerateStore((s) => s.setEnabled);
  const lightboxSound = useLightboxSoundStore((s) => s.soundEnabled);
  const setLightboxSound = useLightboxSoundStore((s) => s.setSoundEnabled);
  const modelPickerStyle = useModelPickerStyleStore((s) => s.style);
  const setModelPickerStyle = useModelPickerStyleStore((s) => s.setStyle);
  const cheatsheetSticky = useKeybindsStore((s) => s.cheatsheetSticky);
  const setCheatsheetSticky = useKeybindsStore((s) => s.setCheatsheetSticky);

  return (
    <div className="divide-y divide-ui-panel-border text-base-fg">
      <SettingToggle
        label="Enter to generate"
        enabled={enterToGenerate}
        setEnabled={setEnterToGenerate}
      >
        When on, pressing Enter submits the prompt and Shift+Enter adds a
        new line. When off (default), both Enter and Shift+Enter add a new
        line, use the button to submit.
      </SettingToggle>
      <SettingToggle
        label="Play videos with sound"
        enabled={lightboxSound}
        setEnabled={setLightboxSound}
      >
        When on (default), videos in the media viewer start unmuted so you
        don't have to click unmute every time. When off, they start muted.
      </SettingToggle>
      <SettingToggle
        label="Group models by family"
        enabled={modelPickerStyle === "grouped"}
        setEnabled={(on) => setModelPickerStyle(on ? "grouped" : "flat")}
      >
        When on (default), the model picker groups models into submenus by
        family, like Seedance or Veo. When off, every model shows in one
        flat list.
      </SettingToggle>
      <SettingToggle
        label="Keep shortcut cheatsheet open"
        enabled={cheatsheetSticky}
        setEnabled={setCheatsheetSticky}
      >
        In the editors, holding Ctrl (⌘ on Mac) alone for a few seconds
        shows a cheatsheet of the keyboard shortcuts. When on, it stays on
        screen after you release the key until you press Esc or click
        outside it. When off (default), it disappears as soon as you let
        go.
      </SettingToggle>
    </div>
  );
}

function SettingToggle({
  label,
  enabled,
  setEnabled,
  children,
}: {
  label: string;
  enabled: boolean;
  setEnabled: (on: boolean) => void;
  children: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
          {label}
        </p>
        <p className="mt-1 text-xs leading-relaxed opacity-70">{children}</p>
      </div>
      <Switch
        label={label}
        enabled={enabled}
        setEnabled={setEnabled}
        className="shrink-0"
        offClassName="bg-white/20"
      />
    </div>
  );
}

function AccountPanel() {
  const { user, authChecked, passwordNotSet } = useSession();

  if (!authChecked) {
    return (
      <div className="text-xs opacity-60">Loading account details...</div>
    );
  }

  if (!user) {
    return (
      <div className="text-xs opacity-60">
        You need to be signed in to manage account settings.
      </div>
    );
  }

  return <AccountSection user={user} passwordNotSet={passwordNotSet} />;
}

function BillingPanel({ onCloseModal }: { onCloseModal: () => void }) {
  const { user, authChecked } = useSession();

  if (!authChecked) {
    return (
      <div className="text-xs opacity-60">Loading billing details...</div>
    );
  }

  if (!user) {
    return (
      <div className="text-xs opacity-60">
        You need to be signed in to manage billing.
      </div>
    );
  }

  return <BillingSection onCloseModal={onCloseModal} />;
}

function ApiKeysPanel() {
  const { user, authChecked } = useSession();

  if (!authChecked) {
    return <div className="text-xs opacity-60">Loading API keys...</div>;
  }

  if (!user) {
    return (
      <div className="text-xs opacity-60">
        You need to be signed in to manage API keys.
      </div>
    );
  }

  return <ApiKeySection user={user} />;
}
