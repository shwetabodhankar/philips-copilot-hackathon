import { Customer } from "@/lib/api";
import styles from "./CustomerList.module.css";

const AVATAR_TINTS = ["#4338ca", "#0f766e", "#b45309", "#be185d", "#4d7c0f"];

function initials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

function tintFor(id: number) {
  return AVATAR_TINTS[id % AVATAR_TINTS.length];
}

function SkeletonRows() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.skeletonHeader} />
      {Array.from({ length: 4 }).map((_, i) => (
        <div className={styles.skeletonRow} key={i}>
          <span className={styles.skeletonAvatar} />
          <span className={styles.skeletonLine} style={{ width: "35%" }} />
          <span className={styles.skeletonLine} style={{ width: "45%" }} />
        </div>
      ))}
    </div>
  );
}

export default function CustomerList({
  customers,
  loading = false,
}: {
  customers: Customer[];
  loading?: boolean;
}) {
  if (loading) {
    return <SkeletonRows />;
  }

  if (customers.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <p className={styles.emptyTitle}>No customers yet.</p>
        <p className={styles.emptyHint}>
          Use the “New customer” button to add your first customer.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span>{customers.length === 1 ? "1 customer" : `${customers.length} customers`}</span>
      </div>
      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>
                  <div className={styles.person}>
                    <span
                      className={styles.avatar}
                      style={{ background: tintFor(customer.id) }}
                    >
                      {initials(customer.firstName, customer.lastName)}
                    </span>
                    <span className={styles.name}>
                      <span>{customer.firstName}</span>{" "}
                      <span>{customer.lastName}</span>
                    </span>
                  </div>
                </td>
                <td>
                  <a
                    className={styles.email}
                    href={`mailto:${customer.email}`}
                  >
                    {customer.email}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
