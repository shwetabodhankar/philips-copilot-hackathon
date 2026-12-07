"use client";

import { useCallback, useEffect, useState } from "react";
import { Customer, getCustomers } from "@/lib/api";
import CustomerList from "@/components/CustomerList";
import AddCustomerForm from "@/components/AddCustomerForm";
import styles from "./page.module.css";

export default function HomePage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const loadCustomers = useCallback(async () => {
    setError(null);
    try {
      setCustomers(await getCustomers());
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not reach the backend API. Is it running?"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleCustomerCreated = async () => {
    setShowForm(false);
    await loadCustomers();
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div className={styles.headingGroup}>
          <span className={styles.mark} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="7.5" r="3.25" fill="currentColor" />
              <path
                d="M3.5 17c0-3.2 2.9-5.25 6.5-5.25S16.5 13.8 16.5 17"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <h1 className={styles.title}>Customer Management</h1>
            <p className={styles.subtitle}>
              View existing customers and add new ones.
            </p>
          </div>
        </div>
        {!showForm && (
          <button
            className={styles.primaryButton}
            onClick={() => setShowForm(true)}
          >
            <span aria-hidden="true">+</span> New customer
          </button>
        )}
      </header>

      {showForm && (
        <AddCustomerForm
          onCreated={handleCustomerCreated}
          onCancel={() => setShowForm(false)}
        />
      )}

      {error && (
        <div className={styles.error} role="alert">
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M10 6.5v4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="10" cy="13.25" r="0.9" fill="currentColor" />
          </svg>
          {error}
        </div>
      )}

      <CustomerList customers={customers} loading={loading} />
    </main>
  );
}
