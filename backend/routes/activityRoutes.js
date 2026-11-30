const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const c = require("../controllers/ticketController");
router.use(auth);
router.get("/:id", c.activities);
module.exports = router;
