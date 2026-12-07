import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddCustomerForm from "@/components/AddCustomerForm";

describe("AddCustomerForm", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("submits the entered customer details and calls onCreated", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const onCreated = vi.fn();
    const user = userEvent.setup();

    render(<AddCustomerForm onCreated={onCreated} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText("First name"), "Ada");
    await user.type(screen.getByLabelText("Last name"), "Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Save customer" }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/customers"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          firstName: "Ada",
          lastName: "Lovelace",
          email: "ada@example.com",
        }),
      })
    );
  });

  it("shows the backend's validation error message and does not call onCreated when the request fails", async () => {
    // The email is syntactically valid so the browser's own HTML5 validation
    // lets the form submit; the mocked backend then rejects it, exercising
    // the component's server-side error handling.
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        title: "One or more validation errors occurred.",
        errors: { Email: ["That email address is already in use."] },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const onCreated = vi.fn();
    const user = userEvent.setup();

    render(<AddCustomerForm onCreated={onCreated} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText("First name"), "Ada");
    await user.type(screen.getByLabelText("Last name"), "Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Save customer" }));

    expect(
      await screen.findByText("That email address is already in use.")
    ).toBeInTheDocument();
    expect(onCreated).not.toHaveBeenCalled();
  });

  it.each([
    ["empty", "", "Email is required."],
    [
      "over-length",
      `${"a".repeat(140)}@example.com`,
      "Email must be 150 characters or fewer.",
    ],
  ])(
    "shows an inline validation error for an %s email before submit",
    async (_case, email, expectedError) => {
      render(<AddCustomerForm onCreated={vi.fn()} onCancel={vi.fn()} />);

      const emailInput = screen.getByLabelText("Email");
      fireEvent.change(emailInput, { target: { value: email } });
      fireEvent.blur(emailInput);

      expect(await screen.findByText(expectedError)).toBeInTheDocument();
    }
  );

  it("calls onCancel when the Cancel button is clicked", async () => {
    const onCancel = vi.fn();
    const user = userEvent.setup();

    render(<AddCustomerForm onCreated={vi.fn()} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
