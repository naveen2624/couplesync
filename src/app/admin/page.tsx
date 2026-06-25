import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { HealthPanel } from "@/components/admin/HealthPanel";
import { UsersTable } from "@/components/admin/UsersTable";
import { RoomsTable } from "@/components/admin/RoomsTable";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!(session?.user as any)?.isAdmin) redirect("/dashboard");

  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Admin Dashboard</h1>
      <div className="flex flex-col gap-4">
        <HealthPanel />
        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
          </CardHeader>
          <CardContent>
            <UsersTable />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Active rooms</CardTitle>
          </CardHeader>
          <CardContent>
            <RoomsTable />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
