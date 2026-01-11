"use strict";


const ajv = new (require("ajv"))();


const activityDao = require("../../dao/activity-dao");
const availabilityDao = require("../../dao/availability-dao");
const {
	makeSchedule,
	updateMaxLengths,
	updateRealLengths
} = require("../../helper");


const schema = {
	type: "object",
	properties: { key: { type: "integer" } },
	required: ["key"],
	additionalProperties: false
};


async function deleteAvailabilityAbl(req, res){
	try {
		// check if input is valid according to schema


		const isValidSchema = ajv.validate(schema, req.body);
		if(!isValidSchema)
			return res.status(400).send(ajv.errors);


		// check if availability with input key does exist


		const isAvailability = await availabilityDao.checkIsAvailability(req.body.key);
		if(!isAvailability)
			return res.status(400).send([{
				params: { key: req.body.key },
				message: "value of property 'key' must match actual availability record"
			}]);


		// delete requested availability record


		await availabilityDao.deleteAvailability(req.body.key);


		// update schedule


		const activities = await activityDao.listActivities();
		const availabilities = await availabilityDao.listAvailabilities()


		updateMaxLengths(activities, availabilities);
		updateRealLengths(activities);
		makeSchedule(activities, availabilities);


		await activityDao.updateActivities(activities);
		await availabilityDao.updateAvailabilities(availabilities);


		return res.end();


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = deleteAvailabilityAbl;
