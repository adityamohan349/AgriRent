using AgriRent.Application.DTOs.Auth;
using AgriRent.Application.Features.Auth.Commands;
using AgriRent.Application.Features.Users.Commands;
using Microsoft.AspNetCore.Mvc;

namespace AgriRent.API.Controllers
{
    public class AuthController : BaseController
    {
        // POST api/auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] RegisterUserCommand command)
        {
            var result = await Mediator.Send(command);
            return CreatedAtAction(nameof(Register), result);
        }

        // POST api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] LoginCommand command)
        {
            var result = await Mediator.Send(command);
            return Ok(result);
        }
    }
}