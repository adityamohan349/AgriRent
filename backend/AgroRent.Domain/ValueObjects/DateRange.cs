using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Domain.ValueObjects
{
    public class DateRange
    {
        public DateTime StartDate { get; private set; }
        public DateTime EndDate { get; private set; }

        // How many days between start and end
        public int TotalDays => (EndDate - StartDate).Days;

        // Private constructor — only we control how it's created
        private DateRange() { }

        public static DateRange Create(DateTime startDate, DateTime endDate)
        {
            if (startDate >= endDate)
                throw new ArgumentException("Start date must be before end date.");

            if (startDate < DateTime.UtcNow.Date)
                throw new ArgumentException("Start date cannot be in the past.");

            return new DateRange { StartDate = startDate, EndDate = endDate };
        }

        // Check if this date range overlaps with another
        public bool OverlapsWith(DateRange other)
        {
            return StartDate < other.EndDate && EndDate > other.StartDate;
        }
    }
}
