"use strict";


const ajv = new (require("ajv"))();


const activityDao = require("../../dao/activity-dao");
const availabilityDao = require("../../dao/availability-dao");
const {
	checkIsUniqueName,
	checkIsValidDateTimeFormat,
	makeSchedule,
	updateMaxLength,
	updateRealLengths
} = require("../../helper");


const schema = {
	type: "object",
	properties: {
		key: { type: "integer" },
		name: {
			type: "string",
			maxLength: 40,
			minLength: 1
		},
		maxTimeToEnd: {
			type: "string",
			maxLength: 16,
			minLength: 16
		},
		weight: { type: "number", exclusiveMinimum: 0 }
	},
	required: ["key"],
	additionalProperties: false
};


async function updateActivityAbl(req, res){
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


		if(req.body.hasOwnProperty("maxTimeToEnd")){
			// check if maxTimeToEnd is in YYYY-MM-DD HH:mm format


			const isValidDateTimeFormat = checkIsValidDateTimeFormat(req.body.maxTimeToEnd);
			if(!isValidDateTimeFormat)
				return res.status(400).send([{
					params: { maxTimeToEnd: req.body.maxTimeToEnd },
					message:
						"value of property 'maxTimeToEnd' " +
						"must be date and time and " +
						"must match format 'YYYY-MM-DD HH:mm'"
				}]);
			req.body.maxTimeToEnd = req.body.maxTimeToEnd.replace("T", " ").replace("t", " ");
		}


		if(req.body.hasOwnProperty("name")){
			// check if name is unique


			const isUniqueName = checkIsUniqueName(req.body.name, await activityDao.listActivities());
			if(!isUniqueName)
				return res.status(400).send([{
					params: { name: req.body.name },
					message: "value of property 'name' must be unique in activity records"
				}]);
		}


		// check what is changed


		const oldActivity = await activityDao.getActivity(req.body.key);


		const isChangedName = req.body.hasOwnProperty("name") &&
			oldActivity.name !== req.body.name;


		const isChangedTime = req.body.hasOwnProperty("maxTimeToEnd") &&
			oldActivity.maxTimeToEnd !== req.body.maxTimeToEnd;


		const isChangedWeight = req.body.hasOwnProperty("weight") &&
			oldActivity.weight !== req.body.weight;


		if(isChangedName || isChangedTime || isChangedWeight){
			// update requested activity record


			let changedActivity = await activityDao.updateActivity(req.body);


			if(isChangedTime || isChangedWeight){
				// update schedule


				const activities = await activityDao.listActivities();
				const availabilities = await availabilityDao.listAvailabilities();
				changedActivity = activities.find(activity => activity.key === req.body.key);


				if(isChangedTime)
					updateMaxLength(changedActivity, availabilities);


				updateRealLengths(activities);
				makeSchedule(activities, availabilities);


				await activityDao.updateActivities(activities);
				await availabilityDao.updateAvailabilities(availabilities);
			}


			return res.json(changedActivity);


		} else {
			return res.json(oldActivity);
		}


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = updateActivityAbl;
