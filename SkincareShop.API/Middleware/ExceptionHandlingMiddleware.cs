using System.Net;
using System.Text.Json;

namespace SkincareShop.API.Middleware;

public class ExceptionHandlingMiddleware(
    RequestDelegate next,
    ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
                await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await WriteErrorResponseAsync(context, ex);
        }
    }

    private static async Task WriteErrorResponseAsync(HttpContext context, Exception ex)
    {
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

        var response = new
        {
            status = 500,
            message = "An unexpected error occurred.",
            detail = context.RequestServices
                .GetRequiredService<IWebHostEnvironment>()
                .IsDevelopment() ? ex.Message : null
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(response));
    }
}