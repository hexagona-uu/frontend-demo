"use strict";


const fs = require("fs/promises");
const { generateKey } = require("../helper");


const PATH = __dirname + "/../db/activity-db.json";


class ActivityDao {
	constructor(){
		this.path = PATH;
	}


	_getPath(){
		return this.path;
	}


	async _loadActivities(){
		try {
			return JSON.parse(await fs.readFile(this._getPath()));


		} catch(error){
			console.log(error);
			return [];
		}
	}


	async _saveActivities(activities){
		await fs.writeFile(this._getPath(), JSON.stringify(activities, null, "\t"));
	}


	async listActivities(){
		return await this._loadActivities();
	}


	async getActivity(key){
		const activities = await this._loadActivities();
		const activity = activities.find(activity => activity.key === key);
		return activity;
	}


	async checkIsActivity(key){
		const activities = await this._loadActivities();
		const activityIndex = activities.findIndex(activity => activity.key === key);
		const isActivity = activityIndex >= 0;
		return isActivity;
	}


	async deleteActivity(key){
		const activities = await this._loadActivities();
		const activityIndex = activities.findIndex(activity => activity.key === key);


		if(activityIndex >= 0){
			activities.splice(activityIndex, 1);
			await this._saveActivities(activities);
		}
	}


	async updateActivity(activityProperties){
		const activities = await this._loadActivities();
		const activityIndex = activities.findIndex(
			activity => activity.key === activityProperties.key
		);


		if(activityIndex >= 0){
			activities[activityIndex] = {
				...activities[activityIndex],
				...activityProperties
			};


			await this._saveActivities(activities);
			return activities[activityIndex];
		}
	}


	async updateActivities(activities){
		const updatedActivities = [];
		const loadedActivities = await this._loadActivities();


		const activityIndeces = new Map();
		loadedActivities.forEach((activity, activityIndex) =>
			activityIndeces.set(activity.key, activityIndex)
		);


		activities.forEach(activity => {
			if(activityIndeces.has(activity.key)){
				const activityIndex = activityIndeces.get(activity.key);
				loadedActivities[activityIndex] = {
					...loadedActivities[activityIndex],
					...activity
				};
				updatedActivities.push(loadedActivities[activityIndex]);
			}
		});


		await this._saveActivities(loadedActivities);
		return updatedActivities;
	}


	async createActivity(activityProperties){
		// generate unique key
		let key; do key = generateKey(); while(await this.checkIsActivity(key))


		const activities = await this._loadActivities();
		const newActivity = {
			key,
			name: activityProperties.name,
			maxTimeToEnd: activityProperties.maxTimeToEnd,
			weight: activityProperties.weight
		};
		activities.push(newActivity);


		await this._saveActivities(activities);
		return newActivity;
	}
}


module.exports = new ActivityDao();
