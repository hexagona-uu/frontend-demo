"use strict";


const ajv = new (require("ajv"))();


const activityDao = require("../../dao/activity-dao");
const availabilityDao = require("../../dao/availability-dao");
const { makeSchedule, updateRealLengths } = require("../../helper");


const schema = {
	type: "object",
	properties: { key: { type: "integer" } },
	required: ["key"],
	additionalProperties: false
};


async function deleteActivityAbl(req, res){
	try {
		// check if input is valid according to schema


		const isValidSchema = ajv.validate(schema, req.body);
		if(!isValidSchema)
			return res.status(400).send(ajv.errors);


		// check if activity with input key does exist


		const isActivity = await activityDao.checkIsActivity(req.body.key);
		if(!isActivity)
			return res.status(400).send([{
				params: { key: req.body.key },
				message: "value of property 'key' must match actual activity record"
			}]);


		// delete requested activity record


		await activityDao.deleteActivity(req.body.key);


		// update schedule


		const activities = await activityDao.listActivities();
		const availabilities = await availabilityDao.listAvailabilities()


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


module.exports = deleteActivityAbl;
