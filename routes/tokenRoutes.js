const express = require("express");
const router = express.Router();

const {
  allocateToken,
  cancelToken,
  markNoShow,
  doctors
} = require("../services/tokenService");


// Allocate token API

router.post("/allocate", (req, res) => {
  const { doctorId, slotId, patientName, type } = req.body;

  if (!doctorId || !slotId || !patientName || !type) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const result = allocateToken(
    doctorId,
    slotId,
    patientName,
    type
  );

  res.json(result);
});


//  View current doctors & slots
 
router.get("/doctors", (req, res) => {
  res.json(doctors);
});

router.post("/cancel", (req, res) => {
  res.json(cancelToken(req.body.tokenId));
});

router.post("/no-show", (req, res) => {
  res.json(markNoShow(req.body.tokenId));
});


router.get("/simulate-day", (req, res) => {
  // Reset all tokens and waitlists
  doctors.forEach(doc => {
    doc.slots.forEach(slot => {
      slot.tokens = [];
      slot.waitlist = [];
    });
  });

  // Allocate normal tokens
  const t1 = allocateToken(1, "9-10", "Patient A", "ONLINE");
  const t2 = allocateToken(1, "9-10", "Patient B", "WALKIN");
  const t3 = allocateToken(1, "9-10", "Patient C", "PAID");

 
  const t4 = allocateToken(1, "9-10", "Patient D", "ONLINE");

  const emergency = allocateToken(1, "9-10", "Emergency Patient", "EMERGENCY");

  const cancel = cancelToken(t2.token.id || t2.tokenId);

  res.json({
    message: "One OPD day simulated",
    allocations: {
      t1,
      t2,
      t3,
      t4,
      emergency,
      cancel
    },
    doctors
  });
});


module.exports = router;