using System.Net;
using System.Net.Http.Json;
using CustomerManagement.Api.Data;
using CustomerManagement.Api.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace CustomerManagement.UnitTests;

[TestClass]
public class AddCustomerTests
{
    [TestMethod]
    public async Task PostCustomers_WithValidRequest_CreatesCustomerAndReturnsId()
    {
        // Arrange: start the real API in memory, but swap the SQLite database
        // for a throwaway in-memory one so the test never touches customers.db.
        await using var factory = new CustomerApiFactory();
        var client = factory.CreateClient();

        var request = new AddCustomerRequest
        {
            FirstName = "Ada",
            LastName = "Lovelace",
            Email = "ada@example.com"
        };

        // Act
        var response = await client.PostAsJsonAsync("/customers", request);

        // Assert
        Assert.AreEqual(HttpStatusCode.Created, response.StatusCode);

        var created = await response.Content.ReadFromJsonAsync<Customer>();
        Assert.IsNotNull(created);
        Assert.IsGreaterThan(0, created.Id);
        Assert.AreEqual("Ada", created.FirstName);
        Assert.AreEqual("Lovelace", created.LastName);
        Assert.AreEqual("ada@example.com", created.Email);
    }

    [TestMethod]
    [DataRow("")]
    [DataRow((string?)null)]
    public async Task PostCustomers_WithMissingEmail_ReturnsBadRequest(string? email)
    {
        await using var factory = new CustomerApiFactory();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/customers", new
        {
            firstName = "Ada",
            lastName = "Lovelace",
            email
        });

        Assert.AreEqual(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [TestMethod]
    public async Task PostCustomers_WithEmailLongerThan150Characters_ReturnsBadRequest()
    {
        await using var factory = new CustomerApiFactory();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/customers", new AddCustomerRequest
        {
            FirstName = "Ada",
            LastName = "Lovelace",
            Email = $"{new string('a', 60)}@{new string('b', 60)}.{new string('c', 30)}"
        });

        Assert.AreEqual(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains(
            "maximum length of '150'",
            await response.Content.ReadAsStringAsync());
    }
}

// Boots the API for testing and replaces the SQLite file database with an
// in-memory SQLite connection that lives only for the duration of the test.
internal sealed class CustomerApiFactory : WebApplicationFactory<Program>
{
    private readonly SqliteConnection connection = new("DataSource=:memory:");
    private readonly bool seedData;

    // Seeding is off by default so each test starts from a known-empty database.
    // Tests that specifically exercise seeding opt in.
    public CustomerApiFactory(bool seedData = false) => this.seedData = seedData;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Program.cs applies migrations and enables Swagger only in Development.
        builder.UseEnvironment("Development");

        connection.Open();

        // Added last, so it overrides appsettings.Development.json.
        builder.ConfigureAppConfiguration(config => config.AddInMemoryCollection(
            new Dictionary<string, string?>
            {
                ["SeedData:Enabled"] = seedData ? "true" : "false"
            }));

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<AppDbContext>>();
            services.AddDbContext<AppDbContext>(options => options.UseSqlite(connection));
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
        {
            connection.Dispose();
        }
    }
}
