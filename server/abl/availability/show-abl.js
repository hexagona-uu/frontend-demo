"use strict";


const activityDao = require("../../dao/activity-dao");
const availabilityDao = require("../../dao/availability-dao");
const { availabilitySorter, convertLengthToTime } = require("../../helper");


async function showScheduleAbl(req, res){
	try {
		const availabilities = await availabilityDao.listAvailabilities();
		availabilities.sort(availabilitySorter);


		let rawSchedule = [];
		availabilities.forEach(availability => {
			if(availability.schedule !== undefined)
				rawSchedule = rawSchedule.concat(availability.schedule);
		});


		const activities = await activityDao.listActivities();
		const activityNames = new Map();


		activities.forEach(activity => activityNames.set(activity.key, activity.name));
		rawSchedule.forEach(schedule => {
			if(!activityNames.has(schedule.activityKey))
				throw new Error(
					"data integrity fail: schedule activityKey '" +
					schedule.activityKey +
					"' does not link to actual activity record"
				);
		});


		const namedSchedule = rawSchedule.map(schedule => {
			return {
				name: activityNames.get(schedule.activityKey),
				time: convertLengthToTime(schedule.length),
				timeBegin: schedule.timeBegin,
				timeToEnd: schedule.timeToEnd
			};
		});
		return res.json(namedSchedule);


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = showScheduleAbl;
