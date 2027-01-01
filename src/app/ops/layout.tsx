import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/AppHeader";
import { ACTIVE_WORKSPACE_COOKIE, getUserWorkspaces, resolveActiveWorkspace } from "@/lib/workspace";
import { OpsNav } from "./OpsNav";

export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const workspaces = await getUserWorkspaces(supabase);
  const cookieStore = await cookies();
  const activeWorkspace = resolveActiveWorkspace(
    workspaces,
    cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value,
  );

  if (!activeWorkspace) {
    redirect("/");
  }

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader
        workspaces={workspaces}
        currentWorkspaceId={activeWorkspace.id}
        userId={user.id}
        active="ops"
      />
      <main
        dir="rtl"
        lang="ar"
        className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 font-arabic sm:px-6"
      >
        <div className="flex flex-col gap-4">
          <h1 className="text-page-title font-bold text-text">غرفة العمليات</h1>
          <OpsNav />
        </div>
        {children}
      </main>
    </div>
  );
}
