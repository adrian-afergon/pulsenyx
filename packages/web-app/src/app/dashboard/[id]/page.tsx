import { notFound } from "next/navigation";
import { getPlaceById } from "@/app/actions/places";
import { PlaceDetailsView } from "@/components/dashboard/PlaceDetailsView";

interface PlaceDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

/**
 * Place Details Page
 * Server Component that fetches and displays place details
 * Handles authorization (owner OR public visibility)
 */
export default async function PlaceDetailsPage({ params }: PlaceDetailsPageProps) {
  // Resolve params (required in Next.js 15+ with dynamic routes)
  const { id } = await params;

  // Fetch place by ID via server action
  const result = await getPlaceById(id);

  // Handle error cases
  if (!result.success) {
    // 404 for not found errors
    if (result.error?.name === "NotFoundError") {
      notFound();
    }

    // 403 for authorization errors
    if (result.error?.name === "AuthError") {
      return (
        <main style={{ padding: "2rem", textAlign: "center" }}>
          <h1>Access Denied</h1>
          <p>You do not have permission to view this place.</p>
        </main>
      );
    }

    // Generic error
    return (
      <main style={{ padding: "2rem", textAlign: "center" }}>
        <h1>Error Loading Place</h1>
        <p>{result.error?.message || "An unexpected error occurred"}</p>
      </main>
    );
  }

  // Render place details
  return <PlaceDetailsView place={result.data!} />;
}
