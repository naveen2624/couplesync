import { AppShell } from "@/components/layout/AppShell";
import { PlaylistGrid } from "@/components/playlists/PlaylistGrid";

export default function PlaylistsPage() {
  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Playlists</h1>
      <PlaylistGrid />
    </AppShell>
  );
}
