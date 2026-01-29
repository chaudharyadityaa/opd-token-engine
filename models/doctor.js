class Slot {
  constructor(slotId, timeRange, capacity) {
    this.slotId = slotId;
    this.timeRange = timeRange;
    this.capacity = capacity;
    this.tokens = [];
  }
}

class Doctor {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.slots = [];
  }

  addSlot(slot) {
    this.slots.push(slot);
  }
}

module.exports = { Doctor, Slot };
