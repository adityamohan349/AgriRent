using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Application.DTOs.Equipment;
using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.Equipment.Queries
{
    public class GetEquipmentByIdQuery : IRequest<EquipmentDto>
    {
        public Guid Id { get; set; }
    }

    public class GetEquipmentByIdHandler
        : IRequestHandler<GetEquipmentByIdQuery, EquipmentDto>
    {
        private readonly IUnitOfWork _unitOfWork;

        public GetEquipmentByIdHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<EquipmentDto> Handle(
            GetEquipmentByIdQuery request,
            CancellationToken cancellationToken)
        {
            var equipment = await _unitOfWork.Equipments
                .GetWithRentalRequestsAsync(request.Id);

            if (equipment == null)
                throw new KeyNotFoundException("Equipment not found.");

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
                OwnerName = equipment.Owner?.FullName,
                Village = equipment.Location.Village,
                District = equipment.Location.District,
                State = equipment.Location.State,
                Pincode = equipment.Location.Pincode,
                CreatedAt = equipment.CreatedAt
            };
        }
    }
}
