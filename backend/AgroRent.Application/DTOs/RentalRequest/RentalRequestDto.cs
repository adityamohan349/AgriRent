using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Application.DTOs.RentalRequest
{
    public class RentalRequestDto
    {
        public Guid Id { get; set; }
        public Guid FarmerId { get; set; }
        public string FarmerName { get; set; }
        public Guid EquipmentId { get; set; }
        public string EquipmentName { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int TotalDays { get; set; }
        public decimal TotalPrice { get; set; }
        public string Status { get; set; }
        public string FarmerNote { get; set; }
        public string OwnerNote { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
