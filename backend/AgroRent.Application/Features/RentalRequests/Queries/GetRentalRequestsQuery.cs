using AgriRent.Application.DTOs.RentalRequest;
using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.RentalRequests.Queries
{
    // Get all requests by Farmer
    public class GetFarmerRentalRequestsQuery
        : IRequest<IEnumerable<RentalRequestDto>>
    {
        public Guid FarmerId { get; set; }
    }

    public class GetFarmerRentalRequestsHandler
        : IRequestHandler<GetFarmerRentalRequestsQuery,
            IEnumerable<RentalRequestDto>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public GetFarmerRentalRequestsHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<RentalRequestDto>> Handle(
            GetFarmerRentalRequestsQuery request,
            CancellationToken cancellationToken)
        {
            var requests = await _unitOfWork.RentalRequests
                .GetByFarmerIdAsync(request.FarmerId);

            return requests.Select(r => new RentalRequestDto
            {
                Id = r.Id,
                FarmerId = r.FarmerId,
                FarmerName = r.Farmer?.FullName,
                EquipmentId = r.EquipmentId,
                EquipmentName = r.Equipment?.Name,
                StartDate = r.RentalPeriod.StartDate,
                EndDate = r.RentalPeriod.EndDate,
                TotalDays = r.RentalPeriod.TotalDays,
                TotalPrice = r.TotalPrice,
                Status = r.Status.ToString(),
                FarmerNote = r.FarmerNote,
                OwnerNote = r.OwnerNote,
                CreatedAt = r.CreatedAt
            });
        }
    }

    // Get all requests for Owner
    public class GetOwnerRentalRequestsQuery
        : IRequest<IEnumerable<RentalRequestDto>>
    {
        public Guid OwnerId { get; set; }
    }

    public class GetOwnerRentalRequestsHandler
        : IRequestHandler<GetOwnerRentalRequestsQuery,
            IEnumerable<RentalRequestDto>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public GetOwnerRentalRequestsHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<RentalRequestDto>> Handle(
            GetOwnerRentalRequestsQuery request,
            CancellationToken cancellationToken)
        {
            var requests = await _unitOfWork.RentalRequests
                .GetByOwnerIdAsync(request.OwnerId);

            return requests.Select(r => new RentalRequestDto
            {
                Id = r.Id,
                FarmerId = r.FarmerId,
                FarmerName = r.Farmer?.FullName,
                EquipmentId = r.EquipmentId,
                EquipmentName = r.Equipment?.Name,
                StartDate = r.RentalPeriod.StartDate,
                EndDate = r.RentalPeriod.EndDate,
                TotalDays = r.RentalPeriod.TotalDays,
                TotalPrice = r.TotalPrice,
                Status = r.Status.ToString(),
                FarmerNote = r.FarmerNote,
                OwnerNote = r.OwnerNote,
                CreatedAt = r.CreatedAt
            });
        }
    }
}