"use client";

import { Drill, FileText, Upload, BarChart3 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useWellStore } from "@/hooks/zustand_store";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "./sidebar";
import { useEffect, useState } from "react";
import Image from "next/image";

const navigationItems = [
  { title: "Dashboard", url: "/", icon: BarChart3 },
  { title: "Upload Files", url: "/upload", icon: Upload },
  { title: "Data Visualization", url: "/visualization", icon: FileText },
];

// Helper to truncate names
const truncateName = (name: string, maxLength = 25) => {
  if (!name) return "Unnamed Well";
  return name.length > maxLength ? name.slice(0, maxLength) + "..." : name;
};

export function AppSidebar() {
  const { state } = useSidebar();
  const [loading, setLoading] = useState(true);
  const collapsed = state === "collapsed";
  const { wells, setSelectedWell, selectedWell } = useWellStore();
  useEffect(() => {
    setLoading(false);
  }, [wells]);
  return (
    <Sidebar className={cn(collapsed ? "w-14" : "w-64")}>
      <SidebarHeader>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">
          Drill AI Intelligence
        </h1>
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
                    <Link href={item.url} className="flex items-center gap-2">
                      <item.icon color="rgb(243 85 0)" className="h-4 w-4" />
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
            {wells.length === 0 && !loading && (
              <SidebarFooter>No wells added</SidebarFooter>
            )}
            <SidebarMenu className="flex flex-col gap-1  ">
              {loading ? (
                <Image
                  width={30}
                  height={30}
                  src={"/gears-spinner.svg"}
                  alt="loading"
                  priority={true}
                />
              ) : (
                wells.map((well) => {
                  return (
                    <SidebarMenuItem key={well.id}>
                      <SidebarMenuButton
                        className={cn(
                          "w-full justify-start cursor-pointer ",
                          selectedWell?.id === well.id
                            ? "bg-accent  text-sidebar-accent-foreground"
                            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                        onClick={() => setSelectedWell(well.id)}
                      >
                        <Drill color="rgb(243 85 0)" className="h-4 w-4" />
                        {!collapsed && (
                          <div className="flex flex-col items-start p-4 ">
                            <h6 className="font-medium">
                              {truncateName(well.name)}
                            </h6>
                            <h6 className="text-xs text-muted-foreground">
                              {well.depth}m depth
                            </h6>
                          </div>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
