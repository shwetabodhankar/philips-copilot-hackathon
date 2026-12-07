using System.ComponentModel.DataAnnotations;
using CustomerManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerManagement.Api.Data;

/// <summary>
/// A small, fixed set of customers used to populate an empty database so the
/// customer list is useful straight away.
///
/// The data is deliberately varied — repeated surnames and shared email domains —
/// so later exercises such as search, edit and deactivate have something
/// meaningful to work against.
/// </summary>
public static class SeedData
{
    /// <summary>A customer template. Kept separate from <see cref="Customer"/> so the
    /// seed list can never be accidentally tracked by EF Core.</summary>
    public sealed record SeedCustomer(string FirstName, string LastName, string Email);

    /// <summary>
    /// The seed customers, in a fixed order. Email is the natural key used to decide
    /// whether a customer has already been seeded, so entries must have unique emails.
    /// </summary>
    public static IReadOnlyList<SeedCustomer> Customers { get; } =
    [
        new("Amelia", "Clarke", "amelia.clarke@northwind.example.com"),
        new("Ben", "Okafor", "ben.okafor@contoso.example.com"),
        new("Chloe", "Martin", "chloe.martin@fabrikam.example.com"),
        new("Daniel", "Ross", "daniel.ross@northwind.example.com"),
        new("Elena", "Petrova", "elena.petrova@contoso.example.com"),
        new("Frank", "Muller", "frank.muller@tailspin.example.com"),
        new("Grace", "Bennett", "grace.bennett@fabrikam.example.com"),
        new("Hassan", "Ali", "hassan.ali@tailspin.example.com")
    ];

    /// <summary>
    /// Inserts any seed customers that are not already present, matching on email
    /// (case-insensitively).
    ///
    /// This is idempotent: running it repeatedly never creates duplicates, and it
    /// never modifies or removes customers that are already in the database — so
    /// anything a student adds by hand survives the next startup.
    /// </summary>
    /// <returns>The number of customers actually inserted.</returns>
    public static async Task<int> SeedAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        var existingEmails = await db.Customers
            .Select(c => c.Email)
            .ToListAsync(cancellationToken);

        var alreadySeeded = new HashSet<string>(existingEmails, StringComparer.OrdinalIgnoreCase);

        var missing = new List<Customer>();
        foreach (var seed in Customers.Where(seed => !alreadySeeded.Contains(seed.Email)))
        {
            var request = new AddCustomerRequest
            {
                FirstName = seed.FirstName,
                LastName = seed.LastName,
                Email = seed.Email
            };

            // Validate the seed customer using the data annotations declared on the model,
            // so a typo in the seed list cannot put an invalid customer in the database.
            var validationResults = new List<ValidationResult>();
            var validationContext = new ValidationContext(request);
            if (!Validator.TryValidateObject(request, validationContext, validationResults, validateAllProperties: true))
            {
                var errors = validationResults
                    .SelectMany(r => r.MemberNames.Select(name => (name, r.ErrorMessage)))
                    .GroupBy(x => x.name)
                    .ToDictionary(
                        g => g.Key,
                        g => g.Select(x => x.ErrorMessage ?? "Invalid value").ToArray());

                throw new InvalidOperationException(
                    $"Seed customer '{seed.Email}' is invalid: " +
                    string.Join("; ", errors.Select(e => $"{e.Key}: {string.Join(", ", e.Value)}")));
            }

            var customer = new Customer
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email
            };

            missing.Add(customer);
        }

        if (missing.Count == 0)
        {
            return 0;
        }

        db.Customers.AddRange(missing);
        await db.SaveChangesAsync(cancellationToken);

        return missing.Count;
    }
}
