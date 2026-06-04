using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Domain.Enums
{
    public enum RentalStatus
    {
        Pending = 1,
        Approved = 2,
        Active = 3,
        Returned = 4,
        Rejected = 5,
        Cancelled = 6
    }
}
