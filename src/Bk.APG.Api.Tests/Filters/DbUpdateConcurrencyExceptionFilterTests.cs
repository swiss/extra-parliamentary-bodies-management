using Bk.APG.Api.Filters;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;

namespace Bk.APG.Api.Tests.Filters;

[TestFixture]
internal class DbUpdateConcurrencyExceptionFilterTests
{
    private DbUpdateConcurrencyExceptionFilter _filter = null!;

    [SetUp]
    public void SetUp()
    {
        _filter = new DbUpdateConcurrencyExceptionFilter();
    }

    [Test]
    public void OnException_WhenContextIsNull_ThrowsArgumentNullException()
    {
        Assert.That(() => _filter.OnException(null!), Throws.TypeOf<ArgumentNullException>());
    }

    [Test]
    public void OnException_WhenDbUpdateConcurrencyException_SetsConflictResultAndHandlesException()
    {
        var exceptionContext = CreateExceptionContext(new DbUpdateConcurrencyException("Concurrency conflict"));

        _filter.OnException(exceptionContext);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(exceptionContext.ExceptionHandled, Is.True);
            Assert.That(exceptionContext.Result, Is.InstanceOf<ConflictObjectResult>());
            Assert.That(((ConflictObjectResult)exceptionContext.Result!).StatusCode, Is.EqualTo(StatusCodes.Status409Conflict));
        }
    }

    [Test]
    public void OnException_WhenDifferentException_DoesNotHandleOrSetResult()
    {
        var exceptionContext = CreateExceptionContext(new InvalidOperationException("Other error"));

        _filter.OnException(exceptionContext);

        using (Assert.EnterMultipleScope())
        {
            Assert.That(exceptionContext.ExceptionHandled, Is.False);
            Assert.That(exceptionContext.Result, Is.Null);
        }
    }

    private static ExceptionContext CreateExceptionContext(Exception exception)
    {
        var httpContext = new DefaultHttpContext();
        var actionContext = new ActionContext(httpContext, new RouteData(), new ActionDescriptor());
        return new ExceptionContext(actionContext, [])
        {
            Exception = exception
        };
    }
}
