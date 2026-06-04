using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Application.DTOs.Equipment
{
    public class EquipmentDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public string Category { get; set; }
        public decimal PricePerDay { get; set; }
        public bool IsAvailable { get; set; }
        public string ImageUrl { get; set; }
        public string OwnerName { get; set; }
        public Guid OwnerId { get; set; }

        // Location fields flattened — no nested object
        public string Village { get; set; }
        public string District { get; set; }
        public string State { get; set; }
        public string Pincode { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
