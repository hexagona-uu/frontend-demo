"use strict";


const fs = require("fs/promises");
const { generateKey } = require("../helper");


const PATH = __dirname + "/../db/availability-db.json";


class AvailabilityDao {
	constructor(){
		this.path = PATH;
	}


	_getPath(){
		return this.path;
	}


	async _loadAvailabilities(){
		try {
			return JSON.parse(await fs.readFile(this._getPath()));


		} catch(error){
			console.log(error);
			return [];
		}
	}


	async _saveAvailabilities(availabilities){
		await fs.writeFile(this._getPath(), JSON.stringify(availabilities, null, "\t"));
	}


	async listAvailabilities(){
		return await this._loadAvailabilities();
	}


	async getAvailability(key){
		const availabilities = await this._loadAvailabilities();
		const availability = availabilities.find(availability => availability.key === key);
		return availability;
	}


	async checkIsAvailability(key){
		const availabilities = await this._loadAvailabilities();
		const availabilityIndex = availabilities.findIndex(availability => availability.key === key);
		const isAvailability = availabilityIndex >= 0;
		return isAvailability;
	}


	async deleteAvailability(key){
		const availabilities = await this._loadAvailabilities();
		const availabilityIndex = availabilities.findIndex(availability => availability.key === key);


		if(availabilityIndex >= 0){
			availabilities.splice(availabilityIndex, 1);
			await this._saveAvailabilities(availabilities);
		}
	}


	async updateAvailability(availabilityProperties){
		const availabilities = await this._loadAvailabilities();
		const availabilityIndex = availabilities.findIndex(
			availability => availability.key === availabilityProperties.key
		);


		if(availabilityIndex >= 0){
			availabilities[availabilityIndex] = {
				...availabilities[availabilityIndex],
				...availabilityProperties
			}


			await this._saveAvailabilities(availabilities);
			return availabilities[availabilityIndex];
		}
	}


	async updateAvailabilities(availabilities){
		const updatedAvailabilities = [];
		const loadedAvailabilities = await this._loadAvailabilities();


		const availabilityIndeces = new Map();
		loadedAvailabilities.forEach((availability, availabilityIndex) =>
			availabilityIndeces.set(availability.key, availabilityIndex)
		);


		availabilities.forEach(availability => {
			if(availabilityIndeces.has(availability.key)){
				const availabilityIndex = availabilityIndeces.get(availability.key);
				loadedAvailabilities[availabilityIndex] = {
					...loadedAvailabilities[availabilityIndex],
					...availability
				};
				updatedAvailabilities.push(loadedAvailabilities[availabilityIndex]);
			}
		});


		await this._saveAvailabilities(loadedAvailabilities);
		return updatedAvailabilities;
	}


	async createAvailability(availabilityProperties){
		// generate unique key
		let key; do key = generateKey(); while(await this.checkIsAvailability(key))


		const availabilities = await this._loadAvailabilities();
		const newAvailability = {
			key,
			length: availabilityProperties.length,
			timeBegin: availabilityProperties.timeBegin
		};
		availabilities.push(newAvailability);


		await this._saveAvailabilities(availabilities);
		return newAvailability;
	}
}


module.exports = new AvailabilityDao();
