"use client";

import { useState } from "react";
import {
  Drill,
  FileText,
  Upload,
  MessageSquare,
  BarChart3,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "./sidebar";
import { cn } from "@/lib/utils";
import type { Well as WellType } from "@/src/types/well";
import Link from "next/link";

// Mock data for wells
const mockWells: WellType[] = [
  { id: "1", name: "Well Alpha", depth: 2500, location: "North Field" },
  { id: "2", name: "Well Beta", depth: 3200, location: "East Field" },
  { id: "3", name: "Well Gamma", depth: 1800, location: "South Field" },
  { id: "4", name: "Well Delta", depth: 4100, location: "West Field" },
];

const navigationItems = [
  { title: "Dashboard", url: "/", icon: BarChart3 },
  { title: "Upload Files", url: "/upload", icon: Upload },
  { title: "Data Visualization", url: "/visualization", icon: FileText },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const [selectedWell, setSelectedWell] = useState<string | null>(null);

  return (
    <Sidebar className={cn(collapsed ? "w-14" : "w-64")}>
      <SidebarHeader>
        <h1 className="text-lg font-semibold">Drill AI Inteligence</h1>
      </SidebarHeader>
      <SidebarContent>
        {/* Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Wells */}
        <SidebarGroup>
          <SidebarGroupLabel>Wells</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mockWells.map((well) => (
                <SidebarMenuItem key={well.id}>
                  <SidebarMenuButton
                    className={cn(
                      "w-full justify-start cursor-pointer",
                      selectedWell === well.id
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                    onClick={() => setSelectedWell(well.id)}
                  >
                    <Drill className="h-4 w-4" />
                    {!collapsed && (
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{well.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {well.depth}m depth
                        </span>
                      </div>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
