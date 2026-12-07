using System.Net;
using System.Net.Http.Json;
using CustomerManagement.AcceptanceTests.Support;
using CustomerManagement.Api.Models;
using Microsoft.AspNetCore.Http;

namespace CustomerManagement.AcceptanceTests;

/// <summary>
/// Acceptance tests for POST /customers. Each test maps to one scenario in the
/// customer-api living spec (openspec/specs/customer-api/spec.md): its name
/// starts with the scenario ID and its TestCategory carries the ID, e.g. "API-2".
/// </summary>
[TestClass]
public sealed class CreateCustomerAcceptanceTests
{
    [TestMethod]
    [TestCategory("API-2")]
    [Description("Given the database holds no customers, when a client sends POST /customers with Ada Lovelace (ada@example.com), then the response is 201 Created with id 1 and the submitted details, and the Location header is /customers/1.")]
    public async Task API2_CreateCustomer_WithValidDetails_Returns201WithSubmittedDetailsAndGeneratedId()
    {
        // Given
        await using var factory = new CustomerApiFactory();
        using var client = factory.CreateClient();
        var request = new AddCustomerRequest
        {
            FirstName = "Ada",
            LastName = "Lovelace",
            Email = "ada@example.com"
        };

        // When
        var response = await client.PostAsJsonAsync("/customers", request);

        // Then
        Assert.AreEqual(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<Customer>();
        Assert.IsNotNull(created);
        Assert.AreEqual(request.FirstName, created.FirstName);
        Assert.AreEqual(request.LastName, created.LastName);
        Assert.AreEqual(request.Email, created.Email);
        Assert.AreEqual(1, created.Id);
        Assert.AreEqual("/customers/1", response.Headers.Location?.OriginalString);
    }

    [TestMethod]
    [TestCategory("API-3")]
    [Description("When a client sends POST /customers with an empty first name, then the response is 400 Bad Request with a validation problem titled \"One or more validation errors occurred.\" whose errors include \"The FirstName field is required.\"")]
    public async Task API3_CreateCustomer_WithMissingFirstName_Returns400()
    {
        // Given
        await using var factory = new CustomerApiFactory();
        using var client = factory.CreateClient();
        var request = new AddCustomerRequest
        {
            FirstName = "",
            LastName = "Lovelace",
            Email = "ada@example.com"
        };

        // When
        var response = await client.PostAsJsonAsync("/customers", request);

        // Then
        Assert.AreEqual(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>();
        Assert.IsNotNull(problem);
        Assert.AreEqual("One or more validation errors occurred.", problem.Title);
        Assert.IsTrue(problem.Errors.TryGetValue("FirstName", out var firstNameErrors));
        CollectionAssert.Contains(firstNameErrors, "The FirstName field is required.");
    }
}
