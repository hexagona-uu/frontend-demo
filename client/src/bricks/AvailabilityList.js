import React from "react";
import Availability from "./Availability";

function AvailabilityList({ availabilityList, setAvailabilityList }) {
  function getAvailabilityList(availabilityList) {
    return availabilityList.map((availability) => {
      return <Availability key={availability.key} availability={availability} setAvailabilityList={setAvailabilityList} />;
    });
  }

  return getAvailabilityList(availabilityList);
}

export default AvailabilityList;
