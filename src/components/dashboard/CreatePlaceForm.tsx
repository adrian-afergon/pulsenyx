"use client";

import { useState } from "react";
import { mutate } from "swr";
import { createPlace } from "@/app/actions/places";
import { LocationPicker } from "@/components/ui/LocationPicker";
import type { ToastMessage } from "@/components/ui/Toast";
import type { Coordinates } from "@/domain/Coordinates";
import { PlaceVisibility } from "@/domain/PlaceVisibility";
import styles from "./CreatePlaceForm.module.css";
import { PlaceVisibilitySelector } from "./PlaceVisibilitySelector";

interface CreatePlaceFormProps {
  onSuccess?: (toast: ToastMessage) => void;
  onError?: (toast: ToastMessage) => void;
}

/**
 * CreatePlaceForm Component
 * Form for creating new places with validation
 * Handles form submission via server action and displays feedback
 */
export function CreatePlaceForm({ onSuccess, onError }: CreatePlaceFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    coordinates: null as Coordinates | null,
    visibility: PlaceVisibility.PUBLIC,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleVisibilityChange = (visibility: PlaceVisibility) => {
    setFormData((prev) => ({
      ...prev,
      visibility,
    }));
  };

  const handleLocationChange = (coords: Coordinates) => {
    setFormData((prev) => ({
      ...prev,
      coordinates: coords,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate coordinates are set
      if (!formData.coordinates) {
        const errorToast: ToastMessage = {
          id: `error-${Date.now()}`,
          type: "error",
          message: "Please select a location on the map",
        };
        onError?.(errorToast);
        setIsSubmitting(false);
        return;
      }

      const result = await createPlace({
        name: formData.name,
        description: formData.description,
        latitude: formData.coordinates.latitude,
        longitude: formData.coordinates.longitude,
        visibility: formData.visibility,
      });

      if (!result.success) {
        const errorToast: ToastMessage = {
          id: `error-${Date.now()}`,
          type: "error",
          message: result.error?.message || "Failed to create place",
        };
        onError?.(errorToast);
      } else {
        const successToast: ToastMessage = {
          id: `success-${Date.now()}`,
          type: "success",
          message: `Place "${formData.name}" created successfully`,
        };
        onSuccess?.(successToast);

        // Invalidate SWR cache to refresh the places list
        await mutate("user-places");

        // Reset form
        setFormData({
          name: "",
          description: "",
          coordinates: null,
          visibility: PlaceVisibility.PUBLIC,
        });
      }
    } catch (error) {
      const errorToast: ToastMessage = {
        id: `error-${Date.now()}`,
        type: "error",
        message: error instanceof Error ? error.message : "An unexpected error occurred",
      };
      onError?.(errorToast);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h2 className={styles.formTitle}>Create New Place</h2>

      {/* Name Field */}
      <div className={styles.formGroup}>
        <label htmlFor="name" className={styles.label}>
          Place Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          placeholder="e.g., Eiffel Tower"
          required
          maxLength={100}
          className={styles.input}
          aria-required="true"
        />
        <span className={styles.helperText}>{formData.name.length}/100</span>
      </div>

      {/* Description Field */}
      <div className={styles.formGroup}>
        <label htmlFor="description" className={styles.label}>
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="Describe this place..."
          required
          maxLength={500}
          rows={4}
          className={styles.textarea}
          aria-required="true"
        />
        <span className={styles.helperText}>{formData.description.length}/500</span>
      </div>

      {/* Location Picker */}
      <div className={styles.formGroup}>
        <div className={styles.label}>Select Location on Map *</div>
        <LocationPicker value={formData.coordinates} onChange={handleLocationChange} />
      </div>

      {/* Visibility Selector */}
      <div className={styles.formGroup}>
        <PlaceVisibilitySelector value={formData.visibility} onChange={handleVisibilityChange} />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className={styles.submitButton}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? "Creating..." : "Create Place"}
      </button>
    </form>
  );
}
