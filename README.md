# OPD Token Allocation Engine

Backend service to manage OPD token allocation with priority handling and elastic slot capacity.

## Features
- Slot-based token allocation
- Priority handling (Emergency, Paid, Follow-up, Online, Walk-in)
- Hard per-slot capacity limits
- Emergency reallocation
- Cancellation & No-show handling
- Multi-doctor OPD simulation

## Tech Stack
- Node.js
- Express.js
- In-memory data structures

## Token Priority Order
1. EMERGENCY
2. PAID
3. FOLLOWUP
4. ONLINE
5. WALKIN

## API Endpoints

### Allocate Token
**POST** `/api/allocate`
```json
{
  "doctorId": 1,
  "slotId": "9-10",
  "patientName": "John Doe",
  "type": "ONLINE"
}
