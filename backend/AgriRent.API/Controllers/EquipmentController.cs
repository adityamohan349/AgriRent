using AgriRent.Application.DTOs.Equipment;
using AgriRent.Application.DTOs.Equipment;
using AgriRent.Application.Features.Equipment.Commands;
using AgriRent.Application.Features.Equipment.Queries;
using AgriRent.Application.Interfaces;
using AgriRent.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriRent.API.Controllers
{
    public class EquipmentController : BaseController
    {
        private readonly IUnitOfWork _unitOfWork;
        public EquipmentController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }
        // GET api/equipment
        // Public — farmers and guests can browse
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAll(
            [FromQuery] bool? isAvailable,
            [FromQuery] string? district)
        {
            var result = await Mediator.Send(
                new GetAllEquipmentQuery
                {
                    IsAvailable = isAvailable,
                    District = district
                });
            return Ok(result);
        }

        // GET api/equipment/{id}
        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetById(Guid id)
        {
            var result = await Mediator.Send(
                new GetEquipmentByIdQuery { Id = id });
            return Ok(result);
        }

        // POST api/equipment
        // Only verified Owners can list equipment
        [HttpPost]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> Create(
            [FromBody] CreateEquipmentCommand command)
        {
            var result = await Mediator.Send(command);
            return CreatedAtAction(nameof(GetById),
                new { id = result.Id }, result);
        }

        // PUT api/equipment/{id}/availability
        // Only Owner can change availability
        [HttpPut("{id}/availability")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> UpdateAvailability(
            Guid id, [FromBody] bool isAvailable)
        {
            var result = await Mediator.Send(
                new UpdateEquipmentAvailabilityCommand
                {
                    EquipmentId = id,
                    IsAvailable = isAvailable
                });
            return Ok(result);
        }

        // GET api/equipment/owner/{ownerId}
        [HttpGet("owner/{ownerId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetByOwner(Guid ownerId)
        {
            var equipments = await _unitOfWork.Equipments
                .GetByOwnerIdAsync(ownerId);

            var result = equipments.Select(e => new EquipmentDto
            {
                Id = e.Id,
                Name = e.Name,
                Description = e.Description,
                Category = e.Category.ToString(),
                PricePerDay = e.PricePerDay,
                IsAvailable = e.IsAvailable,
                ImageUrl = e.ImageUrl,
                OwnerId = e.OwnerId,
                OwnerName = e.Owner?.FullName,
                Village = e.Location.Village,
                District = e.Location.District,
                State = e.Location.State,
                Pincode = e.Location.Pincode,
                CreatedAt = e.CreatedAt
            });

            return Ok(result);
        }
    }
}