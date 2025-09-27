import { supabase } from "./supabase-client";

export async function uploadFileToSupabase(file: File) {
  const { data, error } = await supabase.storage
    .from("excel-uploads") // bucket name
    .upload(`wells/${file.name}`, file, { upsert: true });

  if (error) throw error;
  return data;
}
