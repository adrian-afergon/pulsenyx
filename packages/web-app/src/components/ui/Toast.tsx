"use client";

import { useEffect, useState } from "react";
import styles from "./Toast.module.css";

export interface ToastMessage {
  id: string;
  type: "success" | "error";
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
}

/**
 * Toast Component
 * Displays success/error notifications with auto-dismiss
 * Animated entry and exit
 */
export function Toast({ toast }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!toast) {
      return;
    }

    setIsVisible(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000); // Auto-dismiss after 3 seconds

    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) {
    return null;
  }

  if (!isVisible) {
    return null;
  }

  const toastClass = toast.type === "success" ? styles.success : styles.error;

  return (
    <div className={`${styles.toast} ${toastClass}`} role="alert" aria-live="polite">
      <div className={styles.content}>
        <span className={styles.icon}>{toast.type === "success" ? "✓" : "✕"}</span>
        <span className={styles.message}>{toast.message}</span>
      </div>
    </div>
  );
}
