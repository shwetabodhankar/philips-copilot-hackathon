using System.Net;
using System.Net.Http.Json;
using CustomerManagement.Api.Models;

namespace CustomerManagement.UnitTests;

[TestClass]
public class GetCustomersTests
{
    [TestMethod]
    public async Task GetCustomers_WithNoCustomers_ReturnsEmptyList()
    {
        await using var factory = new CustomerApiFactory();
        var client = factory.CreateClient();

        var response = await client.GetAsync("/customers");

        Assert.AreEqual(HttpStatusCode.OK, response.StatusCode);
        var customers = await response.Content.ReadFromJsonAsync<List<Customer>>();
        Assert.IsNotNull(customers);
        Assert.IsEmpty(customers);
    }

    [TestMethod]
    public async Task GetCustomers_AfterCreatingCustomers_ReturnsThemInIdOrder()
    {
        await using var factory = new CustomerApiFactory();
        var client = factory.CreateClient();

        await client.PostAsJsonAsync("/customers", new AddCustomerRequest
        {
            FirstName = "Ada",
            LastName = "Lovelace",
            Email = "ada@example.com"
        });
        await client.PostAsJsonAsync("/customers", new AddCustomerRequest
        {
            FirstName = "Grace",
            LastName = "Hopper",
            Email = "grace@example.com"
        });

        var response = await client.GetAsync("/customers");

        Assert.AreEqual(HttpStatusCode.OK, response.StatusCode);
        var customers = await response.Content.ReadFromJsonAsync<List<Customer>>();
        Assert.IsNotNull(customers);
        Assert.HasCount(2, customers);
        Assert.AreEqual("Ada", customers[0].FirstName);
        Assert.AreEqual("Grace", customers[1].FirstName);
        Assert.IsLessThan(customers[1].Id, customers[0].Id);
    }
}
