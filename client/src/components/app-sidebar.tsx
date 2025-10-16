import { ChevronRight, Database, Folder, FileText, Globe } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { type ProviderStructure } from "@shared/schema";

interface AppSidebarProps {
  structure: ProviderStructure;
  selectedPath: {
    provider: string | null;
    country: string | null;
    app: string | null;
  };
  onSelect: (provider: string, country: string, app: string) => void;
}

export function AppSidebar({ systemStructure, userStructure, selectedPath, onSelect }: { 
  systemStructure: ProviderStructure;
  userStructure: ProviderStructure;
  selectedPath: { provider: string | null; country: string | null; app: string | null };
  onSelect: (provider: string, country: string, app: string) => void;
}) {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            System Providers
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {Object.entries(systemStructure).map(([provider, countries]) => (
                <Collapsible key={provider} defaultOpen={selectedPath.provider === provider}>
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton data-testid={`button-provider-${provider.toLowerCase()}`}>
                        <ChevronRight className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-90" />
                        <Folder className="h-4 w-4" />
                        <span>{provider}</span>
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {Object.entries(countries).map(([country, apps]) => (
                          <Collapsible
                            key={`${provider}-${country}`}
                            defaultOpen={
                              selectedPath.provider === provider &&
                              selectedPath.country === country
                            }
                          >
                            <SidebarMenuSubItem>
                              <CollapsibleTrigger asChild>
                                <SidebarMenuSubButton data-testid={`button-country-${country.toLowerCase()}`}>
                                  <ChevronRight className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-90" />
                                  <Folder className="h-4 w-4" />
                                  <span>{country}</span>
                                </SidebarMenuSubButton>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <SidebarMenuSub>
                                  {apps.map((app) => (
                                    <SidebarMenuSubItem key={`${provider}-${country}-${app}`}>
                                      <SidebarMenuSubButton
                                        onClick={() => onSelect(provider, country, app)}
                                        isActive={
                                          selectedPath.provider === provider &&
                                          selectedPath.country === country &&
                                          selectedPath.app === app
                                        }
                                        data-testid={`button-app-${app.toLowerCase()}`}
                                      >
                                        <FileText className="h-4 w-4" />
                                        <span>{app}</span>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  ))}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </SidebarMenuSubItem>
                          </Collapsible>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        <SidebarSeparator />
        
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            User Providers
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {Object.entries(userStructure).map(([provider, countries]) => (
                <Collapsible key={provider} defaultOpen={selectedPath.provider === provider}>
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton data-testid={`button-provider-${provider.toLowerCase()}`}>
                        <ChevronRight className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-90" />
                        <Folder className="h-4 w-4" />
                        <span>{provider}</span>
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {Object.entries(countries).map(([country, apps]) => (
                          <Collapsible
                            key={`${provider}-${country}`}
                            defaultOpen={
                              selectedPath.provider === provider &&
                              selectedPath.country === country
                            }
                          >
                            <SidebarMenuSubItem>
                              <CollapsibleTrigger asChild>
                                <SidebarMenuSubButton>
                                  <ChevronRight className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-90" />
                                  <Globe className="h-4 w-4" />
                                  <span>{country}</span>
                                </SidebarMenuSubButton>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <SidebarMenuSub>
                                  {apps.map((app) => (
                                    <SidebarMenuSubItem key={`${provider}-${country}-${app}`}>
                                      <SidebarMenuSubButton
                                        isActive={
                                          selectedPath.provider === provider &&
                                          selectedPath.country === country &&
                                          selectedPath.app === app
                                        }
                                        onClick={() => onSelect(provider, country, app)}
                                      >
                                        <span>{app}</span>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  ))}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </SidebarMenuSubItem>
                          </Collapsible>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
