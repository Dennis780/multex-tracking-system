/**
 * STUB DATA — Milestone 1 only.
 * Every screen reads from this module through `data/store.tsx`.
 * A later milestone swaps the store for real persistence (see PLAN.md); keep fixtures here only.
 */
import type { Client, Compartment, FuelRecord, UserProfile } from '../lib/types'

export const fixtureClients: Client[] = [
  { id: 'c-nile', name: 'Nile Basin Energy Ltd', tin: '1000234871', contact_person: 'Moses Kato', phone: '+256 772 410 228', email: 'logistics@nilebasin.co.ug', created_at: '2026-06-02T08:00:00Z' },
  { id: 'c-rwen', name: 'Rwenzori Fuels (U) Ltd', tin: '1000918334', contact_person: 'Esther Kemigisha', phone: '+256 701 554 910', email: 'ops@rwenzorifuels.ug', created_at: '2026-06-10T08:00:00Z' },
  { id: 'c-lake', name: 'Lakeside Petroleum Distributors', tin: '1001145602', contact_person: 'Ivan Ssemanda', phone: '+256 758 213 447', email: 'dispatch@lakesidepetro.ug', created_at: '2026-07-01T08:00:00Z' },
  { id: 'c-karam', name: 'Karamoja Oil & Gas Supplies', tin: '1002287719', contact_person: 'Peter Lokiru', phone: '+256 782 990 115', email: 'supply@karamojaoil.ug', created_at: '2026-07-18T08:00:00Z' },
  { id: 'c-elgon', name: 'Elgon Transit Energy', tin: '1003301958', contact_person: 'Faith Nabwire', phone: '+256 704 662 309', email: 'transit@elgonenergy.com', created_at: '2026-08-05T08:00:00Z' },
]

export const fixtureUsers: UserProfile[] = [
  { id: 'u-admin', full_name: 'Grace Namutebi', email: 'admin@fuelclear.ug', role: 'admin', station: 'Head Office — Kampala', client_id: null, created_at: '2026-06-01T07:00:00Z' },
  { id: 'u-off1', full_name: 'Brian Okello', email: 'b.okello@fuelclear.ug', role: 'officer', station: 'Malaba Customs Yard', client_id: null, created_at: '2026-06-01T07:30:00Z' },
  { id: 'u-off2', full_name: 'Sarah Achieng', email: 's.achieng@fuelclear.ug', role: 'officer', station: 'Busia Border', client_id: null, created_at: '2026-06-03T07:30:00Z' },
  { id: 'u-off3', full_name: 'Daniel Mugisha', email: 'd.mugisha@fuelclear.ug', role: 'officer', station: 'Mutukula Border', client_id: null, created_at: '2026-07-11T07:30:00Z' },
  { id: 'u-cl1', full_name: 'Moses Kato', email: 'logistics@nilebasin.co.ug', role: 'client', station: null, client_id: 'c-nile', created_at: '2026-06-04T09:00:00Z' },
  { id: 'u-cl2', full_name: 'Esther Kemigisha', email: 'ops@rwenzorifuels.ug', role: 'client', station: null, client_id: 'c-rwen', created_at: '2026-06-12T09:00:00Z' },
]

/** Demo passwords for the preview sign-in only. */
export const fixturePasswords: Record<string, string> = {
  'admin@fuelclear.ug': 'Admin#2026',
  'b.okello@fuelclear.ug': 'Officer#2026',
  'logistics@nilebasin.co.ug': 'Client#2026',
}

const comps = (...pairs: [number, number][]): Compartment[] =>
  pairs.map(([litres, ullage_mm], i) => ({ label: `Comp ${i + 1}`, litres, ullage_mm }))

type Seed = Omit<FuelRecord, 'id' | 'created_at' | 'officer_id' | 'officer_name' | 'weight_unit'> & {
  officer?: 'u-off1' | 'u-off2' | 'u-off3' | 'u-admin'
  edited?: { by: string; name: string; at: string }
}

