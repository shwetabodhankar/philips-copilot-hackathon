/**
 * Minimal client for the Customer Management backend API.
 * The base URL can be overridden with NEXT_PUBLIC_API_URL (defaults to the
 * local backend's launch profile, http://localhost:5154).
 */

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface AddCustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5154";

export async function getCustomers(): Promise<Customer[]> {
  const response = await fetch(`${API_URL}/customers`);
  if (!response.ok) {
    throw new Error(`Failed to load customers (HTTP ${response.status}).`);
  }
  return response.json();
}

export async function addCustomer(
  request: AddCustomerRequest
): Promise<Customer> {
  const response = await fetch(`${API_URL}/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    // The backend returns a validation problem with an `errors` dictionary.
    let message = `Failed to create customer (HTTP ${response.status}).`;
    try {
      const problem = await response.json();
      if (problem?.errors) {
        message = (Object.values(problem.errors) as string[][])
          .flat()
          .join(" ");
      } else if (problem?.title) {
        message = problem.title;
      }
    } catch {
      // Fall back to the generic message.
    }
    throw new Error(message);
  }

  return response.json();
}
