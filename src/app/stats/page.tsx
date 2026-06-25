"use client";

import { useEffect, useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type StatsResponse = {
  analytics: {
    totalSongsTogether: number;
    totalMinutesTogether: number;
    currentStreakDays: number;
    longestStreakDays: number;
    longestSessionMins: number;
  } | null;
  weekly: { week: string; minutes: number }[];
  topArtists: { artist: string; count: number }[];
  topSongs: { title: string; count: number }[];
};

export default function StatsPage() {
  const [data, setData] = useState<StatsResponse | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const a = data?.analytics;

  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Listening Stats</h1>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Songs together" value={a?.totalSongsTogether ?? 0} />
        <StatTile label="Hours together" value={Math.round((a?.totalMinutesTogether ?? 0) / 60)} />
        <StatTile label="Current streak" value={`${a?.currentStreakDays ?? 0}d`} />
        <StatTile label="Longest streak" value={`${a?.longestStreakDays ?? 0}d`} />
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Weekly listening (minutes)</CardTitle>
        </CardHeader>
        <CardContent className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data?.weekly || []}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="week" tick={{ fill: "#9892AB", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#9892AB", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#15121f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
              <Line type="monotone" dataKey="minutes" stroke="#FF4F9A" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top artists</CardTitle>
          </CardHeader>
          <CardContent className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.topArtists || []} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="artist" type="category" tick={{ fill: "#fff", fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={{ background: "#15121f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                <Bar dataKey="count" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top songs</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 p-5 pt-0">
            {(data?.topSongs || []).map((s, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="truncate text-white/90">{i + 1}. {s.title}</span>
                <span className="text-muted">{s.count}×</span>
              </div>
            ))}
            {(!data?.topSongs || data.topSongs.length === 0) && <p className="text-sm text-muted">Listen together to see your top songs.</p>}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="font-display text-2xl font-bold text-gradient">{value}</p>
        <p className="text-xs text-muted">{label}</p>
      </CardContent>
    </Card>
  );
}
