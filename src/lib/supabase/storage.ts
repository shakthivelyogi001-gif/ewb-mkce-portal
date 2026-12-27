"use client";

import { createClient } from "./client";

export type StorageBucket =
  | "event-media"
  | "brochures"
  | "team-photos"
  | "treasury-receipts"
  | "certificates";

export async function uploadFileToBucket(
  bucket: StorageBucket,
  file: File,
  folder = ""
): Promise<{ path: string; publicUrl: string | null; error: string | null }> {
  const supabase = createClient();
  if (!supabase) {
    return {
      path: "",
      publicUrl: null,
      error: "Supabase is not configured. Add credentials in .env.local to upload files.",
    };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const safeBase = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 40);
  const uniqueName = `${Date.now()}-${safeBase}.${ext}`;
  const filePath = folder ? `${folder}/${uniqueName}` : uniqueName;

  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    upsert: false,
    contentType: file.type || undefined,
  });

  if (error) {
    return { path: "", publicUrl: null, error: error.message };
  }

  if (bucket === "treasury-receipts") {
    return { path: filePath, publicUrl: null, error: null };
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return { path: filePath, publicUrl: data.publicUrl, error: null };
}

export async function getSignedReceiptUrl(pathOrUrl: string): Promise<string | null> {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  const supabase = createClient();
  if (!supabase) return null;
  const { data, error } = await supabase.storage
    .from("treasury-receipts")
    .createSignedUrl(pathOrUrl, 300);
  if (error || !data) return null;
  return data.signedUrl;
}

