"use client";

import { redirect } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { CreatePlaceForm } from "@/components/dashboard/CreatePlaceForm";
import { PlaceList } from "@/components/dashboard/PlaceList";
import type { ToastMessage } from "@/components/ui/Toast";
import { Toast } from "@/components/ui/Toast";
import styles from "./page.module.css";

/**
 * Dashboard Page
 * Protected route for authenticated users to create and manage places
 * Client component for real-time toast notifications and form interaction
 */
export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Redirect to login if not authenticated
  if (status === "unauthenticated") {
    redirect("/auth/signin");
  }

  if (status === "loading") {
    return (
      <main className={styles.container}>
        <div className={styles.loadingText}>Loading...</div>
      </main>
    );
  }

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const handleSuccess = (newToast: ToastMessage) => {
    setToast(newToast);
  };

  const handleError = (newToast: ToastMessage) => {
    setToast(newToast);
  };

  return (
    <main className={styles.container}>
      <Toast toast={toast} />
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Create and manage your places</p>
        </div>

        <div className={styles.content}>
          {/* Left Column: Create Form */}
          <aside className={styles.formSection}>
            <CreatePlaceForm onSuccess={handleSuccess} onError={handleError} />
          </aside>

          {/* Right Column: Places List */}
          <section className={styles.listSection}>
            <h2 className={styles.sectionTitle}>Your Places</h2>
            <PlaceList onError={handleError} />
          </section>
        </div>
      </div>
    </main>
  );
}
