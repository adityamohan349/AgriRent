using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Domain.Events
{
    public class RentalReturnedEvent : BaseDomainEvent
    {
        public Guid RentalRequestId { get; }
        public Guid FarmerId { get; }
        public Guid EquipmentId { get; }

        public RentalReturnedEvent(Guid rentalRequestId,
                                   Guid farmerId, Guid equipmentId)
        {
            RentalRequestId = rentalRequestId;
            FarmerId = farmerId;
            EquipmentId = equipmentId;
        }
    }
}
