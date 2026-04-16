import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateReportPDF } from "@/lib/pdf";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Nieautoryzowany" }, { status: 401 });

  // Check subscription access
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("status, trial_ends_at")
    .eq("user_id", user.id)
    .single();

  const hasAccess =
    sub?.status === "active" ||
    (sub?.status === "trialing" &&
      sub.trial_ends_at &&
      new Date(sub.trial_ends_at) > new Date());

  if (!hasAccess) {
    return NextResponse.json(
      { error: "Wymagana aktywna subskrypcja Pro" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("project_id");
  const dateFrom = searchParams.get("date_from");
  const dateTo = searchParams.get("date_to");

  if (!projectId || !dateFrom || !dateTo) {
    return NextResponse.json({ error: "Brakujące parametry" }, { status: 400 });
  }

  // Fetch project
  const { data: project, error: projErr } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (projErr || !project) {
    return NextResponse.json({ error: "Projekt nie znaleziony" }, { status: 404 });
  }

  // Fetch entries
  const from = new Date(dateFrom);
  const to = new Date(dateTo);
  to.setHours(23, 59, 59, 999);

  const { data: entries } = await supabase
    .from("time_entries")
    .select("*, project:projects(*)")
    .eq("user_id", user.id)
    .eq("project_id", projectId)
    .gte("started_at", from.toISOString())
    .lte("started_at", to.toISOString())
    .order("started_at", { ascending: true });

  // Fetch user profile for company info
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const pdfBytes = await generateReportPDF({
    entries: (entries || []) as Parameters<typeof generateReportPDF>[0]["entries"],
    project,
    dateFrom: from,
    dateTo: to,
    companyName: profile?.company_name ?? undefined,
    companyAddress: profile?.company_address ?? undefined,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="raport-${dateFrom}-${dateTo}.pdf"`,
    },
  });
}
