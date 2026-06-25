"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Clock, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const isAdmin = (session?.user as any)?.isAdmin;

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [favoriteGenre, setFavoriteGenre] = useState("");
  const [favoriteArtist, setFavoriteArtist] = useState("");
  const [anniversaryDate, setAnniversaryDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (session?.user) setName(session.user.name || "");
  }, [session]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, bio, favoriteGenre, favoriteArtist }),
    });
    if (anniversaryDate) {
      await fetch("/api/couple/anniversary", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ anniversaryDate }),
      });
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
    update();
  }

  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Your profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-3">
            <Avatar className="h-16 w-16">
              <AvatarImage src={session?.user?.image || undefined} />
              <AvatarFallback>{session?.user?.name?.[0] || "Y"}</AvatarFallback>
            </Avatar>
            <p className="text-sm text-muted">{session?.user?.email}</p>
          </div>

          <form onSubmit={saveProfile} className="flex flex-col gap-3">
            <Field label="Name">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Bio">
              <Input value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A little about you" />
            </Field>
            <Field label="Relationship anniversary">
              <Input type="date" value={anniversaryDate} onChange={(e) => setAnniversaryDate(e.target.value)} />
            </Field>
            <Field label="Favorite genre">
              <Input value={favoriteGenre} onChange={(e) => setFavoriteGenre(e.target.value)} placeholder="R&B, Pop, Lo-fi…" />
            </Field>
            <Field label="Favorite artist">
              <Input value={favoriteArtist} onChange={(e) => setFavoriteArtist(e.target.value)} placeholder="Ed Sheeran…" />
            </Field>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : saved ? "Saved ✓" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-4 flex flex-col gap-2">
        <Link href="/timeline" className="glass flex items-center gap-2 rounded-xl2 p-3 text-sm hover:bg-white/10">
          <Clock className="h-4 w-4 text-pink-soft" /> View your couple timeline
        </Link>
        {isAdmin && (
          <Link href="/admin" className="glass flex items-center gap-2 rounded-xl2 p-3 text-sm hover:bg-white/10">
            <ShieldCheck className="h-4 w-4 text-pink-soft" /> Admin dashboard
          </Link>
        )}
        <Button variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>
          Sign out
        </Button>
      </div>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs text-muted">{label}</span>
      {children}
    </label>
  );
}
