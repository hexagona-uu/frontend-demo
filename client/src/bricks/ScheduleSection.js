import React, { useEffect, useState } from "react";
import ScheduleList from "./ScheduleList";
import styles from "../css/ScheduleSection.module.css";

function ScheduleSection({ scheduleList, setScheduleList, activityList, availabilityList }){
  const [availabilityShowError, setAvailabilityShowError] = useState();

  useEffect(() => {
    (async () => {
      const response = await fetch("http://localhost:3000/availability/show");
      const data = await response.json();
      if(response.status < 400){
        setScheduleList(data);
      } else {
        setAvailabilityShowError(data);
      }
    })();
  }, [activityList, availabilityList]);

  if(availabilityShowError !== undefined)
    return (
      <div className={styles.body}>
        <div>Failed to fetch availability/show via GET method.</div>
        <br />
        <pre>{JSON.stringify(availabilityShowError, null, 2)}</pre>
      </div>
    );
  else
    return (
      <div className={styles.body}>
        <ScheduleList scheduleList={scheduleList} />
      </div>
    );
}

export default ScheduleSection;
