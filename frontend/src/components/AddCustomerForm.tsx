"use client";

import { FormEvent, useState } from "react";
import { addCustomer } from "@/lib/api";
import styles from "./AddCustomerForm.module.css";

export default function AddCustomerForm({
  onCreated,
  onCancel,
}: {
  onCreated: () => void;
  onCancel: () => void;
}) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      return "Email is required.";
    }
    if (value.length > 150) {
      return "Email must be 150 characters or fewer.";
    }
    return null;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationError = validateEmail(email);
    setEmailError(validationError);
    if (validationError) {
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await addCustomer({ firstName, lastName, email });
      onCreated();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create customer.");
      setSubmitting(false);
    }
  };

  return (
    <form className={styles.card} onSubmit={handleSubmit}>
      <h2 className={styles.heading}>New customer</h2>

      <div className={styles.fields}>
        <label className={styles.field}>
          <span>First name</span>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            autoFocus
          />
        </label>

        <label className={styles.field}>
          <span>Last name</span>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </label>

        <label className={styles.field}>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError(validateEmail(e.target.value));
            }}
            onBlur={() => setEmailError(validateEmail(email))}
            onInvalid={() => setEmailError(validateEmail(email))}
            aria-describedby={emailError ? "email-error" : undefined}
            aria-invalid={emailError ? true : undefined}
            required
            maxLength={150}
          />
          {emailError && (
            <span id="email-error" className={styles.error} role="alert">
              {emailError}
            </span>
          )}
        </label>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={submitting}
        >
          {submitting ? "Saving…" : "Save customer"}
        </button>
      </div>
    </form>
  );
}
