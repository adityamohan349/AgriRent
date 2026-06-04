using AgriRent.Application.DTOs.RentalRequest;
using AgriRent.Application.Interfaces;
using AgriRent.Domain.ValueObjects;
using MediatR;

namespace AgriRent.Application.Features.RentalRequests.Commands
{
    public class CreateRentalRequestCommand : IRequest<RentalRequestDto>
    {
        public Guid FarmerId { get; set; }
        public Guid EquipmentId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string FarmerNote { get; set; }
    }

    public class CreateRentalRequestHandler
        : IRequestHandler<CreateRentalRequestCommand, RentalRequestDto>
    {
        private readonly IUnitOfWork _unitOfWork;

        public CreateRentalRequestHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<RentalRequestDto> Handle(
            CreateRentalRequestCommand request,
            CancellationToken cancellationToken)
        {
            // 1. Check equipment exists and is available
            var equipment = await _unitOfWork.Equipments
                .GetByIdAsync(request.EquipmentId);

            if (equipment == null)
                throw new KeyNotFoundException("Equipment not found.");

            if (!equipment.IsAvailable)
                throw new InvalidOperationException(
                    "Equipment is not available.");

            // 2. ✅ NEW — Check if same farmer already has an active/pending
            //    request for this equipment on overlapping dates
            var farmerExistingRequests = await _unitOfWork.RentalRequests
                .GetByFarmerIdAsync(request.FarmerId);

            var conflictingRequest = farmerExistingRequests.FirstOrDefault(r =>
                r.EquipmentId == request.EquipmentId &&
                (r.Status == Domain.Enums.RentalStatus.Pending ||
                 r.Status == Domain.Enums.RentalStatus.Approved ||
                 r.Status == Domain.Enums.RentalStatus.Active) &&
                r.RentalPeriod.StartDate < request.EndDate &&
                r.RentalPeriod.EndDate > request.StartDate);

            if (conflictingRequest != null)
                throw new InvalidOperationException(
                    $"You already have an existing request for this equipment " +
                    $"from {conflictingRequest.RentalPeriod.StartDate:dd MMM yyyy} " +
                    $"to {conflictingRequest.RentalPeriod.EndDate:dd MMM yyyy}. " +
                    $"Please send a new request after " +
                    $"{conflictingRequest.RentalPeriod.EndDate:dd MMM yyyy}.");

            // 3. Check no overlapping bookings
            var hasOverlap = await _unitOfWork.RentalRequests
                .HasOverlappingRequestAsync(
                    request.EquipmentId,
                    request.StartDate,
                    request.EndDate);

            if (hasOverlap)
                throw new InvalidOperationException(
                    "Equipment is already booked for these dates.");

            // 4. Create DateRange value object
            var dateRange = DateRange.Create(
                request.StartDate,
                request.EndDate);

            // 5. Create RentalRequest domain entity
            var rentalRequest = Domain.Entities.RentalRequest.Create(
                request.FarmerId,
                request.EquipmentId,
                dateRange,
                equipment.PricePerDay,
                request.FarmerNote);

            // 6. Save to database
            await _unitOfWork.RentalRequests.AddAsync(rentalRequest);
            await _unitOfWork.SaveChangesAsync();

            // 7. Return DTO
            return new RentalRequestDto
            {
                Id = rentalRequest.Id,
                FarmerId = rentalRequest.FarmerId,
                EquipmentId = rentalRequest.EquipmentId,
                EquipmentName = equipment.Name,
                StartDate = rentalRequest.RentalPeriod.StartDate,
                EndDate = rentalRequest.RentalPeriod.EndDate,
                TotalDays = rentalRequest.RentalPeriod.TotalDays,
                TotalPrice = rentalRequest.TotalPrice,
                Status = rentalRequest.Status.ToString(),
                FarmerNote = rentalRequest.FarmerNote,
                CreatedAt = rentalRequest.CreatedAt
            };
        }
    }
}