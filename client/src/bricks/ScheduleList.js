import React from "react";
import Schedule from "./Schedule";

function ScheduleList({ scheduleList }) {
  function getScheduleList(scheduleList) {
    return scheduleList.map((schedule) => {
      return <Schedule key={schedule.timeBegin} schedule={schedule} />;
    });
  }

  return getScheduleList(scheduleList);
}

export default ScheduleList;
