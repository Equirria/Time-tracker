import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import type { TimeEntry, Project } from "@/types";
import { minutesToHours, calcRevenue } from "@/lib/utils";

export async function generateReportPDF(params: {
  entries: (TimeEntry & { project: Project | null })[];
  project: Project;
  dateFrom: Date;
  dateTo: Date;
  companyName?: string;
  companyAddress?: string;
  logoUrl?: string;
}): Promise<Uint8Array> {
  const { entries, project, dateFrom, dateTo, companyName, companyAddress } = params;

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);

  const page = doc.addPage([595, 842]); // A4
  const { width, height } = page.getSize();

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const blue = rgb(0.13, 0.4, 0.9);
  const dark = rgb(0.1, 0.1, 0.1);
  const gray = rgb(0.5, 0.5, 0.5);
  const lightGray = rgb(0.95, 0.95, 0.95);
  const white = rgb(1, 1, 1);

  let y = height - 50;

  // Header background
  page.drawRectangle({ x: 0, y: height - 80, width, height: 80, color: blue });

  // Title
  page.drawText("RAPORT CZASU PRACY", {
    x: 40,
    y: height - 35,
    size: 18,
    font: fontBold,
    color: white,
  });

  page.drawText("TimeTrack PL", {
    x: 40,
    y: height - 55,
    size: 10,
    font,
    color: rgb(0.8, 0.9, 1),
  });

  y = height - 110;

  // Company info
  if (companyName) {
    page.drawText(companyName, { x: 40, y, size: 12, font: fontBold, color: dark });
    y -= 18;
  }
  if (companyAddress) {
    page.drawText(companyAddress, { x: 40, y, size: 10, font, color: gray });
    y -= 16;
  }

  y -= 10;

  // Report info box
  page.drawRectangle({ x: 40, y: y - 60, width: width - 80, height: 65, color: lightGray });

  page.drawText("Projekt:", { x: 50, y: y - 15, size: 9, font: fontBold, color: gray });
  page.drawText(project.name + (project.client_name ? ` (${project.client_name})` : ""), {
    x: 120, y: y - 15, size: 10, font: fontBold, color: dark,
  });

  page.drawText("Klient:", { x: 50, y: y - 30, size: 9, font: fontBold, color: gray });
  page.drawText(project.client_name || "–", { x: 120, y: y - 30, size: 10, font, color: dark });

  page.drawText("Okres:", { x: 50, y: y - 45, size: 9, font: fontBold, color: gray });
  page.drawText(
    `${format(dateFrom, "dd.MM.yyyy")} – ${format(dateTo, "dd.MM.yyyy")}`,
    { x: 120, y: y - 45, size: 10, font, color: dark }
  );

  y -= 80;

  // Table header
  const cols = [40, 110, 230, 320, 430, 500];
  const colWidths = [70, 120, 90, 110, 70];
  const headers = ["Data", "Notatka", "Czas", "Godziny", "Kwota"];

  page.drawRectangle({ x: 40, y: y - 22, width: width - 80, height: 24, color: blue });

  headers.forEach((h, i) => {
    page.drawText(h, {
      x: cols[i] + 5,
      y: y - 15,
      size: 9,
      font: fontBold,
      color: white,
    });
  });

  y -= 22;

  // Table rows
  let totalMinutes = 0;
  let totalRevenue = 0;
  let rowIndex = 0;

  for (const entry of entries) {
    if (y < 80) {
      // Add new page if needed
      const newPage = doc.addPage([595, 842]);
      y = newPage.getSize().height - 50;
    }

    const rowColor = rowIndex % 2 === 0 ? white : lightGray;
    page.drawRectangle({ x: 40, y: y - 18, width: width - 80, height: 20, color: rowColor });

    const entryDate = format(new Date(entry.started_at), "dd.MM.yyyy", { locale: pl });
    const duration = entry.duration_minutes || 0;
    const hours = minutesToHours(duration);
    const revenue = calcRevenue(duration, project.hourly_rate);

    totalMinutes += duration;
    totalRevenue += revenue;

    page.drawText(entryDate, { x: cols[0] + 5, y: y - 12, size: 8, font, color: dark });
    page.drawText((entry.notes || "–").substring(0, 30), { x: cols[1] + 5, y: y - 12, size: 8, font, color: dark });
    page.drawText(formatMins(duration), { x: cols[2] + 5, y: y - 12, size: 8, font, color: dark });
    page.drawText(hours.toFixed(2) + " h", { x: cols[3] + 5, y: y - 12, size: 8, font, color: dark });
    page.drawText(project.hourly_rate ? revenue.toFixed(2) + " zł" : "–", {
      x: cols[4] + 5, y: y - 12, size: 8, font, color: dark,
    });

    y -= 20;
    rowIndex++;
  }

  // Totals row
  y -= 5;
  page.drawRectangle({ x: 40, y: y - 22, width: width - 80, height: 24, color: rgb(0.13, 0.4, 0.9) });

  page.drawText("SUMA", { x: 50, y: y - 15, size: 9, font: fontBold, color: white });
  page.drawText(formatMins(totalMinutes), { x: cols[2] + 5, y: y - 15, size: 9, font: fontBold, color: white });
  page.drawText(minutesToHours(totalMinutes).toFixed(2) + " h", { x: cols[3] + 5, y: y - 15, size: 9, font: fontBold, color: white });
  if (project.hourly_rate) {
    page.drawText(totalRevenue.toFixed(2) + " zł", { x: cols[4] + 5, y: y - 15, size: 9, font: fontBold, color: white });
  }

  y -= 40;

  // Footer
  page.drawText(`Wygenerowano: ${format(new Date(), "dd.MM.yyyy HH:mm")}`, {
    x: 40, y: 30, size: 8, font, color: gray,
  });
  page.drawText("TimeTrack PL – timetrack.pl", {
    x: width - 160, y: 30, size: 8, font, color: gray,
  });

  return doc.save();
}

function formatMins(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}
