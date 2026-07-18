"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type AppAlertButton = {
  text: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
};

type AlertConfig = {
  title: string;
  message?: string;
  buttons: AppAlertButton[];
  onDismiss?: () => void;
  prompt?: {
    placeholder?: string;
    defaultValue?: string;
    onSubmit: (value: string) => void;
  };
};

type AlertContextValue = {
  show: (config: Omit<AlertConfig, "buttons"> & { buttons?: AppAlertButton[] }) => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);

let externalShow: AlertContextValue["show"] | null = null;

function alertTone(title: string, buttons: AppAlertButton[]) {
  const t = title.toLowerCase();
  if (t.includes("error") || t.includes("failed") || t.includes("could not")) {
    return "error" as const;
  }
  if (
    buttons.some((b) => b.style === "destructive") ||
    t.includes("delete") ||
    t.includes("withdraw") ||
    t.includes("sign out") ||
    t.includes("reject")
  ) {
    return "warning" as const;
  }
  if (
    t.includes("saved") ||
    t.includes("success") ||
    t.includes("applied") ||
    t.includes("uploaded") ||
    t.includes("ready") ||
    t.includes("updated") ||
    t.includes("submitted") ||
    t.includes("switched")
  ) {
    return "success" as const;
  }
  return "info" as const;
}

const TONE_META = {
  info: { Icon: Info, iconClass: "text-brand-light bg-brand-50" },
  success: { Icon: CheckCircle2, iconClass: "text-emerald-600 bg-emerald-50" },
  warning: { Icon: AlertTriangle, iconClass: "text-amber-600 bg-amber-50" },
  error: { Icon: AlertCircle, iconClass: "text-red-600 bg-red-50" },
};

/** Drop-in replacement for window.alert with custom UI */
export function appAlert(
  title: string,
  message?: string,
  buttons?: AppAlertButton[],
  onDismiss?: () => void
) {
  if (!externalShow) {
    console.warn("[appAlert] Provider not mounted:", title, message);
    return;
  }
  externalShow({
    title,
    message,
    onDismiss,
    buttons:
      buttons && buttons.length > 0
        ? buttons
        : [{ text: "OK", style: "default" }],
  });
}

/** Promise-based confirm — replaces window.confirm */
export function appConfirm(
  title: string,
  message?: string,
  options?: { confirmText?: string; destructive?: boolean }
): Promise<boolean> {
  return new Promise((resolve) => {
    if (!externalShow) {
      resolve(false);
      return;
    }
    let settled = false;
    const settle = (value: boolean) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    externalShow({
      title,
      message,
      onDismiss: () => settle(false),
      buttons: [
        { text: "Cancel", style: "cancel", onPress: () => settle(false) },
        {
          text: options?.confirmText ?? "Confirm",
          style: options?.destructive ? "destructive" : "default",
          onPress: () => settle(true),
        },
      ],
    });
  });
}

