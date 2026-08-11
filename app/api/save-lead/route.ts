import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!
);

export async function POST(req: NextRequest) {
  const { email, url, businessName } = await req.json();

  // Save to Supabase leads table
  await supabase.from("leads").insert({
    email,
    source_url: url,
    business_name: businessName,
    tool: "content-ideas-lead-magnet",
    created_at: new Date().toISOString()
  });

  return NextResponse.json({ success: true });
}