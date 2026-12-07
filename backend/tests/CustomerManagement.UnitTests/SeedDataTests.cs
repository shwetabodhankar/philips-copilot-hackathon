using System.Net;
using System.Net.Http.Json;
using CustomerManagement.Api.Data;
using CustomerManagement.Api.Models;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace CustomerManagement.UnitTests;

[TestClass]
public class SeedDataTests
{
    [TestMethod]
    public async Task SeedAsync_OnEmptyDatabase_InsertsEverySeedCustomer()
    {
        await using var db = await CreateDatabaseAsync();

        var inserted = await SeedData.SeedAsync(db);

        Assert.AreEqual(SeedData.Customers.Count, inserted);

        var stored = await db.Customers.OrderBy(c => c.Id).ToListAsync();
        CollectionAssert.AreEqual(
            SeedData.Customers.Select(c => c.Email).ToList(),
            stored.Select(c => c.Email).ToList());
    }

    [TestMethod]
    public async Task SeedAsync_RunTwice_DoesNotCreateDuplicates()
    {
        await using var db = await CreateDatabaseAsync();

        await SeedData.SeedAsync(db);
        var insertedOnSecondRun = await SeedData.SeedAsync(db);

        Assert.AreEqual(0, insertedOnSecondRun);
        Assert.AreEqual(SeedData.Customers.Count, await db.Customers.CountAsync());
    }

    [TestMethod]
    public async Task SeedAsync_PreservesCustomersThatWereAlreadyThere()
    {
        await using var db = await CreateDatabaseAsync();
        db.Customers.Add(new Customer
        {
            FirstName = "Ada",
            LastName = "Lovelace",
            Email = "ada@example.com"
        });
        await db.SaveChangesAsync();

        await SeedData.SeedAsync(db);

        Assert.AreEqual(SeedData.Customers.Count + 1, await db.Customers.CountAsync());
        Assert.ContainsSingle(await db.Customers.Where(c => c.Email == "ada@example.com").ToListAsync());
    }

    [TestMethod]
    public async Task SeedAsync_SkipsSeedCustomersThatAlreadyExist_IgnoringEmailCase()
    {
        await using var db = await CreateDatabaseAsync();
        var first = SeedData.Customers[0];
        db.Customers.Add(new Customer
        {
            FirstName = first.FirstName,
            LastName = first.LastName,
            Email = first.Email.ToUpperInvariant()
        });
        await db.SaveChangesAsync();

        var inserted = await SeedData.SeedAsync(db);

        Assert.AreEqual(SeedData.Customers.Count - 1, inserted);
        Assert.AreEqual(SeedData.Customers.Count, await db.Customers.CountAsync());
    }

    [TestMethod]
    public void SeedCustomers_HaveUniqueEmails()
    {
        // Email is the natural key used for the idempotency check, so duplicates
        // in the seed list would silently drop a customer.
        var distinct = SeedData.Customers
            .Select(c => c.Email)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Count();

        Assert.AreEqual(SeedData.Customers.Count, distinct);
    }

    [TestMethod]
    public async Task GetCustomers_WithSeedingEnabled_ReturnsTheSeedCustomers()
    {
        await using var factory = new CustomerApiFactory(seedData: true);
        var client = factory.CreateClient();

        var response = await client.GetAsync("/customers");

        Assert.AreEqual(HttpStatusCode.OK, response.StatusCode);
        var customers = await response.Content.ReadFromJsonAsync<List<Customer>>();
        Assert.IsNotNull(customers);
        CollectionAssert.AreEqual(
            SeedData.Customers.Select(c => c.Email).ToList(),
            customers.Select(c => c.Email).ToList());
    }

    private static async Task<AppDbContext> CreateDatabaseAsync()
    {
        var connection = new SqliteConnection("DataSource=:memory:");
        await connection.OpenAsync();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .Options;

        var db = new AppDbContext(options);
        await db.Database.EnsureCreatedAsync();
        return db;
    }
}
