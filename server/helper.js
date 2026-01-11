"use strict";


const ajv = (require("ajv-formats"))(new (require("ajv"))());
const crypto = require("crypto");


function activitySorter(activityA, activityB){
	if(activityA.maxLength < activityB.maxLength) return -1; else
	if(activityA.maxLength > activityB.maxLength) return 1; else return 0;
}


function availabilitySorter(availabilityA, availabilityB){
	if(parseDate(availabilityA.timeBegin) < parseDate(availabilityB.timeBegin)) return -1; else
	if(parseDate(availabilityA.timeBegin) > parseDate(availabilityB.timeBegin)) return 1; else return 0;
}


function checkIsDateTimeDivisibleBy5Minutes(dateTime){
	return parseDate(dateTime) % 300_000 === 0;
}


function checkIsUniqueName(name, activities){
	const nameIndex = activities.findIndex(activity => activity.name === name);
	const isUniqueName = nameIndex < 0;
	return isUniqueName;
}


function checkIsValidDateTimeFormat(dateTime){
	return ajv.validate({
		type: "string",
		format: "iso-date-time",
		maxLength: 19,
		minLength: 19
	}, dateTime + ":00");
}


function convertLengthToTime(length){
	const totalMinutes = length * 5;


	const wholeHours = Math.floor(totalMinutes / 60);
	const minutesLessWholeHours = totalMinutes - wholeHours * 60;


	const formatedMinutes = minutesLessWholeHours.toString().length === 1 ?
		"0" + minutesLessWholeHours : minutesLessWholeHours;


	const time = wholeHours + ":" + formatedMinutes;
	return time;
}


function generateKey(){
	return parseInt(crypto.randomBytes(
		Math.floor(Math.random() * 1.2) +
		Math.floor(Math.random() * 1.5) + 1
	).toString("hex"), 16);
}


function getConflictsOfTimePeriod(timeBegin, length, availabilities){
	return availabilities.filter(availability =>
		parseDate(getTimeToEnd(availability.timeBegin, availability.length)) > parseDate(timeBegin) &&
		parseDate(availability.timeBegin) < parseDate(getTimeToEnd(timeBegin, length))
	);
}


function getTimeToEnd(timeBegin, length){
	return stringifyDate(parseDate(timeBegin) + length * 300_000);
}


function makeSchedule(activities, availabilities){
	const orderedAvailabilities = availabilities
		.filter(availability => availability.length > 0)
		.sort(availabilitySorter);
	const orderedActivities = activities
		.filter(activity => activity.realLength > 0)
		.sort(activitySorter);


	let activityIndex = 0;
	let activityLength;


	if(orderedActivities.length > 0)
		activityLength = orderedActivities[activityIndex].realLength;


	orderedAvailabilities.forEach(availability => {
		let availabilityLength = availability.length;
		let timeBegin = availability.timeBegin;
		let actualLength;
		availability.schedule = [];
		while(availabilityLength > 0 && activityLength > 0){
			if(availabilityLength < activityLength)
				actualLength = availabilityLength;
			else
				actualLength = activityLength;


			let timeToEnd = getTimeToEnd(timeBegin, actualLength);
			availability.schedule.push({
				activityKey: orderedActivities[activityIndex].key,
				length: actualLength,
				timeBegin: timeBegin,
				timeToEnd: timeToEnd
			});


			availabilityLength -= actualLength;
			activityLength -= actualLength;


			while(activityLength <= 0 && orderedActivities.length > activityIndex + 1)
				activityLength = orderedActivities[++activityIndex].realLength;
			timeBegin = timeToEnd;
		}
	});
}


function parseDate(dateTimeString){
	return Date.UTC(
		dateTimeString.slice(0, 4),
		dateTimeString.slice(5, 7) - 1,
		dateTimeString.slice(8, 10),
		dateTimeString.slice(11, 13),
		dateTimeString.slice(14, 16)
	);
}


function stringifyDate(dateTimeValue){
	return new Date(dateTimeValue).toISOString().slice(0, 16).replace("T", " ").replace("t", " ");
}


function updateMaxLength(activity, availabilities){
	const consideredAvailabilities = availabilities.filter(availability =>
		parseDate(availability.timeBegin) < parseDate(activity.maxTimeToEnd)
	);


	const maxBegin = Math.max(...consideredAvailabilities.map(
		availability => parseDate(availability.timeBegin)
	));
	const maxBeginIndex = consideredAvailabilities.findIndex(
		availability => parseDate(availability.timeBegin) === maxBegin
	);
	const maxLength = Math.floor((parseDate(activity.maxTimeToEnd) - maxBegin) / 300_000);


	if(maxBeginIndex >= 0 && consideredAvailabilities[maxBeginIndex].length > maxLength)
		consideredAvailabilities[maxBeginIndex].length = maxLength;


	activity.maxLength = consideredAvailabilities
		.reduce((sum, availability) => sum + availability.length, 0);
}


function updateMaxLengths(activities, availabilities){
	for(const activity of activities)
		updateMaxLength(activity, availabilities);
}


function updateRealLengths(activities){
	const orderedActivities = activities.filter(
		activity => activity.maxLength > 0 && activity.weight > 0
	).sort(activitySorter);


	let realLength = 0;
	for(let i = 0; i < orderedActivities.length; i++){
		const lengths = [];
		for(let j = i; j < orderedActivities.length; j++){
			lengths[j - i] =
				(orderedActivities[j].maxLength - realLength) *
				orderedActivities[i].weight /
				orderedActivities
					.map(activity => activity.weight)
					.slice(i, j + 1)
					.reduce((sum, weight) => sum + weight, 0);
		}
		const minLength = Math.round(Math.min(...lengths));
		realLength += minLength;
		orderedActivities[i].realLength = minLength;
	}
}


module.exports = {
	activitySorter,
	availabilitySorter,
	checkIsDateTimeDivisibleBy5Minutes,
	checkIsUniqueName,
	checkIsValidDateTimeFormat,
	convertLengthToTime,
	generateKey,
	getConflictsOfTimePeriod,
	getTimeToEnd,
	makeSchedule,
	parseDate,
	stringifyDate,
	updateMaxLength,
	updateMaxLengths,
	updateRealLengths
};
