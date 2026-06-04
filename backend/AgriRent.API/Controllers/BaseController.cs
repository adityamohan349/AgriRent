using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace AgriRent.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public abstract class BaseController : ControllerBase
    {
        private ISender _mediator;

        // Lazy — only resolved when first used
        protected ISender Mediator =>
            _mediator ??= HttpContext.RequestServices
                .GetRequiredService<ISender>();
    }
}