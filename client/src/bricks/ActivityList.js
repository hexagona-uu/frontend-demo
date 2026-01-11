import React from "react";
import Activity from "./Activity";

function ActivityList({ activityList, setActivityList }) {
  function getActivityList(activityList) {
    return activityList.map((activity) => {
      return <Activity key={activity.key} activity={activity} setActivityList={setActivityList} />;
    });
  }

  return getActivityList(activityList);
}

export default ActivityList;
