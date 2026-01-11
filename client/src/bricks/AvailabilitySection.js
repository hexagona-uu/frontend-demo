import React, { useEffect, useState } from "react";
import AvailabilityList from "./AvailabilityList";
import styles from "../css/AvailabilitySection.module.css";

function AvailabilitySection({ availabilityList, setAvailabilityList }){
  const [availabilityListError, setAvailabilityListError] = useState();
  const [availabilityCreateError, setAvailabilityCreateError] = useState();
  const [buttonType, setButtonType] = useState("plus");
  const [alertDateTime, setAlertDateTime] = useState(false);
  const [alertLength, setAlertLength] = useState(false);
  const [alertAll, setAlertAll] = useState(false);
  const [input, setInput] = useState({
    timeBegin: "",
    length: ""
  });

  const handlePlus = () => setButtonType("submit")

  const handleSubmit = () => {
    setAvailabilityCreateError();
    setAlertDateTime(false);
    setAlertLength(false);
    setAlertAll(false);

    if(input.timeBegin === "" && input.length === "")
      handleCancel();
    else
      handleCheck();
  }

  const handleCancel = () => {
    setButtonType("plus");
  }

  const handleCheck = () => {
    const isValidDateLength = input.timeBegin.length >= 16 && input.timeBegin.length <= 16;
    const isNumberLength = input.length !== "" && !isNaN(input.length) && input.length < Infinity;
    const isIntegerLength = isNumberLength && parseInt(input.length) === parseFloat(input.length);
    const isValidLength = isIntegerLength && input.length >= 1;

    const isTimestamp = !isNaN(Date.parse(input.timeBegin));
    const date = input.timeBegin.slice(0, 10);
    const time = input.timeBegin.slice(10, 16);
    const isDate = !isNaN(Date.parse(date));
    const isValidDate = isDate && new Date(date).toISOString().slice(0, 10) === date;
    const isValidTime =
      time.slice(0, 1) === " " &&
      time.slice(1, 3) < 24 &&
      time.slice(3, 4) === ":" &&
      time.slice(4, 6) < 60

    const isDivisibleTimeBy5Minutes = isTimestamp && isValidDate && isValidTime && Date.parse(input.timeBegin) % 300_000 === 0;

    const conflictIndex = isTimestamp && isNumberLength ? availabilityList.findIndex(availability =>
      Date.parse(availability.timeBegin) + availability.length * 300_000 > Date.parse(input.timeBegin) &&
      Date.parse(availability.timeBegin) < Date.parse(input.timeBegin) + input.length * 300_000
    ) : undefined;
    const isUniqueTime = conflictIndex < 0;

    if(!isTimestamp){
      setAlertDateTime(true);
      setAvailabilityCreateError("Time must be correct date.");
    } else if(!isValidDateLength){
      setAlertDateTime(true);
      setAvailabilityCreateError("Time must be 16 characters long.");
    } else if(!isValidDate || !isValidTime){
      setAlertDateTime(true);
      setAvailabilityCreateError("Time must be in format 'YYYY-MM-DD HH:mm'.");
    } else if(!isDivisibleTimeBy5Minutes){
      setAlertDateTime(true);
      setAvailabilityCreateError("Time must be divisible by 5 minutes.");
    } else if(!isIntegerLength){
      setAlertLength(true);
      setAvailabilityCreateError("Length must be integer.");
    } else if(!isValidLength){
      setAlertLength(true);
      setAvailabilityCreateError("Length must be greater than 0.");
    } else if(!isUniqueTime){
      setAlertDateTime(true);
      setAlertLength(true);
      setAvailabilityCreateError("Time and length must imply unique time.");
    } else {
      handleCreate();
    }
  }

  const handleCreate = async () => {
    const response = await fetch("http://localhost:3000/availability/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({...input, length: parseInt(input.length)})
    });
    const data = await response.json();

    if(response.status < 400){
      setButtonType("plus");
      setAvailabilityList(availabilityList.concat(data));
      setInput({
        timeBegin: "",
        length: ""
      });
    } else {
      const error = data[0];
      let property = error.instancePath;
      if(property !== undefined){
        property = property.slice(1, property.length);
        switch(property){
          case "timeBegin":
            setAlertDateTime(true);
            setAvailabilityCreateError("Time must be 16 characters long.");
            break;
          case "length":
            setAlertLength(true);
            setAvailabilityCreateError("Length must be integer greater than 0.");
            break;
          default:
            setAlertAll(true);
            setAvailabilityCreateError(error.message);
        }
      } else {
        switch(error.message){
          case "value of property 'timeBegin' must be divisible by 5 minutes":
            setAlertDateTime(true);
            setAvailabilityCreateError("Time must be divisible by 5 minutes.");
            break;
          case "values of properties 'timeBegin' and 'length' must be within unique time period in availability records":
            setAlertDateTime(true);
            setAlertLength(true);
            setAvailabilityCreateError("Time and length must imply unique time.");
            break;
          case "value of property 'timeBegin' must be date and time and must match format 'YYYY-MM-DD HH:mm'":
            setAlertDateTime(true);
            setAvailabilityCreateError("Time must be in format 'YYYY-MM-DD HH:mm'.");
            break;
          default:
            setAlertAll(true);
            setAvailabilityCreateError(error.message);
        }
      }
    }
  };

  useEffect(() => {
    (async () => {
      const response = await fetch("http://localhost:3000/availability/list");
      const data = await response.json();
      if(response.status < 400)
        setAvailabilityList(data);
      else
        setAvailabilityListError(data);
    })();
  }, []);

  if(availabilityListError !== undefined)
    return (
      <div className={styles.body}>
        <div>Failed to fetch availability/list via GET method.</div>
        <br />
        <pre>{JSON.stringify(availabilityListError, null, 2)}</pre>
      </div>
    );
  else if(buttonType === "plus")
    return (
      <div className={styles.body}>
        <AvailabilityList availabilityList={availabilityList} setAvailabilityList={setAvailabilityList} />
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
        <AvailabilityList availabilityList={availabilityList} setAvailabilityList={setAvailabilityList} />
        <div className={styles.form}>
          <div
            className={styles.submit}
            onClick={handleSubmit}
          >{"*"}</div>
          <div className={styles.datetime}><input
            id="id"
            type="text"
            name="input-datetime"
            className={alertAll || alertDateTime ? styles.inputalert : ""}
            onChange={event => setInput({...input, timeBegin: event.target.value})}
            style={{width: "85%"}} /></div>
          <div className={styles.length}><input
            id="il"
            type="text"
            name="input-length"
            className={alertAll || alertLength ? styles.inputalert : ""}
            onChange={event => setInput({...input, length: event.target.value})}
            style={{width: "70%"}} /></div>
        </div>
        {availabilityCreateError !== undefined ? <div className={styles.alert}>{availabilityCreateError}</div> : ""}
      </div>
    );
}

export default AvailabilitySection;
