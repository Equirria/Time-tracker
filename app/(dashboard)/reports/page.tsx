import { getProjects } from "@/actions/projects";
import { checkFeatureAccess } from "@/actions/subscriptions";
import { ReportGenerator } from "@/components/reports/report-generator";

export default async function ReportsPage() {
  const [projects, hasAccess] = await Promise.all([
    getProjects(),
    checkFeatureAccess(),
  ]);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Raporty PDF</h1>
        <p className="text-muted-foreground text-sm">
          Generuj szczegółowe raporty dla klientów
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-5xl mb-4">📄</div>
          <h2 className="text-lg font-medium mb-1">Brak projektów</h2>
          <p className="text-sm">
            Najpierw{" "}
            <a href="/projects" className="text-primary underline">
              utwórz projekt
            </a>
            , a następnie wróć tutaj.
          </p>
        </div>
      ) : (
        <ReportGenerator projects={projects} hasAccess={hasAccess} />
      )}
    </div>
  );
}
