import React, { useEffect, useState } from "react";
import ActivityList from "./ActivityList";
import styles from "../css/ActivitySection.module.css";

function ActivitySection({ activityList, setActivityList }){
  const [activityListError, setActivityListError] = useState();
  const [activityCreateError, setActivityCreateError] = useState();
  const [buttonType, setButtonType] = useState("plus");
  const [alertName, setAlertName] = useState(false);
  const [alertDateTime, setAlertDateTime] = useState(false);
  const [alertWeight, setAlertWeight] = useState(false);
  const [alertAll, setAlertAll] = useState(false);
  const [input, setInput] = useState({
    name: "",
    maxTimeToEnd: "",
    weight: ""
  });

  const handlePlus = () => setButtonType("submit")

  const handleSubmit = () => {
    setActivityCreateError();
    setAlertName(false);
    setAlertDateTime(false);
    setAlertWeight(false);
    setAlertAll(false);

    if(input.name === "" && input.maxTimeToEnd === "" && input.weight === "")
      handleCancel();
    else
      handleCheck();
  }

  const handleCancel = () => {
    setButtonType("plus");
  }

  const handleCheck = () => {
    const isValidNameLength = input.name.length >= 1 && input.name.length <= 40;
    const isValidDateLength = input.maxTimeToEnd.length >= 16 && input.maxTimeToEnd.length <= 16;
    const isNumberWeight = input.weight !== "" && !isNaN(input.weight) && input.weight < Infinity;
    const isValidWeight = isNumberWeight && input.weight > 0;

    const isTimestamp = !isNaN(Date.parse(input.maxTimeToEnd));
    const date = input.maxTimeToEnd.slice(0, 10);
    const time = input.maxTimeToEnd.slice(10, 16);
    const isDate = !isNaN(Date.parse(date));
    const isValidDate = isDate && new Date(date).toISOString().slice(0, 10) === date;
    const isValidTime =
      time.slice(0, 1) === " " &&
      time.slice(1, 3) < 24 &&
      time.slice(3, 4) === ":" &&
      time.slice(4, 6) < 60

    const nameIndex = activityList.findIndex(activity => activity.name === input.name);
    const isUniqueName = nameIndex < 0;

    if(!isUniqueName){
      setAlertName(true);
      setActivityCreateError("Name must be unique.");
    } else if(!isValidNameLength){
      setAlertName(true);
      setActivityCreateError("Name must be 1-40 characters long.");
    } else if(!isTimestamp){
      setAlertDateTime(true);
      setActivityCreateError("Date must be correct.");
    } else if(!isValidDateLength){
      setAlertDateTime(true);
      setActivityCreateError("Date must be 16 characters long.");
    } else if(!isValidDate || !isValidTime){
      setAlertDateTime(true);
      setActivityCreateError("Date must be in format 'YYYY-MM-DD HH:mm'.");
    } else if(!isNumberWeight){
      setAlertWeight(true);
      setActivityCreateError("Worth must be number.");
    } else if(!isValidWeight){
      setAlertWeight(true);
      setActivityCreateError("Worth must be greater than 0.");
    } else {
      handleCreate();
    }
  }

  const handleCreate = async () => {
    const response = await fetch("http://localhost:3000/activity/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({...input, weight: parseFloat(input.weight)})
    });
    const data = await response.json();

    if(response.status < 400){
      setButtonType("plus");
      setActivityList(activityList.concat(data));
      setInput({
        name: "",
        maxTimeToEnd: "",
        weight: ""
      });
    } else {
      const error = data[0];
      let property = error.instancePath;
      if(property !== undefined){
        property = property.slice(1, property.length);
        switch(property){
          case "name":
            setAlertName(true);
            setActivityCreateError("Name must be 1-40 characters long.");
            break;
          case "maxTimeToEnd":
            setAlertDateTime(true);
            setActivityCreateError("Date must be 16 characters long.");
            break;
          case "weight":
            setAlertWeight(true);
            setActivityCreateError("Worth must be number greater than 0.");
            break;
          default:
            setAlertAll(true);
            setActivityCreateError(error.message);
        }
      } else {
        switch(error.message){
          case "value of property 'name' must be unique in activity records":
            setAlertName(true);
            setActivityCreateError("Name must be unique.");
            break;
          case "value of property 'maxTimeToEnd' must be date and time and must match format 'YYYY-MM-DD HH:mm'":
            setAlertDateTime(true);
            setActivityCreateError("Date must be in format 'YYYY-MM-DD HH:mm'.");
            break;
          default:
            setAlertAll(true);
            setActivityCreateError(error.message);
        }
      }
    }
  };

  useEffect(() => {
    (async () => {
      const response = await fetch("http://localhost:3000/activity/list");
      const data = await response.json();
      if(response.status < 400)
        setActivityList(data);
      else
        setActivityListError(data);
    })();
  }, []);

  if(activityListError !== undefined)
    return (
      <div className={styles.body}>
        <div>Failed to fetch activity/list via GET method.</div>
        <br />
        <pre>{JSON.stringify(activityListError, null, 2)}</pre>
      </div>
    );
  else if(buttonType === "plus")
    return (
      <div className={styles.body}>
        <ActivityList activityList={activityList} setActivityList={setActivityList} />
        <div className={styles.empty}>
          <div
            className={styles.plus}
            onClick={handlePlus}
          >{"+"}</div>
        </div>
      </div>
    );
  else
    return (
      <div className={styles.body}>
        <ActivityList activityList={activityList} setActivityList={setActivityList} />
        <div className={styles.form}>
          <div
            className={styles.submit}
            onClick={handleSubmit}
          >{"*"}</div>
          <div className={styles.name}><input
            id="in"
            type="text"
            name="input-name"
            className={alertAll || alertName ? styles.inputalert : ""}
            onChange={event => setInput({...input, name: event.target.value})}
            style={{width: "85%"}} /></div>
          <div className={styles.datetime}><input
            id="id"
            type="text"
            name="input-datetime"
            className={alertAll || alertDateTime ? styles.inputalert : ""}
            onChange={event => setInput({...input, maxTimeToEnd: event.target.value})}
            style={{width: "85%"}} /></div>
          <div className={styles.weight}><input
            id="iw"
            type="text"
            name="input-weight"
            className={alertAll || alertWeight ? styles.inputalert : ""}
            onChange={event => setInput({...input, weight: event.target.value})}
            style={{width: "70%"}} /></div>
        </div>
        {activityCreateError !== undefined ? <div className={styles.alert}>{activityCreateError}</div> : ""}
      </div>
    );
}

export default ActivitySection;
