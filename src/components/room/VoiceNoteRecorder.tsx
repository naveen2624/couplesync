"use client";

import { useRef, useState } from "react";
import { Mic, Square, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSocket } from "@/lib/socket";

export function VoiceNoteRecorder({ roomId, roomCode }: { roomId: string; roomCode: string }) {
  const [recording, setRecording] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [waveform, setWaveform] = useState<number[]>([]);
  const [durationMs, setDurationMs] = useState(0);
  const [sending, setSending] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const startTimeRef = useRef(0);
  const rafRef = useRef<number>();
  const liveWaveformRef = useRef<number[]>([]);

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    audioCtxRef.current = audioCtx;
    analyserRef.current = analyser;
    liveWaveformRef.current = [];

    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];
    recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(blob);
      stream.getTracks().forEach((t) => t.stop());
      audioCtx.close();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setWaveform(downsample(liveWaveformRef.current, 40));
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    startTimeRef.current = Date.now();
    setRecording(true);
    sampleWaveform();
  }

  function sampleWaveform() {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(data);
    const amplitude = Math.max(...Array.from(data).map((v) => Math.abs(v - 128)));
    liveWaveformRef.current.push(amplitude);
    rafRef.current = requestAnimationFrame(sampleWaveform);
  }

  function stopRecording() {
    setDurationMs(Date.now() - startTimeRef.current);
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  function discard() {
    setPreviewUrl(null);
    setWaveform([]);
  }

  async function sendNote() {
    if (!previewUrl) return;
    setSending(true);
    const res = await fetch("/api/voicenotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, audioUrl: previewUrl, durationMs, waveform }),
    });
    const data = await res.json();
    setSending(false);
    if (res.ok) {
      getSocket().emit("voicenote:send", { roomCode, voiceNote: data.voiceNote });
      discard();
    }
  }

  if (previewUrl) {
    return (
      <div className="glass flex items-center gap-2 rounded-xl2 p-2.5">
        <Waveform values={waveform} />
        <audio src={previewUrl} controls className="h-8 max-w-[140px]" />
        <Button size="icon" variant="ghost" onClick={discard} aria-label="Discard">
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button size="icon" onClick={sendNote} disabled={sending} aria-label="Send voice note">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Button
      size="icon"
      variant={recording ? "destructive" : "secondary"}
      onClick={recording ? stopRecording : startRecording}
      aria-label={recording ? "Stop recording" : "Record voice note"}
    >
      {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </Button>
  );
}

function Waveform({ values }: { values: number[] }) {
  const bars = values.length ? values : Array.from({ length: 20 }, () => 4);
  return (
    <div className="flex h-8 items-center gap-0.5">
      {bars.map((v, i) => (
        <span key={i} className="w-0.5 rounded-full bg-pink-soft" style={{ height: Math.max(3, (v / 30) * 28) }} />
      ))}
    </div>
  );
}

function downsample(values: number[], targetLength: number) {
  if (values.length <= targetLength) return values;
  const factor = values.length / targetLength;
  return Array.from({ length: targetLength }, (_, i) => values[Math.floor(i * factor)]);
}
