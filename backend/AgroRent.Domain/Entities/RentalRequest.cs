using AgriRent.Domain.Common;
using AgriRent.Domain.Events;
using AgriRent.Domain.ValueObjects;
using AgriRent.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Domain.Entities
{
    public class RentalRequest : BaseEntity
    {
        public Guid FarmerId { get; private set; }
        public User Farmer { get; private set; }

        public Guid EquipmentId { get; private set; }
        public Equipment Equipment { get; private set; }

        public DateRange RentalPeriod { get; private set; }
        public decimal TotalPrice { get; private set; }
        public RentalStatus Status { get; private set; }
        public string? FarmerNote { get; private set; }
        public string? OwnerNote { get; private set; }

        private RentalRequest() { }

        public static RentalRequest Create(Guid farmerId, Guid equipmentId,
                                           DateRange rentalPeriod,
                                           decimal pricePerDay,
                                           string farmerNote = null)
        {
            var totalPrice = pricePerDay * rentalPeriod.TotalDays;

            var request = new RentalRequest
            {
                FarmerId = farmerId,
                EquipmentId = equipmentId,
                RentalPeriod = rentalPeriod,
                TotalPrice = totalPrice,
                Status = RentalStatus.Pending,
                FarmerNote = farmerNote
            };

            // Raise event — something important just happened
            request.RaiseDomainEvent(new RentalRequestedEvent(
                request.Id, farmerId, equipmentId));

            return request;
        }

        public void Approve(string ownerNote = null)
        {
            // Guard — only Pending requests can be approved
            if (Status != RentalStatus.Pending)
                throw new InvalidOperationException(
                    $"Cannot approve a request that is {Status}.");

            Status = RentalStatus.Approved;
            OwnerNote = ownerNote;
            SetUpdatedAt();

            RaiseDomainEvent(new RentalApprovedEvent(
                Id, FarmerId, Equipment?.OwnerId ?? Guid.Empty));
        }

        public void Reject(string ownerNote = null)
        {
            if (Status != RentalStatus.Pending)
                throw new InvalidOperationException(
                    $"Cannot reject a request that is {Status}.");

            Status = RentalStatus.Rejected;
            OwnerNote = ownerNote;
            SetUpdatedAt();
        }

        public void Cancel()
        {
            if (Status != RentalStatus.Pending && Status != RentalStatus.Approved)
                throw new InvalidOperationException(
                    $"Cannot cancel a request that is {Status}.");

            Status = RentalStatus.Cancelled;
            SetUpdatedAt();
        }

        public void MarkAsActive()
        {
            if (Status != RentalStatus.Approved)
                throw new InvalidOperationException(
                    "Only approved requests can be marked active.");

            Status = RentalStatus.Active;
            SetUpdatedAt();
        }

        public void MarkAsReturned()
        {
            if (Status != RentalStatus.Active)
                throw new InvalidOperationException(
                    "Only active rentals can be marked as returned.");

            Status = RentalStatus.Returned;
            SetUpdatedAt();

            RaiseDomainEvent(new RentalReturnedEvent(Id, FarmerId, EquipmentId));
        }
    }
}
