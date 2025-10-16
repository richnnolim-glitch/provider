import { useState, useMemo, useEffect } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { NumbersList } from "@/components/numbers-list";
import { EmptyState } from "@/components/empty-state";
import { SearchBar } from "@/components/search-bar";
import { ConnectionStatus } from "@/components/connection-status";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Upload as UploadIcon } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { type ProviderStructure, type NumbersData } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedPath, setSelectedPath] = useState<{
    provider: string | null;
    country: string | null;
    app: string | null;
  }>({
    provider: null,
    country: null,
    app: null,
  });

  const [searchQuery, setSearchQuery] = useState("");

  // Fetch structure by source from API
  const { data: structureBySource } = useQuery<{ system: ProviderStructure; user: ProviderStructure }>({
    queryKey: ["/api/structure/by-source"],
  });

  const systemStructure = structureBySource?.system || {};
  const userStructure = structureBySource?.user || {};

  // Fetch numbers for selected path
  const { data: numbersData, isLoading: isLoadingNumbers, error } = useQuery<{ numbers: string[]; isTemp?: boolean; remainingTime?: number }>({
    queryKey: [
      "/api/data",
      selectedPath.provider,
      selectedPath.country,
      selectedPath.app,
    ],
    enabled: !!(selectedPath.provider && selectedPath.country && selectedPath.app),
  });

  useEffect(() => {
    if (error && selectedPath.provider && selectedPath.country && selectedPath.app) {
      setLocation("/upload");
    }
  }, [error, selectedPath, setLocation]);


  // TODO: remove mock data - this is fallback data for demo purposes
  const mockStructure: ProviderStructure = {
    Walkdrove: {
      Nigeria: ["TikTok", "WhatsApp", "Instagram", "Facebook"],
      Ghana: ["WhatsApp", "Twitter", "Telegram"],
      Kenya: ["Signal", "TikTok"],
    },
    TelecomPlus: {
      Nigeria: ["Telegram", "Signal", "Discord"],
      Uganda: ["WhatsApp", "Instagram"],
      Tanzania: ["Facebook", "WhatsApp"],
    },
    DataCore: {
      "South Africa": ["Twitter", "LinkedIn", "Snapchat"],
      Egypt: ["WhatsApp", "Telegram"],
    },
  };

  // TODO: remove mock data - replace with actual API calls
  const mockNumbersDatabase: Record<string, string[]> = {
    "Walkdrove-Nigeria-TikTok": ["08012345678", "08098765432", "07011223344", "09012345678"],
    "Walkdrove-Nigeria-WhatsApp": ["08111111111", "08222222222", "08333333333"],
    "Walkdrove-Nigeria-Instagram": ["07044444444", "09055555555"],
    "Walkdrove-Nigeria-Facebook": ["08166666666", "07077777777", "09088888888"],
    "Walkdrove-Ghana-WhatsApp": ["+233201234567", "+233501234567"],
    "Walkdrove-Ghana-Twitter": ["+233241234567", "+233551234567"],
    "Walkdrove-Ghana-Telegram": ["+233261234567"],
    "Walkdrove-Kenya-Signal": ["+254701234567", "+254721234567"],
    "Walkdrove-Kenya-TikTok": ["+254731234567", "+254741234567", "+254751234567"],
    "TelecomPlus-Nigeria-Telegram": ["08199999999", "07011111111"],
    "TelecomPlus-Nigeria-Signal": ["09022222222", "08133333333"],
    "TelecomPlus-Nigeria-Discord": ["08144444444"],
    "TelecomPlus-Uganda-WhatsApp": ["+256701234567", "+256751234567"],
    "TelecomPlus-Uganda-Instagram": ["+256771234567"],
    "TelecomPlus-Tanzania-Facebook": ["+255701234567", "+255751234567"],
    "TelecomPlus-Tanzania-WhatsApp": ["+255711234567", "+255761234567"],
    "DataCore-South Africa-Twitter": ["+27601234567", "+27821234567"],
    "DataCore-South Africa-LinkedIn": ["+27711234567"],
    "DataCore-South Africa-Snapchat": ["+27831234567", "+27841234567"],
    "DataCore-Egypt-WhatsApp": ["+20101234567", "+20111234567"],
    "DataCore-Egypt-Telegram": ["+20121234567", "+20151234567", "+20161234567"],
  };

  const filteredStructure = useMemo(() => {
    if (!searchQuery.trim()) return { ...systemStructure, ...userStructure };

    const query = searchQuery.toLowerCase();
    const filtered: ProviderStructure = {};
    const combinedStructure = { ...systemStructure, ...userStructure };

    Object.entries(combinedStructure).forEach(([provider, countries]) => {
      if (provider.toLowerCase().includes(query)) {
        filtered[provider] = countries;
        return;
      }

      const filteredCountries: Record<string, string[]> = {};
      Object.entries(countries).forEach(([country, apps]) => {
        if (country.toLowerCase().includes(query)) {
          filteredCountries[country] = apps;
          return;
        }

        const filteredApps = apps.filter((app) =>
          app.toLowerCase().includes(query)
        );
        if (filteredApps.length > 0) {
          filteredCountries[country] = filteredApps;
        }
      });

      if (Object.keys(filteredCountries).length > 0) {
        filtered[provider] = filteredCountries;
      }
    });

    return filtered;
  }, [searchQuery, systemStructure, userStructure]);

  const handleSelect = (provider: string, country: string, app: string) => {
    setSelectedPath({ provider, country, app });
  };

  // Use real numbers if available, fallback to mock data
  const currentNumbers = numbersData?.numbers ||
    (selectedPath.provider && selectedPath.country && selectedPath.app
      ? mockNumbersDatabase[`${selectedPath.provider}-${selectedPath.country}-${selectedPath.app}`] || []
      : []);

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          systemStructure={systemStructure}
          userStructure={userStructure}
          selectedPath={selectedPath}
          onSelect={handleSelect}
        />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b flex-wrap">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
            </div>
            <div className="flex items-center gap-2">
              <Link href="/upload">
                <Button variant="default" size="sm" data-testid="button-upload">
                  <UploadIcon className="h-4 w-4 mr-2" />
                  Upload
                </Button>
              </Link>
              <Link href="/manage">
                <Button variant="outline" size="sm">
                  Manage
                </Button>
              </Link>
              <ConnectionStatus isConnected={true} />
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6">
            {selectedPath.provider && selectedPath.country && selectedPath.app ? (
              <NumbersList
                provider={selectedPath.provider}
                country={selectedPath.country}
                app={selectedPath.app}
                numbers={currentNumbers}
              />
            ) : (
              <EmptyState />
            )}
          </main>
          <footer className="border-t p-3 text-center">
            <p className="text-xs text-muted-foreground">
              Built by <span className="font-semibold text-foreground">Hacker Alvarez™</span>
            </p>
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}