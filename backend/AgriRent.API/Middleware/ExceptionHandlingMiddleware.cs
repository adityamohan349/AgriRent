using System.Net;
using System.Text.Json;

namespace AgriRent.API.Middleware
{
    public class ExceptionHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionHandlingMiddleware> _logger;

        public ExceptionHandlingMiddleware(
            RequestDelegate next,
            ILogger<ExceptionHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unhandled exception occurred.");
                await HandleExceptionAsync(context, ex);
            }
        }

        private static async Task HandleExceptionAsync(
            HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";

            // Map exception types to HTTP status codes
            var (statusCode, message) = exception switch
            {
                KeyNotFoundException =>
                    (HttpStatusCode.NotFound, exception.Message),

                InvalidOperationException =>
                    (HttpStatusCode.BadRequest, exception.Message),

                UnauthorizedAccessException =>
                    (HttpStatusCode.Unauthorized, exception.Message),

                ArgumentException =>
                    (HttpStatusCode.BadRequest, exception.Message),

                _ => (HttpStatusCode.InternalServerError,
                       $"{exception.Message} | {exception.InnerException?.Message}")
            };

            context.Response.StatusCode = (int)statusCode;

            var response = new
            {
                status = (int)statusCode,
                error = message,
                timestamp = DateTime.UtcNow
            };

            await context.Response.WriteAsync(
                JsonSerializer.Serialize(response));
        }
    }
}