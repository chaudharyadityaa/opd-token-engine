class Token {
  constructor(id, patientName, type) {
    this.id = id;
    this.patientName = patientName;
    this.type = type; // EMERGENCY | PAID | FOLLOWUP | ONLINE | WALKIN
    this.status = "ACTIVE"; // ACTIVE | CANCELLED | NO_SHOW
  }
}

module.exports = Token;
