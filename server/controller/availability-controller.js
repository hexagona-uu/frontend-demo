"use strict";


const express = require("express");


const createAvailabilityAbl = require("../abl/availability/create-abl");
const deleteAvailabilityAbl = require("../abl/availability/delete-abl");
const getAvailabilityAbl = require("../abl/availability/get-abl");
const listAvailabilitiesAbl = require("../abl/availability/list-abl");
const showScheduleAbl = require("../abl/availability/show-abl");
const updateAvailabilityAbl = require("../abl/availability/update-abl");


const router = express.Router();


router.post("/create", async(req, res) => await createAvailabilityAbl(req, res));
router.post("/delete", async(req, res) => await deleteAvailabilityAbl(req, res));
router.get("/get", async(req, res) => await getAvailabilityAbl(req, res));
router.get("/list", async(req, res) => await listAvailabilitiesAbl(req, res));
router.get("/show", async(req, res) => await showScheduleAbl(req, res));
router.post("/update", async(req, res) => await updateAvailabilityAbl(req, res));


module.exports = router;
