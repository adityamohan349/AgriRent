using AgriRent.Application.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Application.Features.Equipment.Commands
{
    public class UpdateEquipmentAvailabilityCommand : IRequest<bool>
    {
        public Guid EquipmentId { get; set; }
        public bool IsAvailable { get; set; }
    }

    public class UpdateEquipmentAvailabilityHandler
        : IRequestHandler<UpdateEquipmentAvailabilityCommand, bool>
    {
        private readonly IUnitOfWork _unitOfWork;

        public UpdateEquipmentAvailabilityHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(
            UpdateEquipmentAvailabilityCommand request,
            CancellationToken cancellationToken)
        {
            var equipment = await _unitOfWork.Equipments
                .GetByIdAsync(request.EquipmentId);

            if (equipment == null)
                throw new KeyNotFoundException("Equipment not found.");

            if (request.IsAvailable)
                equipment.MarkAsAvailable();
            else
                equipment.MarkAsUnavailable();

            _unitOfWork.Equipments.Update(equipment);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
