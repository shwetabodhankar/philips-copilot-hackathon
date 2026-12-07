using System.Net;
using System.Net.Http.Json;
using CustomerManagement.Api.Data;
using CustomerManagement.Api.Models;
using Microsoft.Extensions.DependencyInjection;

namespace CustomerManagement.UnitTests;

[TestClass]
public class GetCustomerTests
{
    [TestMethod]
    [TestCategory("API-9")]
    public async Task API9_GetCustomer_ReturnsRequestedCustomersCurrentStoredRecord()
    {
        await using var factory = new CustomerApiFactory();
        using var client = factory.CreateClient();

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var grace = new Customer
            {
                Id = 2,
                FirstName = "Grace",
                LastName = "Hopper",
                Email = "grace.old@example.com"
            };
            db.Customers.AddRange(
                new Customer
                {
                    Id = 1,
                    FirstName = "Ada",
                    LastName = "Lovelace",
                    Email = "ada@example.com"
                },
                grace);
            await db.SaveChangesAsync();

            grace.Email = "grace@example.com";
            await db.SaveChangesAsync();
        }

        using var response = await client.GetAsync("/customers/2");

        Assert.AreEqual(HttpStatusCode.OK, response.StatusCode);
        var customer = await response.Content.ReadFromJsonAsync<Customer>();
        Assert.IsNotNull(customer);
        Assert.AreEqual(2, customer.Id);
        Assert.AreEqual("Grace", customer.FirstName);
        Assert.AreEqual("Hopper", customer.LastName);
        Assert.AreEqual("grace@example.com", customer.Email);
    }

    [TestMethod]
    [TestCategory("API-10")]
    public async Task API10_GetCustomer_WithMissingCustomer_ReturnsNotFoundWithoutCustomerRecord()
    {
        await using var factory = new CustomerApiFactory();
        using var client = factory.CreateClient();

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Customers.Add(new Customer
            {
                Id = 1,
                FirstName = "Ada",
                LastName = "Lovelace",
                Email = "ada@example.com"
            });
            await db.SaveChangesAsync();
        }

        using var response = await client.GetAsync("/customers/999");

        Assert.AreEqual(HttpStatusCode.NotFound, response.StatusCode);
        Assert.DoesNotContain("\"firstName\"", await response.Content.ReadAsStringAsync());
    }

    [TestMethod]
    [TestCategory("API-11")]
    [DataRow(1)]
    [DataRow(int.MaxValue)]
    public async Task API11_GetCustomer_WithValidBoundaryIdInEmptyDatabase_ReturnsNotFound(int id)
    {
        await using var factory = new CustomerApiFactory();
        using var client = factory.CreateClient();

        using var response = await client.GetAsync($"/customers/{id}");

        Assert.AreEqual(HttpStatusCode.NotFound, response.StatusCode);
        Assert.DoesNotContain("\"firstName\"", await response.Content.ReadAsStringAsync());
    }

    [TestMethod]
    [TestCategory("API-12")]
    [DataRow("abc")]
    [DataRow("1.5")]
    public async Task API12_GetCustomer_WithMalformedId_ReturnsBadRequestWithoutCustomerRecord(string id)
    {
        await using var factory = new CustomerApiFactory();
        using var client = factory.CreateClient();
        using var created = await client.PostAsJsonAsync("/customers", new AddCustomerRequest
        {
            FirstName = "Ada",
            LastName = "Lovelace",
            Email = "ada@example.com"
        });
        Assert.AreEqual(HttpStatusCode.Created, created.StatusCode);

        using var response = await client.GetAsync($"/customers/{id}");

        Assert.AreEqual(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.DoesNotContain("\"firstName\"", await response.Content.ReadAsStringAsync());
    }

    [TestMethod]
    [TestCategory("API-13")]
    [DataRow("0")]
    [DataRow("-1")]
    [DataRow("2147483648")]
    public async Task API13_GetCustomer_WithOutOfRangeId_ReturnsBadRequestWithoutCustomerRecord(string id)
    {
        await using var factory = new CustomerApiFactory();
        using var client = factory.CreateClient();
        using var created = await client.PostAsJsonAsync("/customers", new AddCustomerRequest
        {
            FirstName = "Ada",
            LastName = "Lovelace",
            Email = "ada@example.com"
        });
        Assert.AreEqual(HttpStatusCode.Created, created.StatusCode);

        using var response = await client.GetAsync($"/customers/{id}");

        Assert.AreEqual(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.DoesNotContain("\"firstName\"", await response.Content.ReadAsStringAsync());
    }
}
