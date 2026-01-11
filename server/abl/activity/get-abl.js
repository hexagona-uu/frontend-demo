"use strict";


const ajv = new (require("ajv"))();
const activityDao = require("../../dao/activity-dao");


const schema = {
	type: "object",
	properties: { key: { type: "integer" } },
	required: ["key"],
	additionalProperties: false
};


async function getActivityAbl(req, res){
	try {
		// check if input has key


		let activityKey = parseInt(req.query.key);
		if(isNaN(activityKey)){
			const isValidSchema = ajv.validate(schema, req.body);
			if(!isValidSchema)
				return res.status(400).send(ajv.errors);
			activityKey = req.body.key;
		}


		// check if activity with input key does exist


		const isActivity = await activityDao.checkIsActivity(activityKey);
		if(!isActivity)
			return res.status(400).send([{
				params: { key: activityKey },
				message: "value of property 'key' must match actual activity record"
			}]);


		const activity = await activityDao.getActivity(activityKey);
		return res.json(activity);


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = getActivityAbl;