/** Promise-based prompt — replaces window.prompt */
export function appPrompt(
  title: string,
  message?: string,
  defaultValue = ""
): Promise<string | null> {
  return new Promise((resolve) => {
    if (!externalShow) {
      resolve(null);
      return;
    }
    let settled = false;
    const settle = (value: string | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    externalShow({
      title,
      message,
      onDismiss: () => settle(null),
      prompt: {
        defaultValue,
        placeholder: "Enter here…",
        onSubmit: (value) => settle(value),
      },
      buttons: [
        { text: "Cancel", style: "cancel", onPress: () => settle(null) },
        {
          text: "Submit",
          style: "default",
          onPress: () => {
            /* handled via prompt submit */
          },
        },
      ],
    });
  });
}

export function AppAlertProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AlertConfig | null>(null);
  const [promptValue, setPromptValue] = useState("");

  const close = useCallback(
    (runDismiss = true) => {
      const onDismiss = config?.onDismiss;
      setConfig(null);
      if (runDismiss && onDismiss) {
        requestAnimationFrame(() => onDismiss());
      }
    },
    [config?.onDismiss]
  );

  const show = useCallback(
    (input: Omit<AlertConfig, "buttons"> & { buttons?: AppAlertButton[] }) => {
      setPromptValue(input.prompt?.defaultValue ?? "");
      setConfig({
        title: input.title,
        message: input.message,
        onDismiss: input.onDismiss,
        buttons:
          input.buttons && input.buttons.length > 0
            ? input.buttons
            : [{ text: "OK", style: "default" }],
        prompt: input.prompt,
      });
    },
    []
  );

  useEffect(() => {
    externalShow = show;
    return () => {
      externalShow = null;
    };
  }, [show]);

  useEffect(() => {
    if (!config) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close(true);
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [config, close]);

  const onButtonPress = useCallback(
    (button: AppAlertButton) => {
      if (config?.prompt && button.text === "Submit") {
        const value = promptValue.trim();
        close(false);
        config.prompt.onSubmit(value);
        return;
      }
      close(false);
      requestAnimationFrame(() => button.onPress?.());
    },
    [config, close, promptValue]
  );

  const tone = config ? alertTone(config.title, config.buttons) : "info";
  const meta = TONE_META[tone];
  const Icon = meta.Icon;
  const isActionSheet = (config?.buttons.length ?? 0) > 3;

  return (
    <AlertContext.Provider value={{ show }}>
      {children}
      {config ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => close(true)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="app-alert-title"
            className={`w-full rounded-2xl bg-white shadow-2xl transition-all ${
              isActionSheet ? "max-w-sm" : "max-w-md"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative px-6 pb-4 pt-6 text-center">
              <button
                type="button"
                onClick={() => close(true)}
                className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
              <div
                className={`mx-auto mb-4 flex size-14 items-center justify-center rounded-full ${meta.iconClass}`}
              >
                <Icon className="size-7" />
              </div>
              <h2
                id="app-alert-title"
                className="text-lg font-bold text-slate-900"
              >
                {config.title}
              </h2>
              {config.message ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {config.message}
                </p>
              ) : null}
              {config.prompt ? (
                <input
                  autoFocus
                  type="text"
                  value={promptValue}
                  onChange={(e) => setPromptValue(e.target.value)}
                  placeholder={config.prompt.placeholder}
                  className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-light focus:ring-2 focus:ring-brand-light/20"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onButtonPress({ text: "Submit", style: "default" });
                    }
                  }}
                />
              ) : null}
            </div>

            {isActionSheet ? (
              <div className="max-h-72 overflow-y-auto border-t border-slate-100">
                {config.buttons.map((btn, i) => (
                  <button
                    key={`${btn.text}-${i}`}
                    type="button"
                    onClick={() => onButtonPress(btn)}
                    className={`block w-full border-b border-slate-100 px-6 py-3.5 text-sm font-semibold capitalize transition hover:bg-slate-50 ${
                      btn.style === "destructive"
                        ? "text-red-600"
                        : btn.style === "cancel"
                          ? "text-slate-500"
                          : "text-brand"
                    }`}
                  >
                    {btn.text}
                  </button>
                ))}
              </div>
            ) : (
              <div
                className={`flex gap-2 border-t border-slate-100 p-4 ${
                  config.buttons.length > 2 ? "flex-col" : "flex-row"
                }`}
              >
                {config.buttons.map((btn, i) => {
                  const isCancel = btn.style === "cancel";
                  const isDestructive = btn.style === "destructive";
                  const isPrimary =
                    !isCancel &&
                    !isDestructive &&
                    (config.buttons.length === 1 ||
                      i === config.buttons.length - 1);

                  return (
                    <button
                      key={`${btn.text}-${i}`}
                      type="button"
                      onClick={() => onButtonPress(btn)}
                      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        isPrimary
                          ? "bg-brand-light text-white hover:bg-brand"
                          : isDestructive
                            ? "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                            : isCancel
                              ? "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                              : "bg-brand-50 text-brand hover:bg-brand-100"
                      } ${config.buttons.length <= 2 ? "flex-1" : "w-full"}`}
                    >
                      {btn.text}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </AlertContext.Provider>
  );
}

export function useAppAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAppAlert must be used within AppAlertProvider");
  return ctx;
}
