"use strict";


const ajv = new (require("ajv"))();


const activityDao = require("../../dao/activity-dao");
const availabilityDao = require("../../dao/availability-dao");
const {
	availabilitySorter,
	checkIsDateTimeDivisibleBy5Minutes,
	checkIsValidDateTimeFormat,
	getConflictsOfTimePeriod,
	getTimeToEnd,
	makeSchedule,
	updateMaxLengths,
	updateRealLengths
} = require("../../helper");


const schema = {
	type: "object",
	properties: {
		key: { type: "integer" },
		length: { type: "integer", minimum: 1 },
		timeBegin: {
			type: "string",
			maxLength: 16,
			minLength: 16
		}
	},
	required: ["key"],
	additionalProperties: false
};


async function updateAvailabilityAbl(req, res){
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


		if(req.body.hasOwnProperty("timeBegin")){
			// check if timeBegin is in YYYY-MM-DD HH:mm format


			const isValidDateTimeFormat = checkIsValidDateTimeFormat(req.body.timeBegin);
			if(!isValidDateTimeFormat)
				return res.status(400).send([{
					params: { timeBegin: req.body.timeBegin },
					message:
						"value of property 'timeBegin' " +
						"must be date and time and " +
						"must match format 'YYYY-MM-DD HH:mm'"
				}]);
			req.body.timeBegin = req.body.timeBegin.replace("T", " ").replace("t", " ");


			// check if timeBegin is divisible by 5 minutes


			const isDateTimeDivisibleBy5Minutes = checkIsDateTimeDivisibleBy5Minutes(req.body.timeBegin);
			if(!isDateTimeDivisibleBy5Minutes)
				return res.status(400).send([{
					params: { timeBegin: req.body.timeBegin },
					message: "value of property 'timeBegin' must be divisible by 5 minutes"
				}]);
		}


		// check what is changed


		const oldAvailability = await availabilityDao.getAvailability(req.body.key);


		const isChangedLength = req.body.hasOwnProperty("length") &&
			oldAvailability.length !== req.body.length;


		const isChangedTime = req.body.hasOwnProperty("timeBegin") &&
			oldAvailability.timeBegin !== req.body.timeBegin;


		if(isChangedLength || isChangedTime){
			// check if timeBegin and length are within unique time period


			if(!isChangedLength)
				req.body.length = oldAvailability.length;
			if(!isChangedTime)
				req.body.timeBegin = oldAvailability.timeBegin;


			const availabilities = await availabilityDao.listAvailabilities();
			const oldAvailabilityIndex = availabilities.findIndex(availability => availability.key === oldAvailability.key);


			if(oldAvailabilityIndex >= 0)
				availabilities.splice(oldAvailabilityIndex, 1);


			const conflicts = getConflictsOfTimePeriod(
				req.body.timeBegin,
				req.body.length,
				availabilities
			);
			if(conflicts.length > 0){
				conflicts.forEach(availability => {
					delete availability.schedule;
					availability.timeToEnd = getTimeToEnd(availability.timeBegin, availability.length);
				});
				conflicts.sort(availabilitySorter);


				return res.status(400).send([{
					params: {
						length: req.body.length,
						timeBegin: req.body.timeBegin,
						timeToEnd: getTimeToEnd(req.body.timeBegin, req.body.length)
					},
					message:
						"values of properties 'timeBegin' and 'length' " +
						"must be within unique time period in availability records",
					conflictingAvailabilityRecords: conflicts
				}]);
			}
		}


		if(isChangedLength || isChangedTime){
			// update requested availability record


			await availabilityDao.updateAvailability(req.body);


			// update schedule


			const activities = await activityDao.listActivities();
			const availabilities = await availabilityDao.listAvailabilities()


			updateMaxLengths(activities, availabilities);
			updateRealLengths(activities);
			makeSchedule(activities, availabilities);


			await activityDao.updateActivities(activities);
			await availabilityDao.updateAvailabilities(availabilities);


			const changedAvailability = availabilities.find(
				availability => availability.key === req.body.key
			);
			return res.json(changedAvailability);


		} else {
			return res.json(oldAvailability);
		}


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = updateAvailabilityAbl;
