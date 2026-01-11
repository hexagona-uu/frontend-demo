import React from "react";
import styles from "../css/Availability.module.css";

function Availability(props) {
  const handleMinus = () => {
    handleDelete();
  }

  const handleDelete = async () => {
    const response = await fetch("http://localhost:3000/availability/delete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({key: props.availability.key})
    });

    if(response.status < 400){
      props.setAvailabilityList(previousList => {
        const deleteIndex = previousList.findIndex(availability => availability.key === props.availability.key);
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
    <div key={props.availability.key} className={styles.record}>
      <div className={styles.minus} onClick={handleMinus}>-</div>
      <div className={styles.datetime}>{props.availability.timeBegin}</div>
      <div className={styles.length}>{props.availability.length}</div>
    </div>
  );
}

export default Availability;
