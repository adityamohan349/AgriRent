using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.RentalRequests.Commands
{
    public class MarkAsReturnedCommand : IRequest<bool>
    {
        public Guid RentalRequestId { get; set; }
    }

    public class MarkAsReturnedHandler
        : IRequestHandler<MarkAsReturnedCommand, bool>
    {
        private readonly IUnitOfWork _unitOfWork;

        public MarkAsReturnedHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(
            MarkAsReturnedCommand request,
            CancellationToken cancellationToken)
        {
            var rentalRequest = await _unitOfWork.RentalRequests
                .GetByIdAsync(request.RentalRequestId);

            if (rentalRequest == null)
                throw new KeyNotFoundException(
                    "Rental request not found.");

            // Domain enforces — only Active can be Returned
            rentalRequest.MarkAsReturned();

            // Mark equipment available again
            var equipment = await _unitOfWork.Equipments
                .GetByIdAsync(rentalRequest.EquipmentId);

            if (equipment != null)
            {
                equipment.MarkAsAvailable();
                _unitOfWork.Equipments.Update(equipment);
            }

            _unitOfWork.RentalRequests.Update(rentalRequest);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}