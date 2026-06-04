using AgriRent.Application.Features.Users.Commands;
using AgriRent.Application.Features.Users.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriRent.API.Controllers
{
    public class UsersController : BaseController
    {
        // GET api/users
        // Admin only — get all users
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? role)
        {
            var result = await Mediator.Send(
                new GetAllUsersQuery { Role = role });
            return Ok(result);
        }

        // GET api/users/unverified-owners
        // Admin only — get owners pending verification
        [HttpGet("unverified-owners")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetUnverifiedOwners()
        {
            var result = await Mediator.Send(
                new GetUnverifiedOwnersQuery());
            return Ok(result);
        }

        // PUT api/users/{id}/verify
        // Admin verifies an owner
        [HttpPut("{id}/verify")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> VerifyOwner(Guid id)
        {
            var result = await Mediator.Send(
                new VerifyOwnerCommand { OwnerId = id });
            return Ok(result);
        }
    }
}