const router = require("express").Router();

const c = require("../controllers/ticketController");
const auth = require("../middleware/authMiddleware");
const roles = require("../middleware/roleMiddleware");

router.use(auth);

// Ticket list
router.get("/", c.list);
router.get("/my-tickets", c.list);

// Admin routes
router.get("/stats", roles("Admin"), c.stats);
router.get("/technicians", roles("Admin"), c.technicians);

// Create ticket
router.post("/", roles("Employee"), c.create);

// Comments
router.get("/:id/comments", c.comments);
router.post("/:id/comments", c.addComment);
router.delete("/:id/comments/:commentId", c.deleteComment);

// Assign ticket
router.put("/:id/assign", roles("Admin"), c.assign);

// Update ticket status
router.put("/:id", roles("Admin", "Technician"), c.updateStatus);

// View ticket
router.get("/:id", c.getOne);

// Delete ticket
router.delete("/:id", roles("Admin"), c.remove);

module.exports = router;