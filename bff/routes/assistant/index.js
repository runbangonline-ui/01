// /srv/repo/bff/routes/assistant/index.js

const express = require("express");
const router = express.Router();

router.use("/devops", require("./devops"));
router.use("/stream", require("./stream"));

module.exports = router;
