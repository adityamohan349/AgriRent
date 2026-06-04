using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AgriRent.Domain.ValueObjects
{
    public class Location
    {
        public string Village { get; private set; }
        public string District { get; private set; }
        public string State { get; private set; }
        public string Pincode { get; private set; }

        private Location() { }

        public static Location Create(string village, string district,
                                      string state, string pincode)
        {
            if (string.IsNullOrWhiteSpace(district))
                throw new ArgumentException("District is required.");

            if (string.IsNullOrWhiteSpace(state))
                throw new ArgumentException("State is required.");

            if (string.IsNullOrWhiteSpace(pincode) || pincode.Length != 6)
                throw new ArgumentException("Valid 6-digit pincode is required.");

            return new Location
            {
                Village = village,
                District = district,
                State = state,
                Pincode = pincode
            };
        }

        // Human readable address
        public string FullAddress => $"{Village}, {District}, {State} - {Pincode}";
    }
}
