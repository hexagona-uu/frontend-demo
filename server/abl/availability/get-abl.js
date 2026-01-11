"use strict";


const ajv = new (require("ajv"))();
const availabilityDao = require("../../dao/availability-dao");


const schema = {
	type: "object",
	properties: { key: { type: "integer" } },
	required: ["key"],
	additionalProperties: false
};


async function getAvailabilityAbl(req, res){
	try {
		// check if input has key


		let availabilityKey = parseInt(req.query.key);
		if(isNaN(availabilityKey)){
			const isValidSchema = ajv.validate(schema, req.body);
			if(!isValidSchema)
				return res.status(400).send(ajv.errors);
			availabilityKey = req.body.key;
		}


		// check if availability with input key does exist


		const isAvailability = await availabilityDao.checkIsAvailability(availabilityKey);
		if(!isAvailability)
			return res.status(400).send([{
				params: { key: availabilityKey },
				message: "value of property 'key' must match actual availability record"
			}]);


		const availability = await availabilityDao.getAvailability(availabilityKey);
		return res.json(availability);


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = getAvailabilityAbl;
