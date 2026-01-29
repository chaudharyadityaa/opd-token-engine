const Token = require("../models/token");
const { Doctor, Slot } = require("../models/doctor");


//  Priority order
//  Lower number = higher priority

const PRIORITY = {
  EMERGENCY: 1,
  PAID: 2,
  FOLLOWUP: 3,
  ONLINE: 4,
  WALKIN: 5
};


// In-memory doctors data
const doctors = [];

// Token ID counter
let tokenCounter = 1;

// Initialize doctors and slots
const doc1 = new Doctor(1, "Dr. A");
doc1.addSlot(new Slot("9-10", "09:00-10:00", 3));
doc1.addSlot(new Slot("10-11", "10:00-11:00", 3));

const doc2 = new Doctor(2, "Dr. B");
doc2.addSlot(new Slot("9-10", "09:00-10:00", 2));

const doc3 = new Doctor(3, "Dr. C");
doc3.addSlot(new Slot("9-10", "09:00-10:00", 1));

doctors.push(doc1, doc2, doc3);


// allocate a token in slot if space available

function allocateInSlot(slot, token) {
  if (slot.tokens.length < slot.capacity) {
    slot.tokens.push(token);
    return { status: "ALLOCATED", token };
  }
  return null;
}


//  Allocate token

function allocateToken(doctorId, slotId, patientName, type) {
  const doctor = doctors.find(d => d.id === doctorId);
  if (!doctor) return { status: "ERROR", message: "Doctor not found" };

  const slot = doctor.slots.find(s => s.slotId === slotId);
  if (!slot) return { status: "ERROR", message: "Slot not found" };

  const token = new Token(tokenCounter++, patientName, type);
  token.allocatedAt = new Date();

  // Try normal allocation
  const normalAllocation = allocateInSlot(slot, token);
  if (normalAllocation) return normalAllocation;

  // Emergency allocation
  if (type === "EMERGENCY") {
    // Remove lowest-priority token to make space
    let lowestIndex = 0;
    let lowestPriority = PRIORITY[slot.tokens[0].type];

    slot.tokens.forEach((t, i) => {
      if (PRIORITY[t.type] > lowestPriority) {
        lowestPriority = PRIORITY[t.type];
        lowestIndex = i;
      }
    });

    const removedToken = slot.tokens.splice(lowestIndex, 1)[0];
    slot.tokens.push(token);

    return { status: "REALLOCATED", token, removedToken };
  }

  // Add to waitlist if slot full
  slot.waitlist = slot.waitlist || [];
  slot.waitlist.push(token);

  return { status: "WAITLISTED", token, message: "Slot full, added to waitlist" };
}


//  Helper: Try to move token from waitlist to slot if space available

function tryAllocateFromWaitlist(slot) {
  if (slot.waitlist && slot.waitlist.length > 0) {
    // Iterate over waitlist and allocate tokens if space available
    for (let i = 0; i < slot.waitlist.length; i++) {
      const token = slot.waitlist[i];
      if (slot.tokens.length < slot.capacity) {
        slot.tokens.push(token);
        slot.waitlist.splice(i, 1);
        i--; // adjust index after removal
      }
    }
  }
}


// Cancel token

function cancelToken(tokenId) {
  for (const doctor of doctors) {
    for (const slot of doctor.slots) {
      const index = slot.tokens.findIndex(t => t.id === tokenId);
      if (index !== -1) {
        slot.tokens.splice(index, 1);
        // Try to allocate from waitlist after cancellation
        tryAllocateFromWaitlist(slot);
        return { status: "CANCELLED", tokenId };
      }

      // Also check waitlist
      if (slot.waitlist) {
        const wIndex = slot.waitlist.findIndex(t => t.id === tokenId);
        if (wIndex !== -1) {
          slot.waitlist.splice(wIndex, 1);
          return { status: "CANCELLED_WAITLIST", tokenId };
        }
      }
    }
  }
  return { status: "ERROR", message: "Token not found" };
}


//  Mark No-Show

function markNoShow(tokenId) {
  for (const doctor of doctors) {
    for (const slot of doctor.slots) {
      const index = slot.tokens.findIndex(t => t.id === tokenId);
      if (index !== -1) {
        const token = slot.tokens[index];
        token.status = "NO_SHOW";
        slot.tokens.splice(index, 1);
        // Try to allocate from waitlist after marking no-show
        tryAllocateFromWaitlist(slot);
        return { status: "NO_SHOW", tokenId };
      }
    }
  }
  return { status: "ERROR", message: "Token not found" };
}

module.exports = {
  PRIORITY,
  doctors,
  allocateToken,
  cancelToken,
  markNoShow
};
