"use strict";


const activityDao = require("../../dao/activity-dao");


async function listActivitiesAbl(req, res){
	try {
		const activities = await activityDao.listActivities();
		return res.json(activities);


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = listActivitiesAbl;
