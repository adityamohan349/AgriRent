using AgriRent.Application.DTOs.Equipment;
using AgriRent.Application.Interfaces;
using AgriRent.Domain.Enums;
using MediatR;

namespace AgriRent.Application.Features.Equipment.Commands
{
    // IRequest<EquipmentDto> means this command returns an EquipmentDto
    public class CreateEquipmentCommand : IRequest<EquipmentDto>
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public EquipmentCategory Category { get; set; }
        public decimal PricePerDay { get; set; }
        public string ImageUrl { get; set; }
        public Guid OwnerId { get; set; }

        // Location
        public string Village { get; set; }
        public string District { get; set; }
        public string State { get; set; }
        public string Pincode { get; set; }
    }

    public class CreateEquipmentHandler
        : IRequestHandler<CreateEquipmentCommand, EquipmentDto>
    {
        private readonly IUnitOfWork _unitOfWork;

        public CreateEquipmentHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<EquipmentDto> Handle(
            CreateEquipmentCommand request,
            CancellationToken cancellationToken)
        {

            // ✅ Check owner exists and is verified
            var owner = await _unitOfWork.Users
                .GetByIdAsync(request.OwnerId);

            if (owner == null)
                throw new KeyNotFoundException("Owner not found.");

            if (!owner.IsVerified)
                throw new InvalidOperationException(
                    "Your account is not verified yet. " +
                    "Please wait for admin verification " +
                    "before listing equipment.");

            // 1. Create Location value object
            var location = Domain.ValueObjects.Location.Create(
                request.Village,
                request.District,
                request.State,
                request.Pincode);

            // 2. Create Equipment domain entity
            var equipment = Domain.Entities.Equipment.Create(
                request.Name,
                request.Description,
                request.Category,
                request.PricePerDay,
                location,
                request.OwnerId,
                request.ImageUrl);

            // 3. Save to database
            await _unitOfWork.Equipments.AddAsync(equipment);
            await _unitOfWork.SaveChangesAsync();

            // 4. Return DTO
            return new EquipmentDto
            {
                Id = equipment.Id,
                Name = equipment.Name,
                Description = equipment.Description,
                Category = equipment.Category.ToString(),
                PricePerDay = equipment.PricePerDay,
                IsAvailable = equipment.IsAvailable,
                ImageUrl = equipment.ImageUrl,
                OwnerId = equipment.OwnerId,
                Village = equipment.Location.Village,
                District = equipment.Location.District,
                State = equipment.Location.State,
                Pincode = equipment.Location.Pincode,
                CreatedAt = equipment.CreatedAt
            };
        }
    }
}