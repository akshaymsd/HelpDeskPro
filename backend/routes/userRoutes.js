
const router = require("express").Router();

const auth = require("../middleware/authMiddleware");
const roles = require("../middleware/roleMiddleware");
const users = require("../controllers/userController");

router.use(auth);
router.use(roles("Admin"));

router.get("/", users.list);
router.put("/:id/role", users.updateRole);

module.exports = router;
