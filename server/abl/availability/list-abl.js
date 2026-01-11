"use strict";


const availabilityDao = require("../../dao/availability-dao");


async function listAvailabilitiesAbl(req, res){
	try {
		const availabilities = await availabilityDao.listAvailabilities();
		return res.json(availabilities);


	} catch(error){
		console.log(error);
		return res.status(500).send(error.message);
	}
}


module.exports = listAvailabilitiesAbl;