const officerNames: Record<string, string> = {
  'u-admin': 'Grace Namutebi',
  'u-off1': 'Brian Okello',
  'u-off2': 'Sarah Achieng',
  'u-off3': 'Daniel Mugisha',
}

const seeds: Seed[] = [
  // C-48213 — Nile Basin, AGO, 3 trucks
  { dispatch_number: 'DSP-20261202-0417', client_id: 'c-nile', entry_number: 'C-48213', location_of_goods: 'Malaba Customs Yard', product: 'AGO (Diesel)', weight: 99.6, entry_volume: 120000, truck_number: 'UBA 412K', driver_name: 'Joseph Wanyama', driver_id: 'CM88012345ABCD', driver_phone: '+256 772 118 904', compartments: comps([10000, 412], [10000, 408], [8000, 395], [8000, 401]), exit_note_number: 'EXN-77410', destination: 'Kampala', volume_paid_for: 36000, volume_taken: 36000, exit_date: '2026-12-02T09:14:00Z', officer: 'u-off1' },
  { dispatch_number: 'DSP-20261203-1180', client_id: 'c-nile', entry_number: 'C-48213', location_of_goods: 'Malaba Customs Yard', product: 'AGO (Diesel)', weight: 99.6, entry_volume: 120000, truck_number: 'UBF 093C', driver_name: 'Ronald Ochieng', driver_id: 'DP-UG-4471902', driver_phone: '+256 701 337 652', compartments: comps([9000, 430], [9000, 427], [9000, 433], [9000, 429]), exit_note_number: 'EXN-77436', destination: 'Gulu', volume_paid_for: 36000, volume_taken: 35820, exit_date: '2026-12-03T11:40:00Z', officer: 'u-off1', edited: { by: 'u-admin', name: 'Grace Namutebi', at: '2026-12-03T15:02:00Z' } },
  { dispatch_number: 'DSP-20261205-2291', client_id: 'c-nile', entry_number: 'C-48213', location_of_goods: 'Malaba Customs Yard', product: 'AGO (Diesel)', weight: 99.6, entry_volume: 120000, truck_number: 'UAX 771P', driver_name: 'Hassan Mutebi', driver_id: 'CM91007733PLKQ', driver_phone: '+256 758 440 219', compartments: comps([12000, 380], [12000, 384], [12000, 377]), exit_note_number: 'EXN-77502', destination: 'Juba (South Sudan)', volume_paid_for: 36000, volume_taken: 36450, exit_date: '2026-12-05T07:55:00Z', officer: 'u-off1' },
  // C-48390 — Nile Basin, PMS, 1 truck
  { dispatch_number: 'DSP-20261204-3307', client_id: 'c-nile', entry_number: 'C-48390', location_of_goods: 'Jinja Storage Depot', product: 'PMS (Petrol)', weight: 44.2, entry_volume: 60000, truck_number: 'UBD 255M', driver_name: 'Patrick Ssali', driver_id: 'DP-UG-5532017', driver_phone: '+256 782 605 331', compartments: comps([10000, 402], [10000, 399], [10000, 405]), exit_note_number: 'EXN-77481', destination: 'Mbarara', volume_paid_for: 30000, volume_taken: 30000, exit_date: '2026-12-04T13:20:00Z', officer: 'u-admin' },
  // C-47965 — Rwenzori, AGO, 3 trucks
  { dispatch_number: 'DSP-20261128-0932', client_id: 'c-rwen', entry_number: 'C-47965', location_of_goods: 'Busia Border', product: 'AGO (Diesel)', weight: 74.7, entry_volume: 90000, truck_number: 'UBB 640T', driver_name: 'Samuel Byaruhanga', driver_id: 'CM85004421MXRT', driver_phone: '+256 772 902 166', compartments: comps([8000, 421], [8000, 418], [7000, 410], [7000, 413]), exit_note_number: 'EXN-77215', destination: 'Fort Portal', volume_paid_for: 30000, volume_taken: 30000, exit_date: '2026-11-28T10:05:00Z', officer: 'u-off2' },
  { dispatch_number: 'DSP-20261129-4410', client_id: 'c-rwen', entry_number: 'C-47965', location_of_goods: 'Busia Border', product: 'AGO (Diesel)', weight: 74.7, entry_volume: 90000, truck_number: 'UAZ 118B', driver_name: 'Isaac Tumusiime', driver_id: 'DP-UG-6601934', driver_phone: '+256 704 225 870', compartments: comps([10000, 395], [10000, 398], [10000, 392]), exit_note_number: 'EXN-77241', destination: 'Kasese', volume_paid_for: 30000, volume_taken: 29600, exit_date: '2026-11-29T08:30:00Z', officer: 'u-off2' },
  { dispatch_number: 'DSP-20261201-5528', client_id: 'c-rwen', entry_number: 'C-47965', location_of_goods: 'Busia Border', product: 'AGO (Diesel)', weight: 74.7, entry_volume: 90000, truck_number: 'UBE 902H', driver_name: 'Collins Wafula', driver_id: 'CM92001198ZPQW', driver_phone: '+256 701 884 503', compartments: comps([9000, 410], [9000, 407], [6000, 388]), exit_note_number: 'EXN-77322', destination: 'Goma/Beni (DRC)', volume_paid_for: 24000, volume_taken: 24000, exit_date: '2026-12-01T16:45:00Z', officer: 'u-off2' },
  // C-48102 — Rwenzori, IK, 1 truck
  { dispatch_number: 'DSP-20261130-6604', client_id: 'c-rwen', entry_number: 'C-48102', location_of_goods: 'Kampala Bonded Warehouse', product: 'IK (Kerosene)', weight: 19.8, entry_volume: 25000, truck_number: 'UAU 563F', driver_name: 'Kenneth Asiimwe', driver_id: 'DP-UG-3319805', driver_phone: '+256 758 117 042', compartments: comps([6000, 440], [6000, 436], [6000, 442], [6000, 439]), exit_note_number: 'EXN-77288', destination: 'Hoima', volume_paid_for: 24000, volume_taken: 24000, exit_date: '2026-11-30T12:10:00Z', officer: 'u-admin' },
  // C-48455 — Lakeside, PMS, 2 trucks
  { dispatch_number: 'DSP-20261203-7015', client_id: 'c-lake', entry_number: 'C-48455', location_of_goods: 'Mutukula Border', product: 'PMS (Petrol)', weight: 51.5, entry_volume: 70000, truck_number: 'UBC 330L', driver_name: 'Fred Lubega', driver_id: 'CM87009902KKLA', driver_phone: '+256 772 553 781', compartments: comps([9000, 415], [9000, 412], [9000, 418], [9000, 414]), exit_note_number: 'EXN-77445', destination: 'Masaka', volume_paid_for: 36000, volume_taken: 36000, exit_date: '2026-12-03T09:00:00Z', officer: 'u-off3' },
  { dispatch_number: 'DSP-20261206-7130', client_id: 'c-lake', entry_number: 'C-48455', location_of_goods: 'Mutukula Border', product: 'PMS (Petrol)', weight: 51.5, entry_volume: 70000, truck_number: 'UBG 118A', driver_name: 'Edward Kizza', driver_id: 'DP-UG-7720331', driver_phone: '+256 782 330 694', compartments: comps([8000, 420], [8000, 423], [8000, 419]), exit_note_number: 'EXN-77538', destination: 'Kigali (Rwanda)', volume_paid_for: 24000, volume_taken: 22900, exit_date: '2026-12-06T06:40:00Z', officer: 'u-off3' },
  // C-48011 — Lakeside, Jet A-1
  { dispatch_number: 'DSP-20261127-8241', client_id: 'c-lake', entry_number: 'C-48011', location_of_goods: 'Kampala Bonded Warehouse', product: 'Jet A-1', weight: 31.6, entry_volume: 40000, truck_number: 'UAY 804D', driver_name: 'Simon Kaggwa', driver_id: 'CM83005518LMNO', driver_phone: '+256 701 902 448', compartments: comps([10000, 398], [10000, 401], [10000, 396], [10000, 399]), exit_note_number: 'EXN-77190', destination: 'Entebbe', volume_paid_for: 40000, volume_taken: 40000, exit_date: '2026-11-27T05:30:00Z', officer: 'u-admin' },
  // C-48277 — Karamoja, AGO, 2 trucks
  { dispatch_number: 'DSP-20261202-9356', client_id: 'c-karam', entry_number: 'C-48277', location_of_goods: 'Elegu Border', product: 'AGO (Diesel)', weight: 66.4, entry_volume: 80000, truck_number: 'UBA 977N', driver_name: 'John Lokwang', driver_id: 'DP-UG-2209716', driver_phone: '+256 772 640 158', compartments: comps([10000, 405], [10000, 402], [10000, 408], [10000, 404]), exit_note_number: 'EXN-77421', destination: 'Moroto', volume_paid_for: 40000, volume_taken: 40000, exit_date: '2026-12-02T14:25:00Z', officer: 'u-off1', edited: { by: 'u-off2', name: 'Sarah Achieng', at: '2026-12-02T18:10:00Z' } },
  { dispatch_number: 'DSP-20261205-9472', client_id: 'c-karam', entry_number: 'C-48277', location_of_goods: 'Elegu Border', product: 'AGO (Diesel)', weight: 66.4, entry_volume: 80000, truck_number: 'UBF 441R', driver_name: 'Paul Lomongin', driver_id: 'CM90003347RTYU', driver_phone: '+256 704 771 925', compartments: comps([9000, 411], [9000, 409], [9000, 414]), exit_note_number: 'EXN-77511', destination: 'Soroti', volume_paid_for: 27000, volume_taken: 27000, exit_date: '2026-12-05T10:50:00Z', officer: 'u-off1' },
  // C-48501 — Elgon, PMS + AGO
  { dispatch_number: 'DSP-20261204-1063', client_id: 'c-elgon', entry_number: 'C-48501', location_of_goods: 'Malaba Customs Yard', product: 'PMS (Petrol)', weight: 36.8, entry_volume: 50000, truck_number: 'KDA 518X', driver_name: 'Wycliffe Otieno', driver_id: 'KE-DL-2088314', driver_phone: '+254 722 418 307', compartments: comps([8000, 425], [8000, 422], [8000, 428]), exit_note_number: 'EXN-77490', destination: 'Mbale', volume_paid_for: 24000, volume_taken: 24000, exit_date: '2026-12-04T08:15:00Z', officer: 'u-off2' },
  { dispatch_number: 'DSP-20261206-1178', client_id: 'c-elgon', entry_number: 'C-48501', location_of_goods: 'Malaba Customs Yard', product: 'PMS (Petrol)', weight: 36.8, entry_volume: 50000, truck_number: 'UBD 602S', driver_name: 'Abdul Nsubuga', driver_id: 'DP-UG-8841205', driver_phone: '+256 758 903 116', compartments: comps([7000, 433], [7000, 430], [6000, 419]), exit_note_number: 'EXN-77541', destination: 'Tororo', volume_paid_for: 20000, volume_taken: 18500, exit_date: '2026-12-06T09:35:00Z', officer: 'u-off2' },
]

export const fixtureRecords: FuelRecord[] = seeds.map(({ officer = 'u-off1', edited, ...s }, i) => ({
  ...s,
  id: `r-${String(i + 1).padStart(3, '0')}`,
  weight_unit: 'MT',
  officer_id: officer,
  officer_name: officerNames[officer],
  created_at: s.exit_date,
  updated_by: edited?.by ?? null,
  updated_by_name: edited?.name ?? null,
  updated_at: edited?.at ?? null,
}))
