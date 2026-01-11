import React from "react";
import styles from "../css/Activity.module.css";

function Activity(props) {
  const handleMinus = () => {
    handleDelete();
  }

  const handleDelete = async () => {
    const response = await fetch("http://localhost:3000/activity/delete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({key: props.activity.key})
    });

    if(response.status < 400){
      props.setActivityList(previousList => {
        const deleteIndex = previousList.findIndex(activity => activity.key === props.activity.key);
        if(deleteIndex < 0){
          return previousList;
        } else {
          const firstPart = previousList.slice(0, deleteIndex);
          const secondPart = previousList.slice(deleteIndex + 1, previousList.length);
          const finalList = firstPart.concat(secondPart);
          return finalList;
        }
      });
    } else {
      const data = await response.json();
      console.log(data);
    }
  };

  return (
    <div key={props.activity.key} className={styles.record}>
      <div className={styles.minus} onClick={handleMinus}>-</div>
      <div className={styles.name}>{props.activity.name}</div>
      <div className={styles.datetime}>{props.activity.maxTimeToEnd}</div>
      <div className={styles.weight}>{props.activity.weight}</div>
    </div>
  );
}

export default Activity;
