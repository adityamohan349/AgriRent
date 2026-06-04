using AgriRent.Application.Features.RentalRequests.Commands;
using AgriRent.Application.Features.RentalRequests.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriRent.API.Controllers
{
    [Authorize] // All rental endpoints require login
    public class RentalRequestController : BaseController
    {
        // POST api/rentalrequest
        // Farmer creates a rental request
        [HttpPost]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> Create(
            [FromBody] CreateRentalRequestCommand command)
        {
            var result = await Mediator.Send(command);
            return CreatedAtAction(nameof(Create), result);
        }

        // GET api/rentalrequest/farmer/{farmerId}
        // Farmer views their own requests
        [HttpGet("farmer/{farmerId}")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> GetByFarmer(Guid farmerId)
        {
            var result = await Mediator.Send(
                new GetFarmerRentalRequestsQuery
                {
                    FarmerId = farmerId
                });
            return Ok(result);
        }

        // GET api/rentalrequest/owner/{ownerId}
        // Owner views requests on their equipment
        [HttpGet("owner/{ownerId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetByOwner(Guid ownerId)
        {
            var result = await Mediator.Send(
                new GetOwnerRentalRequestsQuery
                {
                    OwnerId = ownerId
                });
            return Ok(result);
        }

        // PUT api/rentalrequest/{id}/approve
        // Owner approves a request
        [HttpPut("{id}/approve")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> Approve(
            Guid id, [FromBody] string ownerNote)
        {
            var result = await Mediator.Send(
                new ApproveRentalRequestCommand
                {
                    RentalRequestId = id,
                    OwnerNote = ownerNote
                });
            return Ok(result);
        }

        // PUT api/rentalrequest/{id}/reject
        // Owner rejects a request
        [HttpPut("{id}/reject")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> Reject(
            Guid id, [FromBody] string ownerNote)
        {
            var result = await Mediator.Send(
                new RejectRentalRequestCommand
                {
                    RentalRequestId = id,
                    OwnerNote = ownerNote
                });
            return Ok(result);
        }

        // PUT api/rentalrequest/{id}/cancel
        // Farmer cancels their own request
        [HttpPut("{id}/cancel")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> Cancel(Guid id)
        {
            var result = await Mediator.Send(
                new CancelRentalRequestCommand
                {
                    RentalRequestId = id
                });
            return Ok(result);
        }
        // PUT api/rentalrequest/{id}/active
        // Owner marks equipment as picked up
        [HttpPut("{id}/active")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> MarkAsActive(Guid id)
        {
            var result = await Mediator.Send(
                new MarkAsActiveCommand
                {
                    RentalRequestId = id
                });
            return Ok(result);
        }

        // PUT api/rentalrequest/{id}/returned
        // Owner marks equipment as returned
        [HttpPut("{id}/returned")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> MarkAsReturned(Guid id)
        {
            var result = await Mediator.Send(
                new MarkAsReturnedCommand
                {
                    RentalRequestId = id
                });
            return Ok(result);
        }
    }
}