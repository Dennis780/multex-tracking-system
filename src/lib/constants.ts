export const AGENCY = {
  name: 'MULTEX TRACKING SYSTEM',
  legalName: 'MULTEX INVESTMENTS LTD Clearing & Forwarding Agency',
  tagline: 'Licensed Customs Clearing & Forwarding Agent',
  address: 'Rashid Khamis RD· P.O. Box 26728, Kampala, Uganda',
  contact: '+256 414 000 000 · operations@fuelclear.ug',
  uraLicence: 'URA C&F Licence No. CF/2026/0147',
}

export const LOCATIONS_OF_GOODS = [
  'Malaba Customs Yard',
  'Busia Border',
  'Jinja Storage Depot',
  'Kampala Bonded Warehouse',
  'Mutukula Border',
  'Elegu Border',
]

export const PRODUCTS = ['PMS (Petrol)', 'AGO (Diesel)', 'IK (Kerosene)', 'Jet A-1']

export const UGANDA_HUBS = [
  'Kampala', 'Jinja', 'Entebbe', 'Gulu', 'Lira', 'Mbarara', 'Mbale', 'Masaka', 'Fort Portal', 'Hoima',
  'Arua', 'Soroti', 'Kabale', 'Tororo', 'Mukono', 'Wakiso', 'Iganga', 'Bushenyi', 'Kasese', 'Moroto',
]

export const TRANSIT_HUBS = ['Kigali (Rwanda)', 'Juba (South Sudan)', 'Goma/Beni (DRC)']

export const DESTINATIONS = [...UGANDA_HUBS, ...TRANSIT_HUBS]

export const STATIONS = [...LOCATIONS_OF_GOODS, 'Head Office — Kampala']
