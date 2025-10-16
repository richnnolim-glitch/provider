import { AppSidebar } from "../app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useState } from "react";

export default function AppSidebarExample() {
  const [selectedPath, setSelectedPath] = useState<{
    provider: string | null;
    country: string | null;
    app: string | null;
  }>({
    provider: null,
    country: null,
    app: null,
  });

  const mockStructure = {
    Walkdrove: {
      Nigeria: ["TikTok", "WhatsApp", "Instagram"],
      Ghana: ["Facebook", "Twitter"],
    },
    TelecomPlus: {
      Kenya: ["Telegram", "Signal"],
      Uganda: ["WhatsApp"],
    },
  };

  const handleSelect = (provider: string, country: string, app: string) => {
    setSelectedPath({ provider, country, app });
    console.log("Selected:", { provider, country, app });
  };

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <AppSidebar
        structure={mockStructure}
        selectedPath={selectedPath}
        onSelect={handleSelect}
      />
    </SidebarProvider>
  );
}
