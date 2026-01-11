import React from "react";
import styles from "../css/Schedule.module.css";

function Schedule(props) {
  return (
    <div key={props.schedule.timeBegin} className={styles.record}>
      <div className={styles.name}>{props.schedule.name}</div>
      <div className={styles.datetime}>{props.schedule.timeBegin}</div>
      <div className={styles.time}>{props.schedule.time}</div>
      <div className={styles.datetime}>{props.schedule.timeToEnd}</div>
    </div>
  );
}

export default Schedule;
