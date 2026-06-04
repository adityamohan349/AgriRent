using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.RentalRequests.Commands
{
    public class ApproveRentalRequestCommand : IRequest<bool>
    {
        public Guid RentalRequestId { get; set; }
        public string OwnerNote { get; set; }
    }

    public class ApproveRentalRequestHandler
        : IRequestHandler<ApproveRentalRequestCommand, bool>
    {
        private readonly IUnitOfWork _unitOfWork;

        public ApproveRentalRequestHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(
    ApproveRentalRequestCommand request,
    CancellationToken cancellationToken)
        {
            var rentalRequest = await _unitOfWork.RentalRequests
                .GetByIdAsync(request.RentalRequestId);

            if (rentalRequest == null)
                throw new KeyNotFoundException("Rental request not found.");

            //  Check overlapping BEFORE approving
            var hasOverlap = await _unitOfWork.RentalRequests
                     .HasOverlappingRequestAsync(
                     rentalRequest.EquipmentId,
                     rentalRequest.RentalPeriod.StartDate,
                     rentalRequest.RentalPeriod.EndDate,
                     rentalRequest.Id);   // ← Exclude the request being approved

            if (hasOverlap)
                throw new InvalidOperationException(
                    "Cannot approve — equipment is already booked for these dates.");

            // Domain entity enforces valid transition
            rentalRequest.Approve(request.OwnerNote);

            // Mark equipment unavailable
            var equipment = await _unitOfWork.Equipments
                .GetByIdAsync(rentalRequest.EquipmentId);

            equipment.MarkAsUnavailable();

            _unitOfWork.RentalRequests.Update(rentalRequest);
            _unitOfWork.Equipments.Update(equipment);

            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}