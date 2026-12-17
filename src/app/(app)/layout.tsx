import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { Header } from "@/components/layout/Header";

// The CRM's shell: collapsible sidebar + thin header, content panel with a
// rounded top-left seam. Auth is enforced by proxy.ts.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <SidebarProvider style={{ "--sidebar-width": "13rem" } as React.CSSProperties}>
      <AppSidebar />
      <SidebarInset className="h-svh overflow-hidden md:border-t md:border-l md:border-border">
        <Header />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
