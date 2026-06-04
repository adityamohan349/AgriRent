using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Domain.Events
{
    public class RentalApprovedEvent : BaseDomainEvent
    {
        public Guid RentalRequestId { get; }
        public Guid FarmerId { get; }
        public Guid OwnerId { get; }

        public RentalApprovedEvent(Guid rentalRequestId,
                                   Guid farmerId, Guid ownerId)
        {
            RentalRequestId = rentalRequestId;
            FarmerId = farmerId;
            OwnerId = ownerId;
        }
    }
}
