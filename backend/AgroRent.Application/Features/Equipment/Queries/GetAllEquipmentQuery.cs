using AgriRent.Application.DTOs.Equipment;
using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.Equipment.Queries
{
    public class GetAllEquipmentQuery : IRequest<IEnumerable<EquipmentDto>>
    {
        // Optional filters
        public bool? IsAvailable { get; set; }
        public string? District { get; set; }
    }

    public class GetAllEquipmentHandler
        : IRequestHandler<GetAllEquipmentQuery, IEnumerable<EquipmentDto>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public GetAllEquipmentHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<EquipmentDto>> Handle(
                  GetAllEquipmentQuery request,
                  CancellationToken cancellationToken)
        {
            // Now loads Owner correctly
            var equipments = await _unitOfWork.Equipments
                .GetAllWithOwnerAsync();

            // Apply optional filters
            if (request.IsAvailable.HasValue)
                equipments = equipments
                    .Where(e => e.IsAvailable == request.IsAvailable.Value);

            if (!string.IsNullOrWhiteSpace(request.District))
                equipments = equipments
                    .Where(e => e.Location.District.ToLower()
                        .Contains(request.District.ToLower()));

            return equipments.Select(e => new EquipmentDto
            {
                Id = e.Id,
                Name = e.Name,
                Description = e.Description,
                Category = e.Category.ToString(),
                PricePerDay = e.PricePerDay,
                IsAvailable = e.IsAvailable,
                ImageUrl = e.ImageUrl,
                OwnerId = e.OwnerId,
                OwnerName = e.Owner?.FullName,  // ✅ Now populated
                Village = e.Location.Village,
                District = e.Location.District,
                State = e.Location.State,
                Pincode = e.Location.Pincode,
                CreatedAt = e.CreatedAt
            });
        }
    }
}
