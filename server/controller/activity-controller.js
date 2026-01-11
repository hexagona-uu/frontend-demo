"use strict";


const express = require("express");


const createActivityAbl = require("../abl/activity/create-abl");
const deleteActivityAbl = require("../abl/activity/delete-abl");
const getActivityAbl = require("../abl/activity/get-abl");
const listActivitiesAbl = require("../abl/activity/list-abl");
const updateActivityAbl = require("../abl/activity/update-abl");


const router = express.Router();


router.post("/create", async(req, res) => await createActivityAbl(req, res));
router.post("/delete", async(req, res) => await deleteActivityAbl(req, res));
router.get("/get", async(req, res) => await getActivityAbl(req, res));
router.get("/list", async(req, res) => await listActivitiesAbl(req, res));
router.post("/update", async(req, res) => await updateActivityAbl(req, res));


module.exports = router;
