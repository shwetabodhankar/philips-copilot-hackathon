import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CustomerList from "@/components/CustomerList";
import type { Customer } from "@/lib/api";

describe("CustomerList", () => {
  it("shows an empty-state message when there are no customers", () => {
    render(<CustomerList customers={[]} />);

    expect(screen.getByText("No customers yet.")).toBeInTheDocument();
  });

  it("renders a row for each customer", () => {
    const customers: Customer[] = [
      { id: 1, firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" },
      { id: 2, firstName: "Grace", lastName: "Hopper", email: "grace@example.com" },
    ];

    render(<CustomerList customers={customers} />);

    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByText("Lovelace")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "ada@example.com" })
    ).toHaveAttribute("href", "mailto:ada@example.com");
    expect(screen.getByText("Grace")).toBeInTheDocument();
    expect(screen.getByText("Hopper")).toBeInTheDocument();
  });
});
