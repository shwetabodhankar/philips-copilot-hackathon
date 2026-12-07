import { describe, it, expect, vi, afterEach } from "vitest";
import { getCustomers, addCustomer } from "@/lib/api";

describe("api client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getCustomers", () => {
    it("returns the parsed list of customers on success", async () => {
      const customers = [
        { id: 1, firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" },
      ];
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({ ok: true, json: async () => customers })
      );

      await expect(getCustomers()).resolves.toEqual(customers);
    });

    it("throws when the response is not ok", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({ ok: false, status: 500 })
      );

      await expect(getCustomers()).rejects.toThrow("HTTP 500");
    });
  });

  describe("addCustomer", () => {
    it("returns the created customer on success", async () => {
      const created = {
        id: 2,
        firstName: "Grace",
        lastName: "Hopper",
        email: "grace@example.com",
      };
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({ ok: true, json: async () => created })
      );

      await expect(
        addCustomer({
          firstName: "Grace",
          lastName: "Hopper",
          email: "grace@example.com",
        })
      ).resolves.toEqual(created);
    });

    it("throws with the backend's validation message on failure", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status: 400,
          json: async () => ({
            errors: { Email: ["The Email field is not a valid e-mail address."] },
          }),
        })
      );

      await expect(
        addCustomer({ firstName: "A", lastName: "B", email: "not-an-email" })
      ).rejects.toThrow("The Email field is not a valid e-mail address.");
    });
  });
});
