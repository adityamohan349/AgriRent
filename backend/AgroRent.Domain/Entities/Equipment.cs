using AgriRent.Domain.Common;
using AgriRent.Domain.ValueObjects;
using AgriRent.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Domain.Entities
{
    public class Equipment : BaseEntity
    {
        public string Name { get; private set; }
        public string Description { get; private set; }
        public EquipmentCategory Category { get; private set; }
        public decimal PricePerDay { get; private set; }
        public bool IsAvailable { get; private set; }
        public string ImageUrl { get; private set; }

        // Value Object — embedded in this entity
        public Location Location { get; private set; }

        // Foreign key — which owner listed this
        public Guid OwnerId { get; private set; }
        public User Owner { get; private set; }

        // Navigation — all rental requests for this equipment
        private readonly List<RentalRequest> _rentalRequests = new();
        public IReadOnlyCollection<RentalRequest> RentalRequests =>
                                            _rentalRequests.AsReadOnly();

        private Equipment() { }

        public static Equipment Create(string name, string description,
                                       EquipmentCategory category, decimal pricePerDay,
                                       Location location, Guid ownerId,
                                       string imageUrl = null)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new ArgumentException("Equipment name is required.");

            if (pricePerDay <= 0)
                throw new ArgumentException("Price per day must be greater than zero.");

            return new Equipment
            {
                Name = name,
                Description = description,
                Category = category,
                PricePerDay = pricePerDay,
                Location = location,
                OwnerId = ownerId,
                ImageUrl = imageUrl,
                IsAvailable = true   // Available by default when listed
            };
        }

        public void UpdateDetails(string name, string description,
                                  decimal pricePerDay, string imageUrl)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new ArgumentException("Equipment name is required.");

            if (pricePerDay <= 0)
                throw new ArgumentException("Price must be greater than zero.");

            Name = name;
            Description = description;
            PricePerDay = pricePerDay;
            ImageUrl = imageUrl;
            SetUpdatedAt();
        }

        public void MarkAsUnavailable()
        {
            IsAvailable = false;
            SetUpdatedAt();
        }

        public void MarkAsAvailable()
        {
            IsAvailable = true;
            SetUpdatedAt();
        }
    }
}
