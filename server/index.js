"use strict";


const express = require("express");


const activityController = require("./controller/activity-controller");
const availabilityController = require("./controller/availability-controller");


const PORT = 8000;


const app = express();


app.use(express.json());


app.use("/activity", activityController);
app.use("/availability", availabilityController);


app.listen(PORT, () => console.log(PORT));
