"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/app/actions/analysis";
import type { AnalysisError } from "@/infrastructure/swr/useProjectAnalysis";
import styles from "./AnalysisResults.module.css";

interface AnalysisResultsProps {
  result: AnalysisResult | null;
  error: AnalysisError | null;
}

/**
 * AnalysisResults Component
 * Renders JSON/text output with expandable sections and copy-to-clipboard
 * Shows error states with red alert box
 * Returns null if no result or error
 */
export function AnalysisResults({ result, error }: AnalysisResultsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // Render nothing if no result or error
  if (!result && !error) {
    return null;
  }

  // Render error state
  if (error) {
    return (
      <div className={styles.errorContainer} role="alert">
        <h3 className={styles.errorTitle}>Analysis Error</h3>
        {error.name && <span className={styles.errorType}>Error Type: {error.name}</span>}
        <p className={styles.errorMessage}>{error.message}</p>
      </div>
    );
  }

  // Render success state
  if (result && result.status === "success") {
    const outputText = result.output;
    return (
      <div className={styles.successContainer}>
        <details className={styles.detailsElement}>
          <summary className={styles.summary}>
            <span className={styles.summaryText}>Analysis Output</span>
            <button
              type="button"
              className={styles.copyButton}
              onClick={(e) => {
                e.preventDefault();
                handleCopy(outputText);
              }}
              aria-label="Copy analysis output to clipboard"
              title={copied ? "Copied!" : "Copy to clipboard"}
            >
              {copied ? "✓ Copied" : "📋 Copy"}
            </button>
          </summary>
          <div className={styles.outputContainer}>
            <pre className={styles.output}>{outputText}</pre>
          </div>
        </details>
      </div>
    );
  }

  // Render error result status
  if (result && result.status === "error") {
    return (
      <div className={styles.errorContainer} role="alert">
        <h3 className={styles.errorTitle}>Analysis Error</h3>
        <p className={styles.errorMessage}>{result.message}</p>
        {result.code && <p className={styles.errorCode}>Code: {result.code}</p>}
      </div>
    );
  }

  return null;
}
