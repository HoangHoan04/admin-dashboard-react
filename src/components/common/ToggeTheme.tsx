import { Button } from "@/components/ui/button";
import useDashboardStore from "@/store/dashboardStore";
import { runCircularThemeTransition } from "@/utils/circularThemeTransition";
import { Laptop, Moon, Sun } from "lucide-react";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";

export const ToggeTheme: React.FC = () => {
  const settings = useDashboardStore((state) => state.settings);
  const updateSettings = useDashboardStore((state) => state.updateSettings);
  const { t } = useTranslation();

  const cycleTheme = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const nextThemeMap: Record<string, "light" | "dark" | "system"> = {
        light: "dark",
        dark: "system",
        system: "light",
      };
      const nextTheme = nextThemeMap[settings.theme] || "light";

      runCircularThemeTransition(e, () => {
        updateSettings({ theme: nextTheme });
        const root = window.document.documentElement;
        if (nextTheme === "dark") {
          root.classList.add("dark");
        } else if (nextTheme === "light") {
          root.classList.remove("dark");
        } else {
          const systemDark = window.matchMedia(
            "(prefers-color-scheme: dark)",
          ).matches;
          root.classList.toggle("dark", systemDark);
        }
      });
    },
    [settings.theme, updateSettings],
  );

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={cycleTheme}
      title={t("navbar.changeTheme")}
      className="focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none select-none cursor-pointer"
      style={{ outline: "none", border: "none", boxShadow: "none" }}
    >
      {settings.theme === "light" && <Sun className="size-4 text-primary" />}
      {settings.theme === "dark" && <Moon className="size-4 text-primary" />}
      {settings.theme === "system" && (
        <Laptop className="size-4 text-primary" />
      )}
    </Button>
  );
};

export default ToggeTheme;
