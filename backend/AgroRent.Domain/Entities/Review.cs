using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using AgriRent.Domain.Common;
using AgriRent.Domain.Enums;

namespace AgriRent.Domain.Entities
{
    public class Review : BaseEntity
    {
        public Guid RentalRequestId { get; private set; }
        public RentalRequest RentalRequest { get; private set; }

        public Guid ReviewerId { get; private set; }  // Who wrote the review
        public User Reviewer { get; private set; }

        public int Rating { get; private set; }       // 1 to 5
        public string Comment { get; private set; }

        private Review() { }

        public static Review Create(Guid rentalRequestId, Guid reviewerId,
                                    int rating, string comment,
                                    RentalRequest rentalRequest)
        {
            // Business rule — can only review a completed rental
            if (rentalRequest.Status != Enums.RentalStatus.Returned)
                throw new InvalidOperationException(
                    "You can only review a completed rental.");

            if (rating < 1 || rating > 5)
                throw new ArgumentException("Rating must be between 1 and 5.");

            if (string.IsNullOrWhiteSpace(comment))
                throw new ArgumentException("Comment is required.");

            return new Review
            {
                RentalRequestId = rentalRequestId,
                ReviewerId = reviewerId,
                Rating = rating,
                Comment = comment
            };
        }
    }
}
